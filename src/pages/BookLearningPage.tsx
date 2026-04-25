import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/authContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Heart, Globe, MapPin, Clock, Calendar, ArrowLeft } from "lucide-react";
import { SDG_OPTIONS, getSubCategoryMeta, type TeachingService } from "@/lib/teaching";
import { toast } from "sonner";

const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const BookLearningPage = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [service, setService] = useState<TeachingService | null>(null);
  const [providerName, setProviderName] = useState("");
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [mode, setMode] = useState<"online" | "offline">("online");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!serviceId) return;
      const { data, error } = await supabase.from("teaching_services").select("*").eq("id", serviceId).maybeSingle();
      if (error || !data) { toast.error("Service not found"); navigate("/learn"); return; }
      setService(data as TeachingService);
      setMode((data.mode === "both" ? "online" : data.mode) as "online" | "offline");
      const { data: prof } = await supabase.from("profiles").select("name").eq("user_id", data.provider_user_id).maybeSingle();
      setProviderName(prof?.name || "Provider");
      setLoading(false);
    };
    load();
  }, [serviceId, navigate]);

  const submit = async () => {
    if (authLoading) return;
    if (!user) { navigate("/login/customer"); return; }
    if (!service) return;
    if (!date || !slot) { toast.error("Pick a date and time slot"); return; }
    setSubmitting(true);
    const hours = service.duration_minutes / 60;
    const amount = service.is_free ? 0 : Number(service.price_per_hour) * hours;
    const { error } = await supabase.from("teaching_bookings").insert({
      teaching_service_id: service.id,
      learner_id: user.id,
      provider_user_id: service.provider_user_id,
      session_date: date,
      time_slot: slot,
      mode,
      learner_note: note,
      is_free_session: service.is_free,
      payment_status: service.is_free ? "waived" : "unpaid",
      amount,
    });
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }
    toast.success(service.is_free ? "Free session booked! 🎉" : "Booking request sent!");
    navigate("/customer-dashboard");
  };

  if (loading || !service) return <div className="container mx-auto p-12 text-center text-muted-foreground">Loading…</div>;
  const meta = getSubCategoryMeta(service.sub_category);
  const totalAmount = service.is_free ? 0 : Number(service.price_per_hour) * (service.duration_minutes / 60);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4 gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>

        <Card className="mb-6 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-primary to-warning" />
          <CardContent className="p-6">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <Badge variant="outline" className="mb-2 gap-1"><span>{meta?.icon}</span> {meta?.label}</Badge>
                <h1 className="text-2xl font-extrabold">{service.title}</h1>
                <p className="mt-1 text-sm text-muted-foreground">by {providerName}</p>
              </div>
              {service.is_free ? (
                <Badge className="gap-1 bg-success/15 text-success hover:bg-success/15"><Heart className="h-3 w-3" /> Free</Badge>
              ) : (
                <Badge className="text-base">₹{service.price_per_hour}/hr</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{service.description}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1 rounded-md border border-border px-2 py-1"><Clock className="h-3 w-3" /> {service.duration_minutes} min</span>
              <span className="flex items-center gap-1 rounded-md border border-border px-2 py-1 capitalize"><GraduationCap className="h-3 w-3" /> {service.skill_level}</span>
              {service.is_free && service.ngo_sponsor && (
                <span className="rounded-md border border-success/30 bg-success/10 px-2 py-1 text-success">🤝 {service.ngo_sponsor}</span>
              )}
            </div>
            {service.sdg_tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {service.sdg_tags.map((t) => {
                  const sdg = SDG_OPTIONS.find((x) => x.value === t);
                  return sdg ? <span key={t} className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${sdg.color}`}>{sdg.label}</span> : null;
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-bold">Book your session</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Date</Label>
                <Input type="date" min={new Date().toISOString().split("T")[0]} value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <Label className="flex items-center gap-1"><Clock className="h-3 w-3" /> Time slot</Label>
                <Select value={slot} onValueChange={setSlot}>
                  <SelectTrigger><SelectValue placeholder="Pick a time" /></SelectTrigger>
                  <SelectContent>{TIME_SLOTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            {service.mode === "both" && (
              <div>
                <Label>Mode</Label>
                <Select value={mode} onValueChange={(v: any) => setMode(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online"><Globe className="mr-2 inline h-3 w-3" /> Online</SelectItem>
                    <SelectItem value="offline"><MapPin className="mr-2 inline h-3 w-3" /> Offline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <Label>Anything to share with the teacher?</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="What you'd like to focus on…" />
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total ({service.duration_minutes} min)</span>
                <span className="text-2xl font-extrabold">{service.is_free ? "FREE" : `₹${totalAmount.toFixed(0)}`}</span>
              </div>
              {service.is_free && <p className="mt-1 text-xs text-success">🌱 Sponsored Learning — no payment required</p>}
            </div>

            <Button onClick={submit} disabled={submitting} size="lg" className="w-full">
              {submitting ? "Booking…" : service.is_free ? "Confirm Free Session" : "Confirm & Pay Later"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BookLearningPage;