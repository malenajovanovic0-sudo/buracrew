
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";

interface MessageInputProps {
  message: string;
  onChange: (value: string) => void;
  onSend: () => void;
}

const MessageInput = ({ message, onChange, onSend }: MessageInputProps) => {
  return (
    <div className="p-3 border-t bg-white rounded-b-xl">
      <div className="flex gap-2">
        <Input
          placeholder="Type a message..."
          value={message}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          className="bg-gray-50 rounded-full" />

        <Button
          onClick={onSend}
          className="bg-ocean-500 hover:bg-ocean-600 text-white flex items-center gap-2 rounded-full">
          <Send className="h-4 w-4" /> Send
        </Button>
      </div>
    </div>);

};

export default MessageInput;