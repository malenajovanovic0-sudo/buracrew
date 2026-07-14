// @ts-nocheck
import React, { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Check, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  listUserFilesWithUrls,
  getFileByType,
  type UserFile,
} from "@/utils/fileUtils";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { updateSkipperInfo } from "@/integrations/supabase/util/skipper";

interface SectionTemplateProps {
  onSave?: () => void;
  className?: string;
}

const SectionTemplate = ({ onSave, className = "" }: SectionTemplateProps) => {
  const { user } = useAuth();

  // Form state - ADD YOUR FIELDS HERE
  const [textField, setTextField] = useState("");
  const [textareaField, setTextareaField] = useState("");
  const [selectField, setSelectField] = useState("");
  const [checkboxField, setCheckboxField] = useState(false);
  const [arrayField, setArrayField] = useState<string[]>([]);
  const [newArrayItem, setNewArrayItem] = useState("");

  // File uploads - ADD YOUR FILE FIELDS HERE
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadFileUrl, setUploadFileUrl] = useState<string | null>(null);

  // Load existing data on component mount
  useEffect(() => {
    if (!user?.id) return;

    const loadUserData = async () => {
      setIsLoading(true);
      try {
        // Load skipper info data
        const { getSkipperInfoById } = await import(
          "@/integrations/supabase/util/skipper"
        );
        const skipperInfo = await getSkipperInfoById(user.id);

        if (skipperInfo) {
          // SET YOUR FIELDS FROM DATABASE HERE
          setTextField(skipperInfo.your_text_field || "");
          setTextareaField(skipperInfo.your_textarea_field || "");
          setSelectField(skipperInfo.your_select_field || "");
          setCheckboxField(skipperInfo.your_checkbox_field || false);

          // Handle array fields (if stored as JSON string)
          let arrayData: string[] = [];
          if (skipperInfo.your_array_field) {
            if (Array.isArray(skipperInfo.your_array_field)) {
              arrayData = skipperInfo.your_array_field;
            } else if (typeof skipperInfo.your_array_field === "string") {
              try {
                arrayData = JSON.parse(skipperInfo.your_array_field);
              } catch {
                arrayData = [];
              }
            }
          }
          setArrayField(arrayData);
        }
      } catch (error) {
        console.error("Error loading section data:", error);
        toast.error("Failed to load section information");
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [user?.id]);

  // Load existing files
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!user?.id) return;
      try {
        const files: UserFile[] = await listUserFilesWithUrls(user.id);
        const uploadFileData = getFileByType(files, "your_file_type"); // CHANGE FILE TYPE

        if (!alive) return;
        setUploadFileUrl(uploadFileData?.url ?? null);
      } catch {
        if (!alive) return;
        setUploadFileUrl(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [user?.id]);

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);
    try {
      // Prepare the data for saving to skipper_info
      const sectionData = {
        id: user.id,
        // MAP YOUR FIELDS TO DATABASE COLUMNS HERE
        your_text_field: textField,
        your_textarea_field: textareaField,
        your_select_field: selectField,
        your_checkbox_field: checkboxField,
        your_array_field: JSON.stringify(arrayField), // or just arrayField if stored as array
      };

      // Update skipper info
      await updateSkipperInfo(sectionData);

      // Handle file uploads if needed
      if (uploadFile && user.id) {
        const { handleBucketUpload } = await import(
          "@/hooks/useProfileSetupSkipper"
        );
        await handleBucketUpload(
          uploadFile,
          "your_file_type", // CHANGE FILE TYPE
          () => {},
          user.id
        );
      }

      toast.success("Section information updated successfully!");
      onSave?.();
    } catch (error) {
      console.error("Error saving section:", error);
      toast.error("Failed to save section information");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
    }
  };

  // Array field helpers
  const addArrayItem = () => {
    if (newArrayItem.trim() && !arrayField.includes(newArrayItem.trim())) {
      setArrayField([...arrayField, newArrayItem.trim()]);
      setNewArrayItem("");
    }
  };

  const removeArrayItem = (index: number) => {
    setArrayField(arrayField.filter((_, i) => i !== index));
  };

  // Form validation - CUSTOMIZE THIS
  const isFormValid = textField.trim() !== "" && selectField !== "";

  if (isLoading) {
    return (
      <div className={cn("space-y-8", className)}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative h-full flex flex-col", className)}>
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto max-h-[60vh] pr-2">
        <div className="space-y-8">
          <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
            Section Title
          </h3>
          {/* Main Section */}
          <div className="space-y-6">
            {/* Text Input Field */}
            <div className="space-y-3">
              <Label htmlFor="textField" className="text-lg">
                Text Field *
              </Label>
              <Input
                id="textField"
                value={textField}
                onChange={(e) => setTextField(e.target.value)}
                placeholder="Enter text here..."
                className="h-14 text-base rounded-xl border-gray-300 text-black"
                required
              />
            </div>

            {/* Textarea Field */}
            <div className="space-y-3">
              <Label htmlFor="textareaField" className="text-lg">
                Textarea Field (Optional)
              </Label>
              <Textarea
                id="textareaField"
                value={textareaField}
                onChange={(e) => setTextareaField(e.target.value)}
                placeholder="Enter longer text here..."
                className="min-h-32 text-base rounded-xl border-gray-300 text-black"
              />
            </div>

            {/* Select Field */}
            <div className="space-y-3">
              <Label htmlFor="selectField" className="text-lg">
                Select Field *
              </Label>
              <Select
                value={selectField}
                onValueChange={setSelectField}
                required
              >
                <SelectTrigger className="h-14 text-base rounded-xl border-gray-300 text-black">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="option1">Option 1</SelectItem>
                  <SelectItem value="option2">Option 2</SelectItem>
                  <SelectItem value="option3">Option 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Checkbox Field */}
            <div className="space-y-3">
              <Label className="text-lg">Checkbox Field</Label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="checkboxField"
                  checked={checkboxField}
                  onCheckedChange={(checked) => setCheckboxField(!!checked)}
                />
                <Label htmlFor="checkboxField">Check this option</Label>
              </div>
            </div>

            {/* File Upload Field */}
            <div className="space-y-3">
              <Label htmlFor="uploadFile" className="text-lg">
                File Upload (Optional){" "}
                {uploadFileUrl ? "(Already uploaded)" : ""}
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  id="uploadFile"
                  type="file"
                  onChange={handleFileChange}
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="h-14 text-base rounded-xl border-gray-300"
                />
                {(uploadFile || uploadFileUrl) && (
                  <Check className="h-6 w-6 text-green-500" />
                )}
              </div>
              {uploadFileUrl && (
                <a
                  href={uploadFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline text-sm"
                >
                  {uploadFile?.name || "View uploaded document"}
                </a>
              )}
            </div>

            {/* Array Field (Dynamic List) */}
            <div className="space-y-3">
              <Label className="text-lg">Array Field (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  value={newArrayItem}
                  onChange={(e) => setNewArrayItem(e.target.value)}
                  placeholder="Add an item"
                  className="h-12 text-base rounded-xl border-gray-300 text-black"
                  onKeyPress={(e) => e.key === "Enter" && addArrayItem()}
                />
                <Button
                  type="button"
                  onClick={addArrayItem}
                  disabled={!newArrayItem.trim()}
                  className="h-12 px-6"
                >
                  Add
                </Button>
              </div>
              {arrayField.length > 0 && (
                <div className="space-y-2">
                  {arrayField.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                    >
                      <span className="text-sm">{item}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeArrayItem(index)}
                        className="h-8 w-8 p-0"
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Additional Section Example */}
          <div className="space-y-6">
            <h3 className="text-xl font-medium border-b border-gray-200 pb-2">
              Another Subsection
            </h3>

            {/* Add more fields here */}
          </div>

          {/* Tips Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">💡 Section Tips</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Tip 1 about this section</li>
              <li>• Tip 2 about filling out the form</li>
              <li>• Tip 3 about best practices</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Fixed button outside scrollable area */}
      <div className="absolute bottom-4 right-4 z-10">
        <Button
          onClick={handleSave}
          disabled={!isFormValid || isSaving}
          className="gap-2"
        >
          <Save size={16} />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default SectionTemplate;
