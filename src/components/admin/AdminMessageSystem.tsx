import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchAllUsers,
  sendMessageToUser,
} from "@/integrations/supabase/util/admin";
import { MessageSquare, Send, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  role: string;
  avatar?: string;
}

interface AdminMessageSystemProps {
  initialRecipientId?: string | null;
}

// Mock users data - replace with real data when connected to backend
const AdminMessageSystem = ({ initialRecipientId }: AdminMessageSystemProps) => {
  const { user: currentUser } = useAuth();
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredUsers = allUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Load all users from admin.ts
  useEffect(() => {
    const loadData = async () => {
      try {
        const users = await fetchAllUsers();
        setAllUsers(users);
      } catch (error) {
        console.error("Error loading users:", error);
        toast.error("Failed to load users");
      }
    };

    loadData();
  }, []);

  const handleSendMessage = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    try {
      if (!currentUser) {
        toast.error("You must be logged in to send messages");
        return;
      }
      const trimmed = message.trim();

      if (selectedUser) {
        await sendMessageToUser(currentUser, selectedUser.id, trimmed);
        toast.success(`Message sent to ${selectedUser.name}`);
      } else {
        await sendMessageToUser(currentUser, null, trimmed); // broadcast
        toast.success("Message sent to all skippers");
      }

      setMessage("");
      setSelectedUser(null);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    }
  };
  useEffect(() => {
    if (!initialRecipientId) return;
    if (allUsers.length === 0) return;        // ✅ check your loaded users
    const u = allUsers.find(u => String(u.id) === String(initialRecipientId));
    if (u) setSelectedUser(u);
  }, [initialRecipientId, allUsers]);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        {selectedUser ? (
          <Badge
            variant="outline"
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setSelectedUser(null)}
          >
            <MessageSquare className="h-4 w-4" />
            Messaging: {selectedUser.name} (Click to clear)
          </Badge>
        ) : (
          <Badge variant="outline" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Broadcasting to all skippers
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Message composition */}
        <div className="md:col-span-3 space-y-4">
          <Textarea
            placeholder="Type your message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[200px] border-2 border-gray-200 rounded-xl"
          />
          <Button onClick={handleSendMessage} className="w-full">
            <Send className="mr-2 h-4 w-4" />
            Send {selectedUser ? "to " + selectedUser.name : "to All Skippers"}
          </Button>
        </div>

        {/* Users list */}
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium text-sm text-muted-foreground">
              Select User (Optional)
            </h3>
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          <div
            className="space-y-2 overflow-auto"
            style={{ maxHeight: "calc(200px + 1rem + 1rem)" }}
          >
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedUser?.id === user.id ? "border-ocean-600 bg-ocean-50" : "hover:bg-gray-50"}`}
                onClick={() => setSelectedUser(user)}
              >
                <div className="font-medium">{user.name}</div>
                <div className="text-sm text-muted-foreground capitalize">
                  {user.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminMessageSystem;
