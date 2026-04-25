import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, Search, Heart, Globe, MapPin, Clock, Sparkles } from "lucide-react";
import {
  TEACHING_SUB_CATEGORIES,
  SKILL_LEVELS,
  SDG_OPTIONS,
  getSubCategoryMeta,
  type TeachingService,
} from "@/lib/teaching";
import { toast } from "sonner";

interface ServiceWithProvider extends TeachingService {
  provider_name?: string;
}

const LearnPage = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [services, setServices] = useState<ServiceWithProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const category = params.get("category") || "all";
  const priceFilter = params.get("price") || "all";
  const modeFilter = params.get("mode") || "all";
  const skillFilter = params.get("skill") || "all";

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(params);
    if (val === "all") next.delete(key); else next.set(key, val);
    setParams(next);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("teaching_services")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) toast.error(error.message);
      const list = (data || []) as TeachingService[];
      // fetch provider names
      const ids = Array.from(new Set(list.map((s) => s.provider_user_id)));
      let nameMap: Record<string, string> = {};
      if (ids.length) {
        const { data: profs } = await supabase
          .from("profiles")
          .select("user_id,name")
          .in("user_id", ids);
        nameMap = Object.fromEntries((profs || []).map((p: any) => [p.user_id, p.name]));
      }
      setServices(list.map((s) => ({ ...s, provider_name: nameMap[s.provider_user_id] || "Provider" })));
      setLoading(false);
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (category !== "all" && s.sub_category !== category) return false;
      if (priceFilter === "free" && !s.is_free) return false;
      if (priceFilter === "paid" && s.is_free) return false;
      if (modeFilter !== "all" && s.mode !== modeFilter && s.mode !== "both") return false;
      if (skillFilter !== "all" && s.skill_level !== skillFilter) return false;
      if (search && !`${s.title} ${s.description}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [services, category, priceFilter, modeFilter, skillFilter, search]);

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-warning/10 py-12">
        <div className="container mx-auto px-4">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <GraduationCap className="h-4 w-4" /> Learn & Teach
              </div>
              <h1 className="text-3xl font-extrabold md:text-4xl">Discover Learning Sessions</h1>
              <p className="mt-1 text-muted-foreground">Tutoring, skill training, and career mentorship from verified providers.</p>
            </div>
            <Link to="/teach">
              <Button variant="outline" className="gap-2">
                <Sparkles className="h-4 w-4" /> I want to teach
              </Button>
            </Link>
          </div>

          {/* Category pills */}
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              onClick={() => updateParam("category", "all")}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${category === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40"}`}
            >
              All
            </button>
            {TEACHING_SUB_CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => updateParam("category", c.value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${category === c.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40"}`}
              >
                {c.icon} {c.label}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="grid gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search topics, skills…" className="pl-9" />
            </div>
            <Select value={priceFilter} onValueChange={(v) => updateParam("price", v)}>
              <SelectTrigger><SelectValue placeholder="Price" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any price</SelectItem>
                <SelectItem value="free">Free (CSR)</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
            <Select value={modeFilter} onValueChange={(v) => updateParam("mode", v)}>
              <SelectTrigger><SelectValue placeholder="Mode" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any mode</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SKILL_LEVELS.map((l) => (
              <button
                key={l.value}
                onClick={() => updateParam("skill", skillFilter === l.value ? "all" : l.value)}
                className={`rounded-md border px-3 py-1 text-xs font-medium transition ${skillFilter === l.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card hover:border-primary/40"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56" />)}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="p-12 text-center">
            <GraduationCap className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">No sessions match your filters yet.</p>
            <Link to="/teach"><Button className="mt-4">Be the first to teach</Button></Link>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const meta = getSubCategoryMeta(s.sub_category);
              return (
                <Card key={s.id} className="group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-elevated">
                  <div className="h-2 bg-gradient-to-r from-primary to-warning" />
                  <CardContent className="p-5">
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <Badge variant="outline" className="gap-1">
                        <span>{meta?.icon}</span> {meta?.label}
                      </Badge>
                      {s.is_free ? (
                        <Badge className="gap-1 bg-success/15 text-success hover:bg-success/15">
                          <Heart className="h-3 w-3" /> Free
                        </Badge>
                      ) : (
                        <Badge variant="secondary">₹{s.price_per_hour}/hr</Badge>
                      )}
                    </div>
                    <h3 className="mb-1 line-clamp-1 font-bold">{s.title}</h3>
                    <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {s.duration_minutes} min</span>
                      <span className="flex items-center gap-1">
                        {s.mode === "online" ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                        {s.mode}
                      </span>
                      <Badge variant="outline" className="text-xs capitalize">{s.skill_level}</Badge>
                    </div>
                    {s.is_free && s.ngo_sponsor && (
                      <p className="mb-2 text-xs text-success">🤝 Sponsored by {s.ngo_sponsor}</p>
                    )}
                    {s.sdg_tags?.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-1">
                        {s.sdg_tags.map((tag) => {
                          const sdg = SDG_OPTIONS.find((x) => x.value === tag);
                          return sdg ? (
                            <span key={tag} className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${sdg.color}`}>
                              {sdg.label.split("—")[0].trim()}
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-xs text-muted-foreground">by {s.provider_name}</span>
                      <Button size="sm" onClick={() => navigate(`/learn/book/${s.id}`)}>Book</Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default LearnPage;