export const TEACHING_SUB_CATEGORIES = [
  { value: "tutoring", label: "Home Tutoring", icon: "📘", desc: "Academic subjects for school & college" },
  { value: "skill_training", label: "Skill Training", icon: "🛠️", desc: "Plumbing, Electrical, Coding, Design & more" },
  { value: "mentorship", label: "Career Mentorship", icon: "🎯", desc: "Resume review, interview prep, guidance" },
] as const;

export type TeachingSubCategory = typeof TEACHING_SUB_CATEGORIES[number]["value"];

export const SKILL_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

export const TEACHING_MODES = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
  { value: "both", label: "Online + Offline" },
] as const;

export const SDG_OPTIONS = [
  { value: "sdg4", label: "SDG 4 — Quality Education", color: "bg-red-500/10 text-red-600 border-red-500/30" },
  { value: "sdg8", label: "SDG 8 — Decent Work & Growth", color: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
  { value: "sdg10", label: "SDG 10 — Reduced Inequalities", color: "bg-pink-500/10 text-pink-600 border-pink-500/30" },
] as const;

export const getSdgLabel = (value: string) => SDG_OPTIONS.find((s) => s.value === value);
export const getSubCategoryMeta = (value: string) =>
  TEACHING_SUB_CATEGORIES.find((c) => c.value === value);

export interface TeachingService {
  id: string;
  provider_user_id: string;
  sub_category: TeachingSubCategory;
  title: string;
  description: string;
  skill_level: "beginner" | "intermediate" | "advanced";
  mode: "online" | "offline" | "both";
  duration_minutes: number;
  price_per_hour: number;
  is_free: boolean;
  ngo_sponsor: string | null;
  sdg_tags: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TeachingBooking {
  id: string;
  booking_code: string;
  teaching_service_id: string;
  learner_id: string;
  provider_user_id: string;
  session_date: string;
  time_slot: string;
  mode: "online" | "offline";
  learner_note: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  is_free_session: boolean;
  payment_status: "unpaid" | "paid" | "waived";
  amount: number;
  cancellation_reason: string | null;
  created_at: string;
}