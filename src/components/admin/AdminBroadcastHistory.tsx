import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchBroadcastMessages } from "@/integrations/supabase/util/admin";
import { format } from "date-fns";

interface BroadcastRow {
  id: string;
  message: string;
  sent_at: string;
}

const AdminBroadcastHistory = () => {
  const [broadcasts, setBroadcasts] = useState<BroadcastRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchBroadcastMessages();
      setBroadcasts(rows as BroadcastRow[]);
    } catch {
      setError("Failed to load broadcasts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Broadcast History</CardTitle>
            <CardDescription>
              All broadcast messages sent to skippers
            </CardDescription>
          </div>
          <button
            onClick={load}
            className="px-3 py-1 rounded-full bg-gray-100 text-xs hover:bg-gray-200 border"
          >
            Refresh
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center text-muted-foreground py-4 text-sm">
            Loading…
          </div>
        ) : error ? (
          <div className="text-center text-red-500 py-4 text-sm">{error}</div>
        ) : broadcasts.length === 0 ? (
          <div className="text-center text-muted-foreground py-4 text-sm">
            No broadcasts sent yet
          </div>
        ) : (
          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
            {broadcasts.map((b) => (
              <div key={b.id} className="border rounded-2xl p-4">
                <div className="text-xs text-muted-foreground mb-2">
                  {format(new Date(b.sent_at), "MMM d, yyyy 'at' h:mm a")}
                </div>
                <div className="text-sm whitespace-pre-wrap break-words text-gray-800">
                  {b.message}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminBroadcastHistory;
