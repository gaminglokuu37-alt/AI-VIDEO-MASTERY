-- AI VIDEO MASTERY - Row Level Security (RLS) Policies

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'super_admin')
      AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Auto-create profile when a user registers via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  customer_role_id UUID;
BEGIN
  SELECT id INTO customer_role_id FROM public.roles WHERE name = 'customer' LIMIT 1;
  INSERT INTO public.profiles (id, email, full_name, role_id, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, ''), '@', 1)),
    customer_role_id,
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on all tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutorials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Roles: readable by authenticated, editable by admin
CREATE POLICY "roles_read" ON public.roles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "roles_admin" ON public.roles FOR ALL USING (public.is_admin());

-- Profiles: own profile or admin (customers cannot elevate own role via column check in API)
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "profiles_admin_all" ON public.profiles FOR ALL USING (public.is_admin());

-- Public catalog reads (published items) + admin write
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "categories_admin_write" ON public.categories FOR ALL USING (public.is_admin());

CREATE POLICY "products_public_read" ON public.products FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "products_admin_write" ON public.products FOR ALL USING (public.is_admin());

CREATE POLICY "prompts_public_read" ON public.prompts FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "prompts_admin_write" ON public.prompts FOR ALL USING (public.is_admin());

CREATE POLICY "services_public_read" ON public.services FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "services_admin_write" ON public.services FOR ALL USING (public.is_admin());

CREATE POLICY "portfolio_public_read" ON public.portfolio_items FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "portfolio_admin_write" ON public.portfolio_items FOR ALL USING (public.is_admin());

CREATE POLICY "tutorials_public_read" ON public.tutorials FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "tutorials_admin_write" ON public.tutorials FOR ALL USING (public.is_admin());

CREATE POLICY "blog_public_read" ON public.blog_posts FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "blog_admin_write" ON public.blog_posts FOR ALL USING (public.is_admin());

CREATE POLICY "app_versions_public_read" ON public.app_versions FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "app_versions_admin_write" ON public.app_versions FOR ALL USING (public.is_admin());

CREATE POLICY "feature_permissions_public_read" ON public.feature_permissions FOR SELECT USING (true);
CREATE POLICY "feature_permissions_admin_write" ON public.feature_permissions FOR ALL USING (public.is_admin());

CREATE POLICY "app_settings_read" ON public.app_settings FOR SELECT USING (is_public = true OR public.is_admin());
CREATE POLICY "app_settings_admin_write" ON public.app_settings FOR ALL USING (public.is_admin());

-- User-scoped tables
CREATE POLICY "orders_own_read" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "orders_own_insert" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "orders_admin_all" ON public.orders FOR ALL USING (public.is_admin());

CREATE POLICY "order_items_read" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "order_items_admin_write" ON public.order_items FOR ALL USING (public.is_admin());

CREATE POLICY "projects_own_read" ON public.projects FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "projects_own_insert" ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "projects_admin_all" ON public.projects FOR ALL USING (public.is_admin());

CREATE POLICY "downloads_own" ON public.downloads FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "favorites_own" ON public.favorites FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "notifications_own" ON public.notifications FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "support_tickets_read" ON public.support_tickets FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "support_tickets_insert" ON public.support_tickets FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "support_tickets_admin_all" ON public.support_tickets FOR ALL USING (public.is_admin());

CREATE POLICY "uploaded_files_own" ON public.uploaded_files FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "ai_generations_own" ON public.ai_generations FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "subscription_plans_read" ON public.subscription_plans FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "subscription_plans_admin" ON public.subscription_plans FOR ALL USING (public.is_admin());

CREATE POLICY "payments_own" ON public.payments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "payments_admin" ON public.payments FOR ALL USING (public.is_admin());
