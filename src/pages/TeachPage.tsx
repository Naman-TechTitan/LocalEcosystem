import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/authContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  TEACHING_SUB_CATEGORIES, SKILL_LEVELS, TEACHING_MODES, SDG_OPTIONS,
  type TeachingService,
} from "@/lib/teaching";
import { Plus, Sparkles, Heart, Pencil, Trash2, IndianRupee, Award } from "lucide-react";
import { toast } from "sonner";

const emptyForm = {
  title: "",
  description: "",
  sub_category: "tutoring" as TeachingService["sub_category"],
  skill_level: "beginner" as TeachingService["skill_level"],
  mode: "online" as TeachingService["mode"],
  duration_minutes: 60,
  price_per_hour: 0,
  is_free: false,
  ngo_sponsor: "",
  sdg_tags: [] as string[],
};

const TeachPage = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<TeachingService[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TeachingService | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login/provider"); return; }
    loadAll();
  }, [user, authLoading]);

  const loadAll = async () => {
    if (!user) return;
    const [svc, bk] = await Promise.all([
      supabase.from("teaching_services").select("*").eq("provider_user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("teaching_bookings").select("*").eq("provider_user_id", user.id).order("created_at", { ascending: false }),
    ]);
    if (svc.data) setServices(svc.data as TeachingService[]);
    if (bk.data) setBookings(bk.data);
  };

  const startEdit = (s: TeachingService | null) => {
    if (s) {
      setEditing(s);
      setForm({
        title: s.title,
        description: s.description,
        sub_category: s.sub_category,
        skill_level: s.skill_level,
        mode: s.mode,
        duration_minutes: s.duration_minutes,
        price_per_hour: Number(s.price_per_hour),
        is_free: s.is_free,
        ngo_sponsor: s.ngo_sponsor || "",
        sdg_tags: s.sdg_tags || [],
      });
    } else {
      setEditing(null);
      setForm(emptyForm);
    }
    setOpen(true);
  };

  const toggleSdg = (val: string) => {
    setForm((f) => ({ ...f, sdg_tags: f.sdg_tags.includes(val) ? f.sdg_tags.filter((x) => x !== val) : [...f.sdg_tags, val] }));
  };

  const save = async () => {
    if (!user) return;
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    setSaving(true);
    const payload = {
      provider_user_id: user.id,
      title: form.title.trim(),
      description: form.description.trim(),
      sub_category: form.sub_category,
      skill_level: form.skill_level,
      mode: form.mode,
      duration_minutes: form.duration_minutes,
      price_per_hour: form.is_free ? 0 : form.price_per_hour,
      is_free: form.is_free,
      ngo_sponsor: form.is_free ? form.ngo_sponsor.trim() || null : null,
      sdg_tags: form.sdg_tags,
    };
    const { error } = editing
      ? await supabase.from("teaching_services").update(payload).eq("id", editing.id)
      : await supabase.from("teaching_services").insert(payload);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Service updated" : "Teaching service created!");
    setOpen(false);
    loadAll();
  };

  const toggleActive = async (s: TeachingService) => {
    const { error } = await supabase.from("teaching_services").update({ is_active: !s.is_active }).eq("id", s.id);
    if (error) toast.error(error.message); else loadAll();
  };

  const remove = async (s: TeachingService) => {
    if (!confirm("Delete this service?")) return;
    const { error } = await supabase.from("teaching_services").delete().eq("id", s.id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); loadAll(); }
  };

  // Earnings + impact
  const completed = bookings.filter((b) => b.status === "completed");
  const totalEarnings = completed.filter((b) => !b.is_free_session).reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const freeSessions = completed.filter((b) => b.is_free_session).length;
  const impactScore = freeSessions * 10 + completed.length * 2;

  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border bg-gradient-to-br from-primary/10 to-warning/10 py-10">
        <div className="container mx-auto px-4">
          <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="h-4 w-4" /> Teaching Studio
          </div>
          <h1 className="text-3xl font-extrabold md:text-4xl">Earn While Teaching</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Offer your skills as paid sessions, or contribute free CSR sessions to learners in need.
          </p>
        </div>
      </section>

      <section className="container mx-auto grid gap-4 px-4 py-8 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Award className="h-4 w-4" /> Sessions Taught</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-extrabold">{completed.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><IndianRupee className="h-4 w-4" /> Earnings</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-extrabold">₹{totalEarnings.toLocaleString("en-IN")}</div></CardContent>
        </Card>
        <Card className="border-success/30 bg-success/5">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm font-medium text-success"><Heart className="h-4 w-4" /> Impact Score</CardTitle></CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-success">{impactScore}</div>
            <p className="text-xs text-muted-foreground">{freeSessions} free CSR sessions contributed</p>
          </CardContent>
        </Card>
      </section>

      <section className="container mx-auto px-4 pb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">My Teaching Services</h2>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => startEdit(null)} className="gap-2"><Plus className="h-4 w-4" /> New Service</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader><DialogTitle>{editing ? "Edit" : "Create"} Teaching Service</DialogTitle></DialogHeader>
              <div className="grid gap-4 py-2">
                <div>
                  <Label>Title *</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Class 10 Math Tutoring" />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What learners will gain…" rows={3} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Category</Label>
                    <Select value={form.sub_category} onValueChange={(v: any) => setForm({ ...form, sub_category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TEACHING_SUB_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.icon} {c.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Skill Level</Label>
                    <Select value={form.skill_level} onValueChange={(v: any) => setForm({ ...form, skill_level: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {SKILL_LEVELS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Mode</Label>
                    <Select value={form.mode} onValueChange={(v: any) => setForm({ ...form, mode: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TEACHING_MODES.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Duration (minutes)</Label>
                    <Input type="number" min={15} step={15} value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) || 60 })} />
                  </div>
                </div>

                <div className="rounded-lg border border-border p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="cursor-pointer">💝 Offer as Free Session (CSR mode)</Label>
                      <p className="text-xs text-muted-foreground">For underprivileged learners. Tagged "Sponsored Learning".</p>
                    </div>
                    <Switch checked={form.is_free} onCheckedChange={(v) => setForm({ ...form, is_free: v })} />
                  </div>
                  {form.is_free ? (
                    <div className="mt-3">
                      <Label>NGO / Sponsor (optional)</Label>
                      <Input value={form.ngo_sponsor} onChange={(e) => setForm({ ...form, ngo_sponsor: e.target.value })} placeholder="e.g. Pratham Education Foundation" />
                    </div>
                  ) : (
                    <div className="mt-3">
                      <Label>Price per hour (₹)</Label>
                      <Input type="number" min={0} value={form.price_per_hour} onChange={(e) => setForm({ ...form, price_per_hour: Number(e.target.value) || 0 })} />
                    </div>
                  )}
                </div>

                <div>
                  <Label className="mb-2 block">🌱 SDG Impact Tags</Label>
                  <div className="flex flex-wrap gap-2">
                    {SDG_OPTIONS.map((s) => (
                      <button
                        type="button"
                        key={s.value}
                        onClick={() => toggleSdg(s.value)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${form.sdg_tags.includes(s.value) ? s.color : "border-border bg-card hover:border-primary/40"}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button onClick={save} disabled={saving} size="lg">{saving ? "Saving…" : editing ? "Update Service" : "Create Service"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {services.length === 0 ? (
          <Card className="p-12 text-center">
            <Sparkles className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
            <p className="mb-4 text-muted-foreground">You haven't created any teaching services yet.</p>
            <Button onClick={() => startEdit(null)}><Plus className="mr-2 h-4 w-4" /> Create your first</Button>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {services.map((s) => (
              <Card key={s.id} className={!s.is_active ? "opacity-60" : ""}>
                <CardContent className="p-5">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold">{s.title}</h3>
                      <p className="text-xs text-muted-foreground capitalize">{s.sub_category.replace("_", " ")} · {s.skill_level}</p>
                    </div>
                    {s.is_free ? (
                      <Badge className="gap-1 bg-success/15 text-success hover:bg-success/15"><Heart className="h-3 w-3" /> Free</Badge>
                    ) : (
                      <Badge variant="secondary">₹{s.price_per_hour}/hr</Badge>
                    )}
                  </div>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{s.description || "No description"}</p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {s.sdg_tags?.map((t) => {
                      const sdg = SDG_OPTIONS.find((x) => x.value === t);
                      return sdg ? <span key={t} className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${sdg.color}`}>{sdg.label.split("—")[0].trim()}</span> : null;
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <div className="flex items-center gap-2">
                      <Switch checked={s.is_active} onCheckedChange={() => toggleActive(s)} />
                      <span className="text-xs text-muted-foreground">{s.is_active ? "Active" : "Hidden"}</span>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => startEdit(s)}><Pencil className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(s)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {bookings.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Recent Booking Requests</h2>
            <div className="space-y-2">
              {bookings.slice(0, 10).map((b) => (
                <Card key={b.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">Booking #{b.booking_code.toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{b.session_date} · {b.time_slot} · {b.mode}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {b.is_free_session && <Badge className="bg-success/15 text-success hover:bg-success/15">Free</Badge>}
                      <Badge variant={b.status === "completed" ? "default" : "secondary"} className="capitalize">{b.status}</Badge>
                      {b.status !== "completed" && b.status !== "cancelled" && (
                        <Button size="sm" variant="outline" onClick={async () => {
                          await supabase.from("teaching_bookings").update({ status: "completed", payment_status: b.is_free_session ? "waived" : "paid" }).eq("id", b.id);
                          loadAll();
                        }}>Mark Complete</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default TeachPage;