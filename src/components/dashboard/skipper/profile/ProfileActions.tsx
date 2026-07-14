import React, { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { createToken } from "@/integrations/supabase/util/skipper";
import { User } from "@/types";
import { Copy, ExternalLink, FileText, Share2 } from "lucide-react";
interface ProfileActionsProps {
  user: User;
  onExportPDF: () => void;
  mobileInline?: boolean;
}

const ProfileActions = ({ user, onExportPDF, mobileInline }: ProfileActionsProps) => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [sharingUrl, setSharingUrl] = useState("");

  const handleGenerateShareLink = async () => {
    const shareToken = await createToken(user.id);
    const baseUrl = window.location.origin;
    const shareUrl = `${baseUrl}/shared-profile/${shareToken}`;
    setSharingUrl(shareUrl);
    toast({
      title: "Share link generated",
      description: "You can now share this link with others",
    });
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(sharingUrl);
    toast({
      title: "Link copied!",
      description: "Share link has been copied to clipboard",
    });
  };

  const inlineBtnStyle: React.CSSProperties = {
    flex: 1,
    height: 40,
    borderRadius: 10,
    background: "transparent",
    color: "#FFFFFF",
    border: "1px solid rgba(255,255,255,0.30)",
    fontWeight: 500,
    fontSize: 13,
    cursor: "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  };

  const headerBtnStyle: React.CSSProperties = (isMobile && !mobileInline)
    ? {
        width: "100%",
        height: 48,
        borderRadius: 12,
        background: "transparent",
        color: "#FFFFFF",
        border: "1px solid rgba(255,255,255,0.35)",
        fontWeight: 600,
        fontSize: 16,
        cursor: "pointer",
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }
    : {
        background: "transparent",
        color: "#FFFFFF",
        border: "2px solid rgba(255,255,255,0.45)",
        borderRadius: 10,
        padding: "0 18px",
        fontWeight: 600,
        fontSize: 14,
        cursor: "pointer",
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 42,
      };

  const activeBtnStyle = mobileInline ? inlineBtnStyle : headerBtnStyle;

  const handleBtnEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.background = "rgba(255,255,255,0.12)";
    e.currentTarget.style.borderColor = mobileInline ? "rgba(255,255,255,0.45)" : (isMobile ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.8)");
  };
  const handleBtnLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.background = "transparent";
    e.currentTarget.style.borderColor = mobileInline ? "rgba(255,255,255,0.30)" : (isMobile ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.45)");
  };

  return (
    <div style={mobileInline
      ? { display: "flex", flexDirection: "row", gap: 10, width: "100%" }
      : isMobile
        ? { display: "flex", flexDirection: "column", gap: 12, width: "100%" }
        : { display: "flex", alignItems: "center", gap: 14 }
    }>
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogTrigger asChild>
          <button
            style={activeBtnStyle}
            onMouseEnter={handleBtnEnter}
            onMouseLeave={handleBtnLeave}
          >
            <Share2 className="h-4 w-4" />
            Share Profile
          </button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share your BuraCrew profile</DialogTitle>
            <DialogDescription>
              Generate a link to share your live profile with others. They'll be
              able to see your experience, current location, and other
              professional details.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {!sharingUrl ? (
              <Button
                onClick={handleGenerateShareLink}
                className="w-full rounded-xl transition-transform hover:scale-105 hover:text-inherit"
              >
                Generate Share Link
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <Input value={sharingUrl} readOnly className="flex-1" />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleCopyShareLink}
                    className="rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 rounded-xl border-gray-300 hover:border-gray-400 transition-transform hover:scale-105 hover:text-inherit"
                    onClick={() => window.open(sharingUrl, "_blank")}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Link
                  </Button>
                </div>

                <div className="rounded-md bg-blue-50 p-4 mt-4">
                  <p className="text-sm text-blue-800">
                    This link allows anyone to view your profile without needing
                    to log in. For security, you can generate a new link at any
                    time, which will invalidate the old one.
                  </p>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <button
        style={activeBtnStyle}
        onClick={onExportPDF}
        onMouseEnter={handleBtnEnter}
        onMouseLeave={handleBtnLeave}
      >
        <FileText className="h-4 w-4" />
        Export PDF
      </button>
    </div>
  );
};

export default ProfileActions;
