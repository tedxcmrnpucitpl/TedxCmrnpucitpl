import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { LogOut, Users, MessageSquare, Mic, Plus, Trash2, Send } from "lucide-react";
import type { Registration, SupportTicket, Speaker, Sponsor, Experience } from "@shared/schema";
import { useForm } from "react-hook-form";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isAddSpeakerOpen, setIsAddSpeakerOpen] = useState(false);
  const [editingSpeakerId, setEditingSpeakerId] = useState<number | null>(null);
  const [isAddSponsorOpen, setIsAddSponsorOpen] = useState(false);
  const [editingSponsorId, setEditingSponsorId] = useState<number | null>(null);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);

  const { data: session, isLoading: sessionLoading } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/admin/session"],
  });

  useEffect(() => {
    if (!sessionLoading && (!session || !session.isAdmin)) {
      sessionStorage.removeItem("adminAuth");
      setLocation("/admin/login");
    }
  }, [session, sessionLoading, setLocation]);

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/logout", {}),
    onSuccess: () => {
      sessionStorage.removeItem("adminAuth");
      setLocation("/admin/login");
      toast({ title: "Logged out successfully" });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const { data: registrations, isLoading: loadingRegistrations } = useQuery<Registration[]>({
    queryKey: ["/api/registrations"],
  });

  const { data: tickets, isLoading: loadingTickets } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support"],
  });

  const { data: speakers, isLoading: loadingSpeakers } = useQuery<Speaker[]>({
    queryKey: ["/api/speakers"],
  });

  const { data: sponsors, isLoading: loadingSponsors } = useQuery<Sponsor[]>({
    queryKey: ["/api/sponsors"],
  });

  const { data: experiences, isLoading: loadingExperiences } = useQuery<Experience[]>({
    queryKey: ["/api/experiences"],
  });

  const [isAddExperienceOpen, setIsAddExperienceOpen] = useState(false);
  const [editingExperienceId, setEditingExperienceId] = useState<number | null>(null);
  const [experienceImageFile, setExperienceImageFile] = useState<File | null>(null);

  const deleteSpeakerMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/speakers/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/speakers"] });
      toast({ title: "Speaker deleted successfully" });
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }: { id: number; reply: string }) =>
      apiRequest("POST", `/api/support/${id}/reply`, { reply }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/support"] });
      setReplyingTo(null);
      toast({ title: "Reply sent successfully" });
    },
  });

  const speakerForm = useForm({
    defaultValues: { name: "", title: "", bio: "", imageUrl: "", order: "0" },
  });

  const [speakerImageFile, setSpeakerImageFile] = useState<File | null>(null);
  const [sponsorImageFile, setSponsorImageFile] = useState<File | null>(null);

  const updateSpeakerMutation = useMutation({
    mutationFn: async (formData: any) => {
      let imageUrl = formData.imageUrl;
      if (speakerImageFile) {
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(speakerImageFile);
        });
      }
      return apiRequest("PATCH", `/api/speakers/${editingSpeakerId}`, { ...formData, imageUrl, order: parseInt(formData.order) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/speakers"] });
      setEditingSpeakerId(null);
      setSpeakerImageFile(null);
      speakerForm.reset();
      toast({ title: "Speaker updated successfully" });
    },
  });

  const addSpeakerMutation = useMutation({
    mutationFn: async (formData: any) => {
      let imageUrl = formData.imageUrl;
      if (speakerImageFile) {
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(speakerImageFile);
        });
      }
      return apiRequest("POST", "/api/speakers", { ...formData, imageUrl, order: parseInt(formData.order) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/speakers"] });
      setIsAddSpeakerOpen(false);
      setSpeakerImageFile(null);
      speakerForm.reset();
      toast({ title: "Speaker added successfully" });
    },
  });

  const deleteSponsorMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/sponsors/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sponsors"] });
      toast({ title: "Sponsor deleted successfully" });
    },
  });

  const sponsorForm = useForm({
    defaultValues: { name: "", description: "", imageUrl: "", order: "0" },
  });

  const experienceForm = useForm({
    defaultValues: { startTime: "", endTime: "", speakerName: "", speakerTitle: "", speakerBio: "", speakerImage: "", order: "0" },
  });

  const addExperienceMutation = useMutation({
    mutationFn: async (formData: any) => {
      let speakerImage = formData.speakerImage;
      if (experienceImageFile) {
        speakerImage = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(experienceImageFile);
        });
      }
      return apiRequest("POST", "/api/experiences", { ...formData, speakerImage, order: parseInt(formData.order) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiences"] });
      setIsAddExperienceOpen(false);
      setExperienceImageFile(null);
      experienceForm.reset();
      toast({ title: "Experience added successfully" });
    },
  });

  const updateExperienceMutation = useMutation({
    mutationFn: async (formData: any) => {
      let speakerImage = formData.speakerImage;
      if (experienceImageFile) {
        speakerImage = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(experienceImageFile);
        });
      }
      return apiRequest("PATCH", `/api/experiences/${editingExperienceId}`, { ...formData, speakerImage, order: parseInt(formData.order) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiences"] });
      setEditingExperienceId(null);
      setExperienceImageFile(null);
      experienceForm.reset();
      toast({ title: "Experience updated successfully" });
    },
  });

  const deleteExperienceMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/experiences/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiences"] });
      toast({ title: "Experience deleted successfully" });
    },
  });

  const addSponsorMutation = useMutation({
    mutationFn: async (formData: any) => {
      let imageUrl = formData.imageUrl;
      if (sponsorImageFile) {
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(sponsorImageFile);
        });
      }
      return apiRequest("POST", "/api/sponsors", { ...formData, imageUrl, order: parseInt(formData.order) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sponsors"] });
      setIsAddSponsorOpen(false);
      setSponsorImageFile(null);
      sponsorForm.reset();
      toast({ title: "Sponsor added successfully" });
    },
  });

  const updateSponsorMutation = useMutation({
    mutationFn: async (formData: any) => {
      let imageUrl = formData.imageUrl;
      if (sponsorImageFile) {
        imageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result);
          reader.readAsDataURL(sponsorImageFile);
        });
      }
      return apiRequest("PATCH", `/api/sponsors/${editingSponsorId}`, { ...formData, imageUrl, order: parseInt(formData.order) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sponsors"] });
      setEditingSponsorId(null);
      setSponsorImageFile(null);
      sponsorForm.reset();
      toast({ title: "Sponsor updated successfully" });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            <span className="text-primary">TEDx</span> Admin Panel
          </h1>
          <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="registrations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 max-w-full">
            <TabsTrigger value="registrations" data-testid="tab-registrations">
              <Users className="h-4 w-4 mr-2" />
              Registrations
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <MessageSquare className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="support" data-testid="tab-support">
              <MessageSquare className="h-4 w-4 mr-2" />
              Support
            </TabsTrigger>
            <TabsTrigger value="speakers" data-testid="tab-speakers">
              <Mic className="h-4 w-4 mr-2" />
              Speakers
            </TabsTrigger>
            <TabsTrigger value="sponsors" data-testid="tab-sponsors">
              <Mic className="h-4 w-4 mr-2" />
              Sponsors
            </TabsTrigger>
            <TabsTrigger value="experience" data-testid="tab-experience">
              <Mic className="h-4 w-4 mr-2" />
              Experience
            </TabsTrigger>
          </TabsList>

          <TabsContent value="registrations">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Registrations ({registrations?.length || 0})</h2>
                <Button onClick={() => {
                  if (!registrations) return;
                  const csv = [
                    ["Name", "Email", "Phone", "College", "Year", "Department", "Status", "Date"].join(","),
                    ...registrations.map(r => [r.name, r.email, r.phone, r.college, r.year, r.department, r.paymentStatus, r.createdAt].map(v => `"${v}"`).join(","))
                  ].join("\n");
                  const blob = new Blob([csv], { type: "text/csv" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `registrations-${new Date().toISOString().split('T')[0]}.csv`;
                  a.click();
                }} data-testid="button-export-registrations">
                  Download CSV
                </Button>
              </div>
              <h2 className="text-2xl font-bold mb-6">Event Registrations ({registrations?.length || 0})</h2>
              {loadingRegistrations ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : !registrations?.length ? (
                <p className="text-muted-foreground text-center py-8">No registrations yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>College</TableHead>
                        <TableHead>Year</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Payment</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {registrations.map((reg) => (
                        <TableRow key={reg.id} data-testid={`row-registration-${reg.id}`}>
                          <TableCell className="font-medium">{reg.name}</TableCell>
                          <TableCell>{reg.email}</TableCell>
                          <TableCell>{reg.phone}</TableCell>
                          <TableCell>{reg.college}</TableCell>
                          <TableCell>{reg.year}</TableCell>
                          <TableCell>{reg.department}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded text-xs ${reg.paymentStatus === "completed" ? "bg-green-500/20 text-green-500" : "bg-yellow-500/20 text-yellow-500"}`}>
                              {reg.paymentStatus}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="support">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Support Tickets ({tickets?.length || 0})</h2>
              {loadingTickets ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : !tickets?.length ? (
                <p className="text-muted-foreground text-center py-8">No support tickets</p>
              ) : (
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <Card key={ticket.id} className="p-4" data-testid={`card-ticket-${ticket.id}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold">{ticket.subject}</h3>
                          <p className="text-sm text-muted-foreground">{ticket.name} - {ticket.email}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs ${ticket.status === "closed" ? "bg-green-500/20 text-green-500" : "bg-blue-500/20 text-blue-500"}`}>
                          {ticket.status}
                        </span>
                      </div>
                      <p className="text-sm mb-4">{ticket.message}</p>
                      {ticket.adminReply && (
                        <div className="bg-primary/5 p-3 rounded mb-2">
                          <p className="text-sm font-medium mb-1">Admin Reply:</p>
                          <p className="text-sm text-muted-foreground">{ticket.adminReply}</p>
                        </div>
                      )}
                      {replyingTo === ticket.id ? (
                        <div className="space-y-2">
                          <Textarea
                            placeholder="Type your reply..."
                            id={`reply-${ticket.id}`}
                            data-testid={`input-reply-${ticket.id}`}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                const reply = (document.getElementById(`reply-${ticket.id}`) as HTMLTextAreaElement)?.value;
                                if (reply) replyMutation.mutate({ id: ticket.id, reply });
                              }}
                              data-testid={`button-send-reply-${ticket.id}`}
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Send Reply
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setReplyingTo(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button size="sm" onClick={() => setReplyingTo(ticket.id)} data-testid={`button-reply-${ticket.id}`}>
                          Reply
                        </Button>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="speakers">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Speakers ({speakers?.length || 0})</h2>
                <Dialog open={isAddSpeakerOpen} onOpenChange={setIsAddSpeakerOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-speaker">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Speaker
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Speaker</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={speakerForm.handleSubmit((data) => addSpeakerMutation.mutate({ ...data, order: parseInt(data.order) }))} className="space-y-4">
                      <div>
                        <Label htmlFor="name">Name *</Label>
                        <Input {...speakerForm.register("name")} id="name" required data-testid="input-speaker-name" />
                      </div>
                      <div>
                        <Label htmlFor="title">Title *</Label>
                        <Input {...speakerForm.register("title")} id="title" required data-testid="input-speaker-title" />
                      </div>
                      <div>
                        <Label htmlFor="bio">Bio *</Label>
                        <Textarea {...speakerForm.register("bio")} id="bio" required data-testid="input-speaker-bio" />
                      </div>
                      <div>
                        <Label htmlFor="imageUrl">Image URL or Upload</Label>
                        <Input {...speakerForm.register("imageUrl")} id="imageUrl" placeholder="Image URL" data-testid="input-speaker-image" />
                        <p className="text-xs text-muted-foreground mt-1 mb-2">Or upload an image file:</p>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files?.[0]) setSpeakerImageFile(e.target.files[0]);
                          }}
                          data-testid="input-speaker-file"
                        />
                      </div>
                      <div>
                        <Label htmlFor="order">Display Order</Label>
                        <Input {...speakerForm.register("order")} id="order" type="number" data-testid="input-speaker-order" />
                      </div>
                      <DialogFooter>
                        <Button type="submit" data-testid="button-save-speaker">Save Speaker</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {loadingSpeakers ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : !speakers?.length ? (
                <p className="text-muted-foreground text-center py-8">No speakers added yet</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {speakers.map((speaker) => (
                    <Card key={speaker.id} className="p-4 flex items-start gap-4" data-testid={`card-admin-speaker-${speaker.id}`}>
                      <img src={speaker.imageUrl} alt={speaker.name} className="w-20 h-20 rounded-full object-cover" />
                      <div className="flex-1">
                        <h3 className="font-bold">{speaker.name}</h3>
                        <p className="text-sm text-primary mb-1">{speaker.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2">{speaker.bio}</p>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="icon" variant="outline" data-testid={`button-edit-speaker-${speaker.id}`} onClick={() => {
                              setEditingSpeakerId(speaker.id);
                              speakerForm.reset({ name: speaker.name, title: speaker.title, bio: speaker.bio, imageUrl: speaker.imageUrl, order: speaker.order.toString() });
                            }}>
                              ✎
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Speaker</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={speakerForm.handleSubmit((data) => updateSpeakerMutation.mutate(data))} className="space-y-4">
                              <div>
                                <Label htmlFor="edit-name">Name *</Label>
                                <Input {...speakerForm.register("name")} id="edit-name" required data-testid="input-edit-speaker-name" />
                              </div>
                              <div>
                                <Label htmlFor="edit-title">Title *</Label>
                                <Input {...speakerForm.register("title")} id="edit-title" required data-testid="input-edit-speaker-title" />
                              </div>
                              <div>
                                <Label htmlFor="edit-bio">Bio *</Label>
                                <Textarea {...speakerForm.register("bio")} id="edit-bio" required data-testid="input-edit-speaker-bio" />
                              </div>
                              <div>
                                <Label htmlFor="edit-imageUrl">Image URL or Upload</Label>
                                <Input {...speakerForm.register("imageUrl")} id="edit-imageUrl" placeholder="Image URL" data-testid="input-edit-speaker-image" />
                                <p className="text-xs text-muted-foreground mt-1 mb-2">Or upload an image file:</p>
                                <Input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) setSpeakerImageFile(e.target.files[0]);
                                  }}
                                  data-testid="input-edit-speaker-file"
                                />
                              </div>
                              <div>
                                <Label htmlFor="edit-order">Display Order</Label>
                                <Input {...speakerForm.register("order")} id="edit-order" type="number" data-testid="input-edit-speaker-order" />
                              </div>
                              <DialogFooter>
                                <Button type="submit" data-testid="button-save-edit-speaker">Save Changes</Button>
                              </DialogFooter>
                            </form>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="icon"
                          variant="destructive"
                          onClick={() => deleteSpeakerMutation.mutate(speaker.id)}
                          data-testid={`button-delete-speaker-${speaker.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="sponsors">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Sponsors ({sponsors?.length || 0})</h2>
                <Dialog open={isAddSponsorOpen} onOpenChange={setIsAddSponsorOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-sponsor">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Sponsor
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Sponsor</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={sponsorForm.handleSubmit((data) => addSponsorMutation.mutate(data))} className="space-y-4">
                      <div>
                        <Label htmlFor="sponsor-name">Name *</Label>
                        <Input {...sponsorForm.register("name")} id="sponsor-name" required data-testid="input-sponsor-name" />
                      </div>
                      <div>
                        <Label htmlFor="sponsor-description">Description *</Label>
                        <Textarea {...sponsorForm.register("description")} id="sponsor-description" required data-testid="input-sponsor-description" />
                      </div>
                      <div>
                        <Label htmlFor="sponsor-imageUrl">Image URL *</Label>
                        <Input {...sponsorForm.register("imageUrl")} id="sponsor-imageUrl" required data-testid="input-sponsor-imageUrl" />
                      </div>
                      <div>
                        <Label htmlFor="sponsor-order">Display Order</Label>
                        <Input {...sponsorForm.register("order")} id="sponsor-order" type="number" data-testid="input-sponsor-order" />
                      </div>
                      <DialogFooter>
                        <Button type="submit" data-testid="button-save-sponsor">Save Sponsor</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {loadingSponsors ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : !sponsors?.length ? (
                <p className="text-muted-foreground text-center py-8">No sponsors added yet</p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {sponsors.map((sponsor) => (
                    <Card key={sponsor.id} className="p-4 overflow-hidden" data-testid={`card-admin-sponsor-${sponsor.id}`}>
                      <img src={sponsor.imageUrl} alt={sponsor.name} className="w-full h-40 object-cover rounded mb-3" />
                      <h3 className="font-bold mb-2">{sponsor.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{sponsor.description}</p>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" className="flex-1" data-testid={`button-edit-sponsor-${sponsor.id}`} onClick={() => {
                              setEditingSponsorId(sponsor.id);
                              sponsorForm.reset({ name: sponsor.name, description: sponsor.description, imageUrl: sponsor.imageUrl, order: sponsor.order.toString() });
                            }}>
                              Edit
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Sponsor</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={sponsorForm.handleSubmit((data) => updateSponsorMutation.mutate(data))} className="space-y-4">
                              <div>
                                <Label htmlFor="edit-sponsor-name">Name *</Label>
                                <Input {...sponsorForm.register("name")} id="edit-sponsor-name" required data-testid="input-edit-sponsor-name" />
                              </div>
                              <div>
                                <Label htmlFor="edit-sponsor-description">Description *</Label>
                                <Textarea {...sponsorForm.register("description")} id="edit-sponsor-description" required data-testid="input-edit-sponsor-description" />
                              </div>
                              <div>
                                <Label htmlFor="edit-sponsor-imageUrl">Image URL *</Label>
                                <Input {...sponsorForm.register("imageUrl")} id="edit-sponsor-imageUrl" required data-testid="input-edit-sponsor-imageUrl" />
                              </div>
                              <div>
                                <Label htmlFor="edit-sponsor-order">Display Order</Label>
                                <Input {...sponsorForm.register("order")} id="edit-sponsor-order" type="number" data-testid="input-edit-sponsor-order" />
                              </div>
                              <DialogFooter>
                                <Button type="submit" data-testid="button-save-edit-sponsor">Save Changes</Button>
                              </DialogFooter>
                            </form>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteSponsorMutation.mutate(sponsor.id)}
                          data-testid={`button-delete-sponsor-${sponsor.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="experience">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Experience Showcase ({experiences?.length || 0})</h2>
                <Dialog open={isAddExperienceOpen} onOpenChange={setIsAddExperienceOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-experience">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Experience
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add Experience Showcase</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={experienceForm.handleSubmit((data) => addExperienceMutation.mutate(data))} className="space-y-4">
                      <div>
                        <Label htmlFor="startTime">Start Time *</Label>
                        <Input {...experienceForm.register("startTime")} id="startTime" placeholder="9:00 AM" required data-testid="input-exp-start-time" />
                      </div>
                      <div>
                        <Label htmlFor="endTime">End Time *</Label>
                        <Input {...experienceForm.register("endTime")} id="endTime" placeholder="9:30 AM" required data-testid="input-exp-end-time" />
                      </div>
                      <div>
                        <Label htmlFor="speakerName">Speaker Name *</Label>
                        <Input {...experienceForm.register("speakerName")} id="speakerName" required data-testid="input-exp-speaker-name" />
                      </div>
                      <div>
                        <Label htmlFor="speakerTitle">Speaker Title *</Label>
                        <Input {...experienceForm.register("speakerTitle")} id="speakerTitle" required data-testid="input-exp-speaker-title" />
                      </div>
                      <div>
                        <Label htmlFor="speakerBio">Speaker Bio *</Label>
                        <Textarea {...experienceForm.register("speakerBio")} id="speakerBio" required data-testid="input-exp-speaker-bio" />
                      </div>
                      <div>
                        <Label htmlFor="speakerImage">Speaker Image URL or Upload</Label>
                        <Input {...experienceForm.register("speakerImage")} id="speakerImage" placeholder="Image URL" data-testid="input-exp-image-url" />
                        <p className="text-xs text-muted-foreground mt-1 mb-2">Or upload an image file:</p>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files?.[0]) setExperienceImageFile(e.target.files[0]);
                          }}
                          data-testid="input-exp-image-file"
                        />
                      </div>
                      <div>
                        <Label htmlFor="order">Display Order</Label>
                        <Input {...experienceForm.register("order")} id="order" type="number" data-testid="input-exp-order" />
                      </div>
                      <DialogFooter>
                        <Button type="submit" data-testid="button-save-experience">Save Experience</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {loadingExperiences ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
              ) : !experiences?.length ? (
                <p className="text-muted-foreground text-center py-8">No experience items added yet</p>
              ) : (
                <div className="space-y-4">
                  {experiences.map((exp) => (
                    <Card key={exp.id} className="p-4 flex gap-4" data-testid={`card-admin-experience-${exp.id}`}>
                      <img src={exp.speakerImage} alt={exp.speakerName} className="w-20 h-20 rounded object-cover" />
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-primary">{exp.startTime} - {exp.endTime}</div>
                        <h3 className="font-bold">{exp.speakerName}</h3>
                        <p className="text-sm text-muted-foreground">{exp.speakerTitle}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{exp.speakerBio}</p>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" data-testid={`button-edit-experience-${exp.id}`} onClick={() => {
                              setEditingExperienceId(exp.id);
                              experienceForm.reset({ startTime: exp.startTime, endTime: exp.endTime, speakerName: exp.speakerName, speakerTitle: exp.speakerTitle, speakerBio: exp.speakerBio, speakerImage: exp.speakerImage, order: exp.order.toString() });
                            }}>
                              Edit
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Edit Experience</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={experienceForm.handleSubmit((data) => updateExperienceMutation.mutate(data))} className="space-y-4">
                              <div>
                                <Label htmlFor="edit-startTime">Start Time *</Label>
                                <Input {...experienceForm.register("startTime")} id="edit-startTime" required data-testid="input-edit-exp-start-time" />
                              </div>
                              <div>
                                <Label htmlFor="edit-endTime">End Time *</Label>
                                <Input {...experienceForm.register("endTime")} id="edit-endTime" required data-testid="input-edit-exp-end-time" />
                              </div>
                              <div>
                                <Label htmlFor="edit-speakerName">Speaker Name *</Label>
                                <Input {...experienceForm.register("speakerName")} id="edit-speakerName" required data-testid="input-edit-exp-speaker-name" />
                              </div>
                              <div>
                                <Label htmlFor="edit-speakerTitle">Speaker Title *</Label>
                                <Input {...experienceForm.register("speakerTitle")} id="edit-speakerTitle" required data-testid="input-edit-exp-speaker-title" />
                              </div>
                              <div>
                                <Label htmlFor="edit-speakerBio">Speaker Bio *</Label>
                                <Textarea {...experienceForm.register("speakerBio")} id="edit-speakerBio" required data-testid="input-edit-exp-speaker-bio" />
                              </div>
                              <div>
                                <Label htmlFor="edit-speakerImage">Speaker Image URL *</Label>
                                <Input {...experienceForm.register("speakerImage")} id="edit-speakerImage" required data-testid="input-edit-exp-image" />
                                <p className="text-xs text-muted-foreground mt-1 mb-2">Or upload a new image:</p>
                                <Input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    if (e.target.files?.[0]) setExperienceImageFile(e.target.files[0]);
                                  }}
                                  data-testid="input-edit-exp-image-file"
                                />
                              </div>
                              <div>
                                <Label htmlFor="edit-order">Display Order</Label>
                                <Input {...experienceForm.register("order")} id="edit-order" type="number" data-testid="input-edit-exp-order" />
                              </div>
                              <DialogFooter>
                                <Button type="submit" data-testid="button-save-edit-experience">Save Changes</Button>
                              </DialogFooter>
                            </form>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteExperienceMutation.mutate(exp.id)}
                          data-testid={`button-delete-experience-${exp.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
