import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, Sparkles, ArrowRight } from "lucide-react";
import { TEACHING_SUB_CATEGORIES } from "@/lib/teaching";

const SkillShareSection = () => {
  return (
    <section className="relative overflow-hidden border-t border-border bg-gradient-to-br from-accent/30 via-background to-primary/5 py-20">
      <div className="absolute inset-0 -z-10 opacity-50">
        <div className="absolute -top-32 -left-32 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-warning/20 blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Learn & Teach
          </div>
          <h2 className="mb-3 text-3xl font-extrabold leading-tight md:text-5xl">
            Learn or Teach <span className="bg-gradient-to-r from-primary to-warning bg-clip-text text-transparent">Anything</span>
          </h2>
          <p className="mx-auto max-w-xl text-muted-foreground">
            Book skill-based learning sessions or share what you know. Earn while teaching, or contribute free sessions for the community.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
          {TEACHING_SUB_CATEGORIES.map((cat) => (
            <Link
              to={`/learn?category=${cat.value}`}
              key={cat.value}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-warning opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-warning/15 text-3xl">
                {cat.icon}
              </div>
              <h3 className="mb-2 text-lg font-bold">{cat.label}</h3>
              <p className="text-sm text-muted-foreground">{cat.desc}</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                Explore <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/learn">
            <Button size="lg" className="gap-2 gradient-hero border-0 text-primary-foreground shadow-elevated">
              <GraduationCap className="h-5 w-5" /> Start Learning
            </Button>
          </Link>
          <Link to="/teach">
            <Button size="lg" variant="outline" className="gap-2 border-primary/40">
              <Sparkles className="h-5 w-5" /> Start Teaching
            </Button>
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          🌱 Powered by SDG 4 (Education) · SDG 8 (Decent Work) · SDG 10 (Reduced Inequalities)
        </p>
      </div>
    </section>
  );
};

export default SkillShareSection;