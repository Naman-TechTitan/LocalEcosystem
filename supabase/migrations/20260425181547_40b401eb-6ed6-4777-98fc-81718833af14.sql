-- Teaching services offered by providers
CREATE TABLE public.teaching_services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  provider_user_id UUID NOT NULL,
  sub_category TEXT NOT NULL CHECK (sub_category IN ('tutoring','skill_training','mentorship')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  skill_level TEXT NOT NULL DEFAULT 'beginner' CHECK (skill_level IN ('beginner','intermediate','advanced')),
  mode TEXT NOT NULL DEFAULT 'online' CHECK (mode IN ('online','offline','both')),
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  price_per_hour NUMERIC NOT NULL DEFAULT 0,
  is_free BOOLEAN NOT NULL DEFAULT false,
  ngo_sponsor TEXT,
  sdg_tags TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_teaching_services_provider ON public.teaching_services(provider_user_id);
CREATE INDEX idx_teaching_services_subcat ON public.teaching_services(sub_category);
CREATE INDEX idx_teaching_services_active ON public.teaching_services(is_active);

ALTER TABLE public.teaching_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active teaching services"
  ON public.teaching_services FOR SELECT USING (is_active = true OR auth.uid() = provider_user_id);

CREATE POLICY "Providers can insert own teaching services"
  ON public.teaching_services FOR INSERT WITH CHECK (auth.uid() = provider_user_id);

CREATE POLICY "Providers can update own teaching services"
  ON public.teaching_services FOR UPDATE USING (auth.uid() = provider_user_id);

CREATE POLICY "Providers can delete own teaching services"
  ON public.teaching_services FOR DELETE USING (auth.uid() = provider_user_id);

CREATE TRIGGER update_teaching_services_updated_at
BEFORE UPDATE ON public.teaching_services
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Bookings made by learners against teaching services
CREATE TABLE public.teaching_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_code TEXT NOT NULL DEFAULT substr(md5(random()::text), 1, 8),
  teaching_service_id UUID NOT NULL REFERENCES public.teaching_services(id) ON DELETE CASCADE,
  learner_id UUID NOT NULL,
  provider_user_id UUID NOT NULL,
  session_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'online' CHECK (mode IN ('online','offline')),
  learner_note TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','completed','cancelled')),
  is_free_session BOOLEAN NOT NULL DEFAULT false,
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','waived')),
  amount NUMERIC NOT NULL DEFAULT 0,
  cancellation_reason TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_teaching_bookings_learner ON public.teaching_bookings(learner_id);
CREATE INDEX idx_teaching_bookings_provider ON public.teaching_bookings(provider_user_id);
CREATE INDEX idx_teaching_bookings_service ON public.teaching_bookings(teaching_service_id);

ALTER TABLE public.teaching_bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Learners can view own teaching bookings"
  ON public.teaching_bookings FOR SELECT USING (auth.uid() = learner_id);

CREATE POLICY "Providers can view bookings for their teaching services"
  ON public.teaching_bookings FOR SELECT USING (auth.uid() = provider_user_id);

CREATE POLICY "Learners can create teaching bookings"
  ON public.teaching_bookings FOR INSERT WITH CHECK (auth.uid() = learner_id);

CREATE POLICY "Learners can update own teaching bookings"
  ON public.teaching_bookings FOR UPDATE USING (auth.uid() = learner_id);

CREATE POLICY "Providers can update bookings for their teaching services"
  ON public.teaching_bookings FOR UPDATE USING (auth.uid() = provider_user_id);

CREATE TRIGGER update_teaching_bookings_updated_at
BEFORE UPDATE ON public.teaching_bookings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();