import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, FileText, Link, Send, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import {
  getGuestFormsByUserId,
  createGuestForm,
  deleteGuestFormById,
  type GuestForm,
} from "@/integrations/supabase/util/charter";

type GuestFormLinksGeneratorProps = {
  onFormsChanged?: () => void | Promise<void>;
};

type FormLinkItem = {
  id: string;
  name: string;
  link: string;
  public_link_id: string;
  status: boolean;
};

const GuestFormLinksGenerator = ({ onFormsChanged }: GuestFormLinksGeneratorProps) => {
  const { toast } = useToast();
  const { user } = useAuth();

  const [formLinks, setFormLinks] = useState<FormLinkItem[]>([]);
  const [newFormName, setNewFormName] = useState("");
  const [formCopied, setFormCopied] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchForms = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const data: GuestForm[] = await getGuestFormsByUserId(user.id);
      setFormLinks(
        data.map((form) => ({
          id: form.id,
          name: form.name,
          public_link_id: form.public_link_id,
          status: form.status,
          link: `${window.location.origin}/guest-form/${form.public_link_id}`,
        }))
      );
    } catch (err) {
      console.error("Error fetching forms:", err);
      toast({
        title: "Error fetching forms",
        description: "Could not load your guest forms.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) fetchForms();
  }, [user?.id]);

  const generateNewFormLink = async () => {
    if (!newFormName.trim()) {
      toast({ title: "Form name required", description: "Please enter a name for your new form.", variant: "destructive" });
      return;
    }
    if (!user?.id) {
      toast({ title: "Authentication required", description: "You must be logged in to create forms.", variant: "destructive" });
      return;
    }
    try {
      setLoading(true);
      const data = await createGuestForm(user.id, newFormName);
      const newLink: FormLinkItem = {
        id: data.id,
        name: data.name,
        public_link_id: data.public_link_id,
        status: false,
        link: `${window.location.origin}/guest-form/${data.public_link_id}`,
      };
      setFormLinks((prev) => [newLink, ...prev]);
      setNewFormName("");
      toast({ title: "New form created", description: "Your guest preference form is ready to share." });
      onFormsChanged?.();
    } catch (err) {
      console.error("Error creating form:", err);
      toast({ title: "Error creating form", description: "Failed to create the new form.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (link: string, id: string) => {
    navigator.clipboard.writeText(link);
    setFormCopied(id);
    toast({ title: "Link copied", description: "The form link has been copied to your clipboard." });
    setTimeout(() => setFormCopied(null), 2000);
  };

  const sendLinkByEmail = (link: string, name: string) => {
    toast({
      title: "Sending link by email",
      description: `A separate email window would open to send "${name}" form link to your guest.`,
    });
  };

  const deleteForm = async (id: string) => {
    try {
      await deleteGuestFormById(id);
      setFormLinks((prev) => prev.filter((f) => f.id !== id));
      toast({ title: "Form deleted", description: "The guest preference form has been deleted." });
      onFormsChanged?.();
    } catch (err) {
      console.error("Error deleting form:", err);
      toast({ title: "Error deleting form", description: "Failed to delete the form.", variant: "destructive" });
    }
  };

  const pendingForms = formLinks.filter((f) => !f.status);

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #D9E5F3",
        borderRadius: "14px",
        padding: "28px 32px",
      }}
    >
      {/* Section Title */}
      <h2
        style={{
          fontSize: "22px",
          fontWeight: 650,
          letterSpacing: "-0.02em",
          color: "#0B1F35",
          marginBottom: "8px",
        }}
      >
        Guest Preference Forms
      </h2>
      <p
        style={{
          fontSize: "14px",
          fontWeight: 400,
          color: "#5D738A",
          marginBottom: "24px",
          lineHeight: 1.6,
        }}
      >
        Create and share personalized forms to collect guest preferences
      </p>

      {/* New Form Name */}
      <h3
        style={{
          fontSize: "15px",
          fontWeight: 600,
          color: "#0B1F35",
          marginBottom: "10px",
          marginTop: "0px",
        }}
      >
        New Form Name
      </h3>
      <div className="flex space-x-2" style={{ marginBottom: "32px" }}>
        <Input
          value={newFormName}
          onChange={(e) => setNewFormName(e.target.value)}
          placeholder="e.g., Summer Sailing Trip"
          className="flex-1"
        />
        <button
          onClick={generateNewFormLink}
          disabled={loading}
          style={{
            background: "linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)",
            color: "#FFFFFF",
            fontSize: "14px",
            fontWeight: 600,
            borderRadius: "12px",
            padding: "10px 18px",
            boxShadow: "0px 10px 22px rgba(30,79,122,0.18)",
            border: "none",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1,
            transition: "all 160ms ease",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.currentTarget.style.filter = "brightness(1.05)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.filter = "brightness(1)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          Create Link
        </button>
      </div>

      {/* Your Guest Forms */}
      <h3
        style={{
          fontSize: "15px",
          fontWeight: 600,
          color: "#0B1F35",
          marginBottom: "10px",
          marginTop: "20px",
        }}
      >
        Your Guest Forms
      </h3>

      {loading ? (
        <p style={{ fontSize: "14px", color: "#5D738A", lineHeight: 1.6, textAlign: "center", padding: "16px 0" }}>
          Loading forms...
        </p>
      ) : pendingForms.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
          {pendingForms.map((form) => (
            <div
              key={form.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 16px",
                background: "#F5F9FF",
                border: "1px solid #D9E5F3",
                borderRadius: "12px",
              }}
            >
              <div className="flex items-center space-x-3">
                <FileText style={{ width: 20, height: 20, color: "#1E4F7A" }} />
                <div>
                  <p style={{ fontSize: "14px", fontWeight: 600, color: "#0B1F35" }}>{form.name}</p>
                  <p style={{ fontSize: "13px", color: "#5D738A", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {form.link}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => copyToClipboard(form.link, form.id)}>
                  {formCopied === form.id ? "Copied!" : <Copy className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={() => sendLinkByEmail(form.link, form.name)}>
                  <Send className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 hover:bg-red-50 hover:text-red-600 border-red-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Form</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{form.name}" form? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteForm(form.id)} className="bg-red-600 hover:bg-red-700">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ fontSize: "14px", color: "#5D738A", lineHeight: 1.6, textAlign: "center", padding: "16px 0", marginBottom: "32px" }}>
          No pending forms. Completed forms appear in the Matched Skippers section.
        </p>
      )}

      {/* How to use */}
      <div
        style={{
          background: "#F5F9FF",
          border: "1px solid #D9E5F3",
          borderRadius: "14px",
          padding: "20px",
        }}
      >
        <h3
          className="flex items-center gap-2"
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#0B1F35",
            marginBottom: "10px",
          }}
        >
          <Link style={{ width: 16, height: 16 }} />
          How to use guest preference forms
        </h3>
        <ol style={{ paddingLeft: "20px", margin: 0 }}>
          {[
            "Create a new guest form with a descriptive name",
            "Share the generated link with your clients via email or messaging",
            "Guest preferences will be automatically matched with skippers",
            "Review matches and suggested skippers on your dashboard",
          ].map((item, i) => (
            <li
              key={i}
              style={{
                fontSize: "14px",
                color: "#5D738A",
                lineHeight: 1.7,
                marginBottom: i < 3 ? "4px" : 0,
              }}
            >
              {item}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default GuestFormLinksGenerator;
