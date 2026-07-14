import ActiveBookingsCard from '@/components/dashboard/ActiveBookingsCard';
import BookingsList from '@/components/dashboard/BookingsList';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import DashboardStats from '@/components/dashboard/DashboardStats';
import GuestFormLinksGenerator from '@/components/dashboard/GuestFormLinksGenerator';
import MessageList from '@/components/dashboard/MessageList';
import QuickActionsCard from '@/components/dashboard/QuickActionsCard';
import RecentMessagesCard from '@/components/dashboard/RecentMessagesCard';
import SkipperBrowser from '@/components/dashboard/SkipperBrowser';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  getGuestFormById,
  getGuestFormsByUserId,
  type GuestForm,
  type GuestFormFull,
} from '@/integrations/supabase/util/charter';
import { FileText, Home, UserSearch, Compass, ClipboardList, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const CharterDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Get tab from URL query parameter
  const getTabFromUrl = () => {
    const params = new URLSearchParams(location.search);
    return params.get('tab') || 'overview';
  };

  const getRecipientFromUrl = () => {
    const params = new URLSearchParams(location.search);
    return params.get('recipient');
  };

  const [initialRecipientId, setInitialRecipientId] = useState<string | null>(
    getRecipientFromUrl()
  );

  const [activeTab, setActiveTab] = useState(getTabFromUrl());
  const [guestForms, setGuestForms] = useState<GuestForm[]>([]);
  const [loadingGuestForms, setLoadingGuestForms] = useState(true);
  const [viewFormOpen, setViewFormOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState<GuestFormFull | null>(null);
  const [loadingForm, setLoadingForm] = useState(false);

  const loadForms = async () => {
    if (!user?.id) return;

    setLoadingGuestForms(true);
    const forms = await getGuestFormsByUserId(user.id);
    setGuestForms(forms);
    setLoadingGuestForms(false);
  };
  useEffect(() => {
    loadForms();
  }, [user?.id]);


  const openViewForm = async (formId: string) => {
    setViewFormOpen(true);
    setLoadingForm(true);

    const data = await getGuestFormById(formId);
    setSelectedForm(data);

    setLoadingForm(false);
  };

  // Update URL when tab changes
  useEffect(() => {
    const currentTab = getTabFromUrl();
    if (currentTab !== activeTab) {
      navigate(`/dashboard/charter?tab=${activeTab}`, { replace: true });
    }
  }, [activeTab, navigate]);

  // Update active tab when URL changes
  useEffect(() => {
    setActiveTab(getTabFromUrl());
    setInitialRecipientId(getRecipientFromUrl());
  }, [location.search]);

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-8 pt-6">
        <DashboardHeader user={user} />

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5 h-auto">
            <TabsTrigger value="overview">
              <Home className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="browse-skippers">
              <UserSearch className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Browse Skippers</span>
            </TabsTrigger>
            <TabsTrigger value="matching-system">
              <Compass className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Matching System</span>
            </TabsTrigger>
            <TabsTrigger value="manage-bookings">
              <ClipboardList className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Manage Bookings</span>
            </TabsTrigger>
            <TabsTrigger value="messages">
              <MessageSquare className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Messages</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DashboardStats />

            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
              <div><ActiveBookingsCard /></div>
              <div><RecentMessagesCard /></div>
            </div>

            <QuickActionsCard />
          </TabsContent>

          <TabsContent value="browse-skippers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Browse Our Skippers</CardTitle>
                <CardDescription>
                  Find qualified skippers from our database without waiting for
                  matching
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SkipperBrowser />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="matching-system" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
              <div id="guest-forms-section">
                <GuestFormLinksGenerator onFormsChanged={loadForms} />
              </div>
              <div
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #D9E5F3",
                  borderRadius: "14px",
                  padding: "28px 32px",
                }}
              >
                <h2
                  style={{
                    fontSize: "22px",
                    fontWeight: 650,
                    letterSpacing: "-0.02em",
                    color: "#0B1F35",
                    marginBottom: "8px",
                  }}
                >
                  Matching Skippers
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
                  View guest forms and (soon) matched skippers
                </p>

                <div>
                    {loadingGuestForms ? (
                      <p style={{ fontSize: "14px", color: "#5D738A", lineHeight: 1.6, textAlign: "center", padding: "16px 0" }}>
                        Loading forms…
                      </p>
                    ) : guestForms.filter((f) => f.status).length === 0 ? (
                      <p style={{ fontSize: "14px", color: "#5D738A", lineHeight: 1.6, textAlign: "center", padding: "24px 0" }}>
                        No completed guest forms yet. Once a guest submits their
                        form, it will appear here with matched skippers.
                      </p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                        {guestForms.filter((f) => f.status).map((form) => (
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
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <FileText style={{ width: 16, height: 16, color: "#1E4F7A" }} />
                                <p style={{ fontSize: "14px", fontWeight: 600, color: "#0B1F35" }}>{form.name}</p>
                              </div>
                              <span style={{ fontSize: "13px", color: "#5D738A", fontWeight: 400 }}>
                                Not matched
                              </span>
                            </div>

                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openViewForm(form.id)}
                              >
                                View your form
                              </Button>

                              <Button
                                size="sm"
                                disabled={!form.status}
                                onClick={() =>
                                  toast({
                                    title: 'Coming soon',
                                    description: 'Matching system coming soon.',
                                  })
                                }
                              >
                                View matched skippers
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <Dialog open={viewFormOpen} onOpenChange={setViewFormOpen}>
                      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-ocean-600" />
                            <span>{selectedForm?.name || 'Guest Preference Form'}</span>
                          </DialogTitle>
                        </DialogHeader>

                        {loadingForm ? (
                          <p className="text-sm text-muted-foreground">
                            Loading…
                          </p>
                        ) : !selectedForm ? (
                          <p className="text-sm text-muted-foreground">
                            No data
                          </p>
                        ) : (
                          <Card className="w-full max-w-3xl mx-auto shadow-lg">
                            <CardHeader>
                              <CardTitle className="text-2xl font-bold">
                                Guest Preference Form
                              </CardTitle>
                              <CardDescription>
                                Submitted guest information (read-only)
                              </CardDescription>
                            </CardHeader>

                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Guest Info */}
                              <div className="md:col-span-2 space-y-4">
                                <div>
                                  <Label>Guest Name</Label>
                                  <Input
                                    value={selectedForm.guest_name ?? ''}
                                    readOnly
                                  />
                                </div>

                                <div>
                                  <Label>Email</Label>
                                  <Input
                                    value={selectedForm.guest_email ?? ''}
                                    readOnly
                                  />
                                </div>

                                <div>
                                  <Label>Phone</Label>
                                  <Input
                                    value={selectedForm.guest_phone ?? ''}
                                    readOnly
                                  />
                                </div>
                              </div>

                              {/* Travel Dates */}
                              <div className="md:col-span-2 space-y-4">
                                <h3 className="font-medium text-lg">
                                  Travel Dates
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div>
                                    <Label>Start Date</Label>
                                    <Input
                                      value={selectedForm.start_date ?? ''}
                                      readOnly
                                    />
                                  </div>
                                  <div>
                                    <Label>End Date</Label>
                                    <Input
                                      value={selectedForm.end_date ?? ''}
                                      readOnly
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Party Size */}
                              <div>
                                <Label>Party Size</Label>
                                <Input
                                  value={
                                    selectedForm.party_size?.toString() ?? ''
                                  }
                                  readOnly
                                />
                              </div>

                              {/* Kids Count */}
                              <div>
                                <Label>Kids Count</Label>
                                <Input
                                  value={
                                    selectedForm.kids_count?.toString() ?? '0'
                                  }
                                  readOnly
                                />
                              </div>

                              {/* Pets */}
                              <div className="md:col-span-2">
                                <Label>Bringing Pets?</Label>
                                <Input
                                  value={selectedForm.has_pets ? 'Yes' : 'No'}
                                  readOnly
                                />
                              </div>

                              {/* Preferred Languages */}
                              <div className="md:col-span-2">
                                <Label>Preferred Languages</Label>
                                <Input
                                  value={
                                    selectedForm.preferred_languages?.join(
                                      ', '
                                    ) ?? '—'
                                  }
                                  readOnly
                                />
                              </div>

                              {/* Dietary Restrictions */}
                              <div className="md:col-span-2">
                                <Label>Dietary Restrictions</Label>
                                <Input
                                  value={
                                    selectedForm.dietary_restrictions?.join(
                                      ', '
                                    ) ?? '—'
                                  }
                                  readOnly
                                />
                              </div>

                              {/* Trip Purpose */}
                              <div className="md:col-span-2">
                                <Label>Trip Purpose</Label>
                                <Input
                                  value={selectedForm.trip_purpose ?? '—'}
                                  readOnly
                                />
                              </div>

                              {/* Sailing Experience */}
                              <div className="md:col-span-2">
                                <Label>Sailing Experience</Label>
                                <Input
                                  value={selectedForm.sailing_experience ?? '—'}
                                  readOnly
                                />
                              </div>

                              {/* Comfort Level */}
                              <div className="md:col-span-2">
                                <Label>Comfort Level (1–5)</Label>
                                <Input
                                  value={
                                    selectedForm.comfort_level?.toString() ??
                                    '—'
                                  }
                                  readOnly
                                />
                              </div>

                              {/* Preferred Activities */}
                              <div className="md:col-span-2">
                                <Label>Preferred Activities</Label>
                                <Input
                                  value={
                                    selectedForm.preferred_activities?.join(
                                      ', '
                                    ) ?? '—'
                                  }
                                  readOnly
                                />
                              </div>

                              {/* Special Requests */}
                              <div className="md:col-span-2">
                                <Label>Special Requests</Label>
                                <Input
                                  value={selectedForm.special_requests || 'None'}
                                  readOnly
                                />
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </DialogContent>
                    </Dialog>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="manage-bookings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Bookings</CardTitle>
                <CardDescription>
                  Manage your charter bookings and skipper assignments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BookingsList isCharter={true} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Messages</CardTitle>
                <CardDescription>
                  Communicate with skippers and manage your conversations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  <MessageList isCharter={true} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default CharterDashboard;
