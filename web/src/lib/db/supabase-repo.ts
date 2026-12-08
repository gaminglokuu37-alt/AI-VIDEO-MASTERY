import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAdminClient, getSupabasePublicClient } from '@/lib/supabase/config';
import type { AiGenerationRecord } from '@/lib/db/seed-data';
import type {
  AiProviderConfig,
  AppVersion,
  BlogPost,
  Category,
  CustomerProject,
  DigitalProduct,
  DownloadRecord,
  FavoriteRecord,
  FeaturePermission,
  MonetizationConfig,
  NotificationItem,
  OrderStatus,
  PlatformType,
  PortfolioItem,
  PromptItem,
  ServiceItem,
  ServiceOrder,
  SubscriptionPlan,
  SupportTicket,
  TutorialItem,
  UploadedFileRecord,
  UserProfile,
  UserRole,
} from '@/types/domain';

type Row = Record<string, unknown>;

export class SupabaseRepository {
  private admin(): SupabaseClient {
    const client = getSupabaseAdminClient();
    if (!client) {
      throw new Error('Supabase admin client is not configured.');
    }
    return client;
  }

  getStorageMode(): 'supabase' | 'local' {
    return 'supabase';
  }

  private mapProfile(row: Row): UserProfile {
    return {
      id: String(row.id),
      email: String(row.email || ''),
      fullName: String(row.full_name || ''),
      avatarUrl: (row.avatar_url as string | null) ?? null,
      phone: (row.phone as string | null) ?? null,
      companyName: (row.company_name as string | null) ?? null,
      role: (row.role as UserRole) || 'customer',
      themePreference: (row.theme_preference as 'dark' | 'light') || 'dark',
      preferredPlatform: (row.preferred_platform as PlatformType) || 'web',
      isActive: Boolean(row.is_active ?? true),
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || new Date().toISOString()),
    };
  }

  private mapCategory(row: Row): Category {
    return {
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      type: (row.type as Category['type']) || 'prompt',
      description: String(row.description || ''),
      icon: String(row.icon || 'sparkles'),
      sortOrder: Number(row.sort_order ?? 0),
      isActive: Boolean(row.is_active ?? true),
    };
  }

  private mapPrompt(row: Row, catName?: string): PromptItem {
    return {
      id: String(row.id),
      title: String(row.title),
      slug: String(row.slug),
      categoryId: String(row.category_id || ''),
      categoryName: catName || 'General',
      coverImage: String(row.cover_image || '/images/placeholder-prompt.svg'),
      description: String(row.description || ''),
      promptPreview: String(row.prompt_preview || ''),
      fullPrompt: String(row.full_prompt || ''),
      instructions: String(row.instructions || ''),
      exampleOutput: String(row.example_output || ''),
      tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
      aiModel: String(row.ai_model || 'Google Flow / Veo'),
      isFeatured: Boolean(row.is_featured),
      isPublished: Boolean(row.is_published ?? true),
      isAppOnly: Boolean(row.is_app_only ?? true),
      copyCount: Number(row.copy_count ?? 0),
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || new Date().toISOString()),
    };
  }

  private mapProduct(row: Row): DigitalProduct {
    return {
      id: String(row.id),
      title: String(row.title),
      slug: String(row.slug),
      description: String(row.description || ''),
      shortDescription: String(row.short_description || ''),
      categoryId: String(row.category_id || ''),
      coverImage: String(row.cover_image || '/images/placeholder-prompt.svg'),
      priceCents: Number(row.price_cents ?? 0),
      currency: String(row.currency || 'USD'),
      isFree: Boolean(row.is_free ?? true),
      isFeatured: Boolean(row.is_featured),
      isPublished: Boolean(row.is_published ?? true),
      platformScope: (row.platform_scope as DigitalProduct['platformScope']) || 'app_only',
      tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
      createdAt: String(row.created_at || new Date().toISOString()),
    };
  }

  private mapService(row: Row): ServiceItem {
    return {
      id: String(row.id),
      title: String(row.title),
      slug: String(row.slug),
      serviceGroup: (row.service_group as ServiceItem['serviceGroup']) || 'creative',
      tagline: String(row.tagline || ''),
      description: String(row.description || ''),
      deliverables: Array.isArray(row.deliverables) ? (row.deliverables as string[]) : [],
      turnaroundDays: Number(row.turnaround_days ?? 3),
      startingPriceCents: Number(row.starting_price_cents ?? 0),
      isFreeQuote: Boolean(row.is_free_quote ?? true),
      coverImage: String(row.cover_image || '/images/placeholder-service.svg'),
      icon: String(row.icon || 'sparkles'),
      features: Array.isArray(row.features) ? (row.features as string[]) : [],
      isFeatured: Boolean(row.is_featured),
      isPublished: Boolean(row.is_published ?? true),
      isAppOnly: Boolean(row.is_app_only ?? true),
      sortOrder: Number(row.sort_order ?? 0),
    };
  }

  private mapOrder(row: Row): ServiceOrder {
    return {
      id: String(row.id),
      orderNumber: String(row.order_number),
      userId: String(row.user_id),
      serviceId: (row.service_id as string | null) ?? null,
      serviceTitle: String(row.video_type || 'Custom Creative Service'),
      customerName: String(row.customer_name),
      businessName: String(row.business_name || ''),
      contactEmail: String(row.contact_email),
      contactPhone: String(row.contact_phone || ''),
      productDescription: String(row.product_description || ''),
      videoType: String(row.video_type || ''),
      preferredDuration: String(row.preferred_duration || ''),
      preferredLanguage: String(row.preferred_language || 'English'),
      videoStyle: String(row.video_style || ''),
      additionalInstructions: String(row.additional_instructions || ''),
      referenceFiles: Array.isArray(row.reference_files) ? (row.reference_files as string[]) : [],
      logoUrl: (row.logo_url as string | null) ?? null,
      status: (row.status as OrderStatus) || 'Pending',
      sourcePlatform: (row.source_platform as PlatformType) || 'android-app',
      quotedAmountCents: (row.quoted_amount_cents as number | null) ?? null,
      adminNotes: String(row.admin_notes || ''),
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || new Date().toISOString()),
    };
  }

  private mapProject(row: Row): CustomerProject {
    return {
      id: String(row.id),
      userId: String(row.user_id),
      orderId: (row.order_id as string | null) ?? null,
      title: String(row.title),
      projectType: String(row.project_type || 'video_ad'),
      status: String(row.status || 'Pending'),
      progressPercent: Number(row.progress_percent ?? 10),
      summary: String(row.summary || ''),
      deliverableUrls: Array.isArray(row.deliverable_urls)
        ? (row.deliverable_urls as CustomerProject['deliverableUrls'])
        : [],
      aiOutput: (row.ai_output as string | null) ?? null,
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || new Date().toISOString()),
    };
  }

  private mapPermission(row: Row): FeaturePermission {
    return {
      id: String(row.id),
      featureKey: String(row.feature_key),
      featureName: String(row.feature_name),
      description: String(row.description || ''),
      category: String(row.category || 'general'),
      webEnabled: Boolean(row.web_enabled),
      appEnabled: Boolean(row.app_enabled),
      requiresAuth: Boolean(row.requires_auth ?? true),
      updatedAt: String(row.updated_at || new Date().toISOString()),
    };
  }

  // --- Users & Auth ---
  async getUserById(id: string): Promise<UserProfile | null> {
    const { data, error } = await this.admin().from('profiles').select('*').eq('id', id).maybeSingle();
    if (error || !data) return null;
    return this.mapProfile(data as Row);
  }

  async getUserByEmail(email: string): Promise<UserProfile | null> {
    const normalized = email.trim().toLowerCase();
    const { data, error } = await this.admin().from('profiles').select('*').eq('email', normalized).maybeSingle();
    if (error || !data) return null;
    return this.mapProfile(data as Row);
  }

  async authenticateUser(email: string, password: string): Promise<UserProfile | null> {
    const pub = getSupabasePublicClient();
    if (!pub) return null;
    const normalized = email.trim().toLowerCase();
    const { data, error } = await pub.auth.signInWithPassword({ email: normalized, password });
    if (error || !data.user) return null;
    const profile = await this.getUserById(data.user.id);
    if (!profile || !profile.isActive) return null;
    return profile;
  }

  async registerUser(input: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    companyName?: string;
    preferredPlatform?: PlatformType;
  }): Promise<UserProfile> {
    const sb = this.admin();
    const normalized = input.email.trim().toLowerCase();
    const { data: created, error } = await sb.auth.admin.createUser({
      email: normalized,
      password: input.password,
      email_confirm: true,
      user_metadata: { full_name: input.fullName.trim() },
    });
    if (error || !created.user) {
      throw new Error(error?.message || 'Unable to register account.');
    }

    const userId = created.user.id;
    await sb
      .from('profiles')
      .upsert({
        id: userId,
        email: normalized,
        full_name: input.fullName.trim(),
        phone: input.phone?.trim() || null,
        company_name: input.companyName?.trim() || null,
        preferred_platform: input.preferredPlatform || 'web',
        role: 'customer',
        theme_preference: 'dark',
        is_active: true,
      });

    await sb.from('notifications').insert({
      user_id: userId,
      title: 'Welcome to AI Video Mastery',
      message: 'Your creator account is ready. Download the Android App to unlock all 11 AI Tools & Master Prompts free.',
      type: 'info',
      action_url: '/download-app',
    });

    const profile = await this.getUserById(userId);
    if (!profile) throw new Error('Profile creation failed.');
    return profile;
  }

  async updateUserProfile(
    userId: string,
    patch: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'companyName' | 'themePreference' | 'avatarUrl'>>
  ): Promise<UserProfile | null> {
    const update: Row = {};
    if (patch.fullName !== undefined) update.full_name = patch.fullName;
    if (patch.phone !== undefined) update.phone = patch.phone;
    if (patch.companyName !== undefined) update.company_name = patch.companyName;
    if (patch.themePreference !== undefined) update.theme_preference = patch.themePreference;
    if (patch.avatarUrl !== undefined) update.avatar_url = patch.avatarUrl;

    const { data, error } = await this.admin()
      .from('profiles')
      .update(update)
      .eq('id', userId)
      .select('*')
      .maybeSingle();
    if (error || !data) return null;
    return this.mapProfile(data as Row);
  }

  async listUsers(): Promise<UserProfile[]> {
    const { data } = await this.admin().from('profiles').select('*').order('created_at', { ascending: false });
    return (data || []).map((r) => this.mapProfile(r as Row));
  }

  async adminUpdateUser(
    userId: string,
    patch: Partial<Pick<UserProfile, 'role' | 'isActive' | 'fullName'>>
  ): Promise<UserProfile | null> {
    const update: Row = {};
    if (patch.role !== undefined) update.role = patch.role;
    if (patch.isActive !== undefined) update.is_active = patch.isActive;
    if (patch.fullName !== undefined) update.full_name = patch.fullName;

    const { data, error } = await this.admin()
      .from('profiles')
      .update(update)
      .eq('id', userId)
      .select('*')
      .maybeSingle();
    if (error || !data) return null;
    return this.mapProfile(data as Row);
  }

  // --- Categories ---
  async listCategories(type?: Category['type']): Promise<Category[]> {
    let q = this.admin().from('categories').select('*').eq('is_active', true).order('sort_order');
    if (type) q = q.eq('type', type);
    const { data } = await q;
    return (data || []).map((r) => this.mapCategory(r as Row));
  }

  async upsertCategory(input: Omit<Category, 'id'> & { id?: string }): Promise<Category> {
    const payload: Row = {
      name: input.name,
      slug: input.slug,
      type: input.type,
      description: input.description,
      icon: input.icon,
      sort_order: input.sortOrder,
      is_active: input.isActive,
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('categories').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save category');
    return this.mapCategory(data as Row);
  }

  async deleteCategory(id: string): Promise<boolean> {
    const { error } = await this.admin().from('categories').delete().eq('id', id);
    return !error;
  }

  // --- Prompts ---
  async listPrompts(opts?: { category?: string; search?: string; includeUnpublished?: boolean }): Promise<PromptItem[]> {
    const sb = this.admin();
    const [{ data: cats }, { data: rows }] = await Promise.all([
      sb.from('categories').select('*'),
      sb.from('prompts').select('*').order('created_at', { ascending: false }),
    ]);
    const catMap = new Map<string, Category>();
    for (const c of cats || []) {
      const mapped = this.mapCategory(c as Row);
      catMap.set(mapped.id, mapped);
    }

    let items = (rows || []).map((r) => {
      const row = r as Row;
      const cat = catMap.get(String(row.category_id || ''));
      return this.mapPrompt(row, cat?.name);
    });

    if (!opts?.includeUnpublished) items = items.filter((p) => p.isPublished);
    if (opts?.category && opts.category !== 'all') {
      items = items.filter(
        (p) => p.categoryId === opts.category || catMap.get(p.categoryId)?.slug === opts.category
      );
    }
    if (opts?.search) {
      const q = opts.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          (p.categoryName || '').toLowerCase().includes(q)
      );
    }
    return items;
  }

  async getPromptById(idOrSlug: string): Promise<PromptItem | null> {
    const sb = this.admin();
    const isUuid = /^[0-9a-f-]{36}$/i.test(idOrSlug);
    const { data } = await sb
      .from('prompts')
      .select('*')
      .eq(isUuid ? 'id' : 'slug', idOrSlug)
      .maybeSingle();
    if (!data) return null;
    const row = data as Row;
    let catName: string | undefined;
    if (row.category_id) {
      const { data: cat } = await sb.from('categories').select('name').eq('id', row.category_id).maybeSingle();
      catName = cat?.name as string | undefined;
    }
    return this.mapPrompt(row, catName);
  }

  async upsertPrompt(
    input: Partial<PromptItem> & { title: string; categoryId: string; description: string; promptPreview: string; fullPrompt: string }
  ): Promise<PromptItem> {
    const slug =
      input.slug ||
      `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
    const payload: Row = {
      title: input.title,
      slug,
      category_id: input.categoryId || null,
      cover_image: input.coverImage || '/images/placeholder-prompt.svg',
      description: input.description,
      prompt_preview: input.promptPreview,
      full_prompt: input.fullPrompt,
      instructions: input.instructions || '',
      example_output: input.exampleOutput || '',
      tags: input.tags || [],
      ai_model: input.aiModel || 'Google Flow / Veo',
      is_featured: Boolean(input.isFeatured),
      is_published: input.isPublished ?? true,
      is_app_only: input.isAppOnly ?? true,
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('prompts').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save prompt');
    return this.mapPrompt(data as Row);
  }

  async incrementPromptCopy(id: string): Promise<void> {
    const prompt = await this.getPromptById(id);
    if (!prompt) return;
    await this.admin().from('prompts').update({ copy_count: prompt.copyCount + 1 }).eq('id', id);
  }

  async deletePrompt(id: string): Promise<boolean> {
    const { error } = await this.admin().from('prompts').delete().eq('id', id);
    return !error;
  }

  // --- Products ---
  async listProducts(includeUnpublished = false): Promise<DigitalProduct[]> {
    let q = this.admin().from('products').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    return (data || []).map((r) => this.mapProduct(r as Row));
  }

  async upsertProduct(input: Partial<DigitalProduct> & { title: string; description: string }): Promise<DigitalProduct> {
    const payload: Row = {
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      description: input.description,
      short_description: input.shortDescription || input.description.slice(0, 110),
      category_id: input.categoryId || null,
      cover_image: input.coverImage || '/images/placeholder-prompt.svg',
      price_cents: input.priceCents ?? 0,
      currency: input.currency || 'USD',
      is_free: input.isFree ?? true,
      is_featured: Boolean(input.isFeatured),
      is_published: input.isPublished ?? true,
      platform_scope: input.platformScope || 'app_only',
      tags: input.tags || [],
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('products').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save product');
    return this.mapProduct(data as Row);
  }

  async deleteProduct(id: string): Promise<boolean> {
    const { error } = await this.admin().from('products').delete().eq('id', id);
    return !error;
  }

  // --- Services ---
  async listServices(includeUnpublished = false): Promise<ServiceItem[]> {
    let q = this.admin().from('services').select('*').order('sort_order');
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    return (data || []).map((r) => this.mapService(r as Row));
  }

  async getServiceBySlug(slug: string): Promise<ServiceItem | null> {
    const isUuid = /^[0-9a-f-]{36}$/i.test(slug);
    const { data } = await this.admin()
      .from('services')
      .select('*')
      .eq(isUuid ? 'id' : 'slug', slug)
      .maybeSingle();
    return data ? this.mapService(data as Row) : null;
  }

  async upsertService(input: Partial<ServiceItem> & { title: string; slug: string; description: string }): Promise<ServiceItem> {
    const payload: Row = {
      title: input.title,
      slug: input.slug,
      service_group: input.serviceGroup || 'creative',
      tagline: input.tagline || '',
      description: input.description,
      deliverables: input.deliverables || [],
      turnaround_days: input.turnaroundDays ?? 3,
      starting_price_cents: input.startingPriceCents ?? 0,
      is_free_quote: input.isFreeQuote ?? true,
      cover_image: input.coverImage || '/images/placeholder-service.svg',
      icon: input.icon || 'sparkles',
      features: input.features || [],
      is_featured: Boolean(input.isFeatured),
      is_published: input.isPublished ?? true,
      is_app_only: input.isAppOnly ?? true,
      sort_order: input.sortOrder ?? 10,
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('services').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save service');
    return this.mapService(data as Row);
  }

  async deleteService(id: string): Promise<boolean> {
    const { error } = await this.admin().from('services').delete().eq('id', id);
    return !error;
  }

  // --- Orders & Projects ---
  async listOrders(userId?: string): Promise<ServiceOrder[]> {
    let q = this.admin().from('orders').select('*').order('created_at', { ascending: false });
    if (userId) q = q.eq('user_id', userId);
    const { data } = await q;
    return (data || []).map((r) => this.mapOrder(r as Row));
  }

  async createOrder(
    input: Omit<ServiceOrder, 'id' | 'orderNumber' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
  ): Promise<ServiceOrder> {
    const sb = this.admin();
    const orderNumber = `AVM-${Date.now().toString().slice(-5)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const { data, error } = await sb
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: input.userId,
        service_id: input.serviceId || null,
        customer_name: input.customerName,
        business_name: input.businessName || '',
        contact_email: input.contactEmail,
        contact_phone: input.contactPhone || '',
        product_description: input.productDescription,
        video_type: input.videoType || input.serviceTitle || 'Custom Creative Service',
        preferred_duration: input.preferredDuration || '',
        preferred_language: input.preferredLanguage || 'English',
        video_style: input.videoStyle || '',
        additional_instructions: input.additionalInstructions || '',
        reference_files: input.referenceFiles || [],
        logo_url: input.logoUrl || null,
        status: 'Pending',
        source_platform: input.sourcePlatform || 'android-app',
        quoted_amount_cents: input.quotedAmountCents ?? null,
      })
      .select('*')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to create order.');
    const order = this.mapOrder(data as Row);

    await sb.from('projects').insert({
      user_id: input.userId,
      order_id: order.id,
      title: `${input.businessName || input.customerName} — ${order.serviceTitle}`,
      project_type: 'video_ad',
      status: 'Pending',
      progress_percent: 10,
      summary: `Order ${orderNumber} received. Awaiting studio review.`,
      deliverable_urls: [],
    });

    await sb.from('notifications').insert({
      user_id: input.userId,
      title: `Order ${orderNumber} Confirmed`,
      message: `We received your ${order.serviceTitle} brief. Track live production stages inside My Projects.`,
      type: 'order',
      action_url: '/dashboard',
    });

    return order;
  }

  async updateOrderStatus(
    orderId: string,
    patch: { status?: OrderStatus; adminNotes?: string; quotedAmountCents?: number | null; deliverableUrl?: string; deliverableName?: string }
  ): Promise<ServiceOrder | null> {
    const sb = this.admin();
    const update: Row = {};
    if (patch.status) update.status = patch.status;
    if (patch.adminNotes !== undefined) update.admin_notes = patch.adminNotes;
    if (patch.quotedAmountCents !== undefined) update.quoted_amount_cents = patch.quotedAmountCents;

    const { data, error } = await sb.from('orders').update(update).eq('id', orderId).select('*').maybeSingle();
    if (error || !data) return null;
    const order = this.mapOrder(data as Row);

    const progressByStatus: Record<OrderStatus, number> = {
      Pending: 10,
      Reviewing: 25,
      'Quotation Sent': 35,
      Confirmed: 45,
      'In Production': 70,
      Revision: 85,
      Completed: 95,
      Delivered: 100,
    };

    const { data: prj } = await sb.from('projects').select('*').eq('order_id', orderId).maybeSingle();
    if (prj) {
      const existingDeliverables = Array.isArray(prj.deliverable_urls)
        ? (prj.deliverable_urls as CustomerProject['deliverableUrls'])
        : [];
      const deliverables =
        patch.deliverableUrl && patch.deliverableName
          ? [...existingDeliverables, { name: patch.deliverableName, url: patch.deliverableUrl, size: 'Master Export' }]
          : existingDeliverables;

      await sb
        .from('projects')
        .update({
          status: patch.status || String(prj.status),
          progress_percent: patch.status ? progressByStatus[patch.status] : Number(prj.progress_percent),
          summary: patch.adminNotes || String(prj.summary),
          deliverable_urls: deliverables,
        })
        .eq('id', prj.id);
    }

    if (patch.status) {
      await sb.from('notifications').insert({
        user_id: order.userId,
        title: `Order ${order.orderNumber} → ${patch.status}`,
        message: patch.adminNotes || `Your order status has been updated to ${patch.status}.`,
        type: 'order',
        action_url: '/dashboard',
      });
    }
    return order;
  }

  async listProjects(userId?: string): Promise<CustomerProject[]> {
    let q = this.admin().from('projects').select('*').order('updated_at', { ascending: false });
    if (userId) q = q.eq('user_id', userId);
    const { data } = await q;
    return (data || []).map((r) => this.mapProject(r as Row));
  }

  async createProject(input: {
    userId: string;
    title: string;
    projectType?: string;
    summary?: string;
    aiOutput?: string | null;
    deliverableUrls?: { name: string; url: string; size: string }[];
  }): Promise<CustomerProject> {
    const { data, error } = await this.admin()
      .from('projects')
      .insert({
        user_id: input.userId,
        title: input.title,
        project_type: input.projectType || 'ai_generation',
        status: 'Completed',
        progress_percent: 100,
        summary: input.summary || 'Saved from AI Studio',
        deliverable_urls: input.deliverableUrls || [],
        ai_output: input.aiOutput ?? null,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save project');
    return this.mapProject(data as Row);
  }

  // --- Favorites, Downloads, Notifications ---
  async listFavorites(userId: string): Promise<FavoriteRecord[]> {
    const { data } = await this.admin().from('favorites').select('*').eq('user_id', userId);
    return (data || []).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      itemType: r.item_type as FavoriteRecord['itemType'],
      itemId: String(r.item_id),
      createdAt: String(r.created_at),
    }));
  }

  async toggleFavorite(userId: string, itemType: FavoriteRecord['itemType'], itemId: string): Promise<{ favorited: boolean }> {
    const sb = this.admin();
    const { data: existing } = await sb
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('item_type', itemType)
      .eq('item_id', itemId)
      .maybeSingle();

    if (existing) {
      await sb.from('favorites').delete().eq('id', existing.id);
      return { favorited: false };
    }
    await sb.from('favorites').insert({ user_id: userId, item_type: itemType, item_id: itemId });
    return { favorited: true };
  }

  async listDownloads(userId: string): Promise<DownloadRecord[]> {
    const { data } = await this.admin().from('downloads').select('*').eq('user_id', userId);
    return (data || []).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      productId: (r.product_id as string | null) ?? null,
      promptId: (r.prompt_id as string | null) ?? null,
      projectId: (r.project_id as string | null) ?? null,
      fileName: String(r.file_name),
      fileUrl: String(r.file_url),
      fileSize: String(r.file_size || '0 KB'),
      platform: (r.platform as PlatformType) || 'android-app',
      createdAt: String(r.created_at),
    }));
  }

  async recordDownload(input: Omit<DownloadRecord, 'id' | 'createdAt'>): Promise<DownloadRecord> {
    const { data, error } = await this.admin()
      .from('downloads')
      .insert({
        user_id: input.userId,
        product_id: input.productId || null,
        prompt_id: input.promptId || null,
        project_id: input.projectId || null,
        file_name: input.fileName,
        file_url: input.fileUrl,
        file_size: input.fileSize,
        platform: input.platform,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to record download');
    return {
      ...input,
      id: String(data.id),
      createdAt: String(data.created_at),
    };
  }

  async listNotifications(userId: string): Promise<NotificationItem[]> {
    const { data } = await this.admin()
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      title: String(r.title),
      message: String(r.message),
      type: (r.type as NotificationItem['type']) || 'info',
      isRead: Boolean(r.is_read),
      actionUrl: (r.action_url as string | null) ?? null,
      createdAt: String(r.created_at),
    }));
  }

  async markNotificationsRead(userId: string): Promise<void> {
    await this.admin().from('notifications').update({ is_read: true }).eq('user_id', userId);
  }

  // --- Support Tickets ---
  async listSupportTickets(userId?: string): Promise<SupportTicket[]> {
    let q = this.admin().from('support_tickets').select('*').order('created_at', { ascending: false });
    if (userId) q = q.eq('user_id', userId);
    const { data } = await q;
    return (data || []).map((r) => ({
      id: String(r.id),
      ticketNumber: String(r.ticket_number),
      userId: (r.user_id as string | null) ?? null,
      name: String(r.name),
      email: String(r.email),
      subject: String(r.subject),
      category: String(r.category || 'general'),
      message: String(r.message),
      status: (r.status as SupportTicket['status']) || 'Open',
      adminReply: String(r.admin_reply || ''),
      sourcePlatform: (r.source_platform as PlatformType) || 'web',
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    }));
  }

  async createSupportTicket(
    input: Omit<SupportTicket, 'id' | 'ticketNumber' | 'status' | 'adminReply' | 'createdAt' | 'updatedAt'>
  ): Promise<SupportTicket> {
    const ticketNumber = `SUP-${Date.now().toString().slice(-5)}`;
    const { data, error } = await this.admin()
      .from('support_tickets')
      .insert({
        ticket_number: ticketNumber,
        user_id: input.userId || null,
        name: input.name,
        email: input.email,
        subject: input.subject,
        category: input.category,
        message: input.message,
        source_platform: input.sourcePlatform,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to create ticket');
    return {
      id: String(data.id),
      ticketNumber: String(data.ticket_number),
      userId: (data.user_id as string | null) ?? null,
      name: String(data.name),
      email: String(data.email),
      subject: String(data.subject),
      category: String(data.category),
      message: String(data.message),
      status: 'Open',
      adminReply: '',
      sourcePlatform: input.sourcePlatform,
      createdAt: String(data.created_at),
      updatedAt: String(data.updated_at),
    };
  }

  async updateSupportTicket(id: string, patch: { status?: SupportTicket['status']; adminReply?: string }): Promise<SupportTicket | null> {
    const update: Row = {};
    if (patch.status) update.status = patch.status;
    if (patch.adminReply !== undefined) update.admin_reply = patch.adminReply;
    const { data, error } = await this.admin().from('support_tickets').update(update).eq('id', id).select('*').maybeSingle();
    if (error || !data) return null;
    return {
      id: String(data.id),
      ticketNumber: String(data.ticket_number),
      userId: (data.user_id as string | null) ?? null,
      name: String(data.name),
      email: String(data.email),
      subject: String(data.subject),
      category: String(data.category),
      message: String(data.message),
      status: data.status as SupportTicket['status'],
      adminReply: String(data.admin_reply || ''),
      sourcePlatform: data.source_platform as PlatformType,
      createdAt: String(data.created_at),
      updatedAt: String(data.updated_at),
    };
  }

  // --- Feature Permissions ---
  async listFeaturePermissions(): Promise<FeaturePermission[]> {
    const { data } = await this.admin().from('feature_permissions').select('*');
    return (data || []).map((r) => this.mapPermission(r as Row));
  }

  async getFeaturePermission(featureKey: string): Promise<FeaturePermission | null> {
    const { data } = await this.admin()
      .from('feature_permissions')
      .select('*')
      .eq('feature_key', featureKey)
      .maybeSingle();
    return data ? this.mapPermission(data as Row) : null;
  }

  async updateFeaturePermission(
    featureKey: string,
    patch: Partial<Pick<FeaturePermission, 'webEnabled' | 'appEnabled' | 'requiresAuth'>>
  ): Promise<FeaturePermission | null> {
    const update: Row = {};
    if (patch.webEnabled !== undefined) update.web_enabled = patch.webEnabled;
    if (patch.appEnabled !== undefined) update.app_enabled = patch.appEnabled;
    if (patch.requiresAuth !== undefined) update.requires_auth = patch.requiresAuth;
    const { data, error } = await this.admin()
      .from('feature_permissions')
      .update(update)
      .eq('feature_key', featureKey)
      .select('*')
      .maybeSingle();
    if (error || !data) return null;
    return this.mapPermission(data as Row);
  }

  // --- App Versions ---
  async listAppVersions(): Promise<AppVersion[]> {
    const { data } = await this.admin().from('app_versions').select('*').order('version_code', { ascending: false });
    return (data || []).map((r) => ({
      id: String(r.id),
      versionName: String(r.version_name),
      versionCode: Number(r.version_code),
      apkUrl: String(r.apk_url),
      fileSize: String(r.file_size || '24.8 MB'),
      sha256: String(r.sha256 || ''),
      releaseNotes: String(r.release_notes || ''),
      minSupportedCode: Number(r.min_supported_code ?? 1),
      isMandatory: Boolean(r.is_mandatory),
      isActive: Boolean(r.is_active ?? true),
      createdAt: String(r.created_at),
    }));
  }

  async getLatestActiveAppVersion(): Promise<AppVersion | null> {
    const versions = await this.listAppVersions();
    return versions.find((v) => v.isActive) || versions[0] || null;
  }

  async createAppVersion(input: Omit<AppVersion, 'id' | 'createdAt'>): Promise<AppVersion> {
    const { data, error } = await this.admin()
      .from('app_versions')
      .insert({
        version_name: input.versionName,
        version_code: input.versionCode,
        apk_url: input.apkUrl,
        file_size: input.fileSize,
        sha256: input.sha256,
        release_notes: input.releaseNotes,
        min_supported_code: input.minSupportedCode,
        is_mandatory: input.isMandatory,
        is_active: input.isActive,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to publish app version');
    return {
      ...input,
      id: String(data.id),
      createdAt: String(data.created_at),
    };
  }

  // --- Portfolio / Tutorials / Blog ---
  async listPortfolio(includeUnpublished = false): Promise<PortfolioItem[]> {
    let q = this.admin().from('portfolio_items').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    return (data || []).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      slug: String(r.slug),
      category: String(r.category),
      clientName: String(r.client_name || ''),
      duration: String(r.duration || '0:30'),
      description: String(r.description),
      thumbnailUrl: String(r.thumbnail_url),
      mediaUrl: (r.media_url as string | null) ?? null,
      metrics: String(r.metrics || ''),
      isFeatured: Boolean(r.is_featured),
      isPublished: Boolean(r.is_published ?? true),
    }));
  }

  async upsertPortfolioItem(input: Partial<PortfolioItem> & { title: string; category: string; description: string }): Promise<PortfolioItem> {
    const payload: Row = {
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      category: input.category,
      client_name: input.clientName || 'Featured Brand',
      duration: input.duration || '0:30',
      description: input.description,
      thumbnail_url: input.thumbnailUrl || '/images/portfolio-1.svg',
      media_url: input.mediaUrl || null,
      metrics: input.metrics || 'High Conversion Commercial',
      is_featured: input.isFeatured ?? true,
      is_published: input.isPublished ?? true,
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('portfolio_items').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save portfolio item');
    return {
      id: String(data.id),
      title: String(data.title),
      slug: String(data.slug),
      category: String(data.category),
      clientName: String(data.client_name),
      duration: String(data.duration),
      description: String(data.description),
      thumbnailUrl: String(data.thumbnail_url),
      mediaUrl: (data.media_url as string | null) ?? null,
      metrics: String(data.metrics),
      isFeatured: Boolean(data.is_featured),
      isPublished: Boolean(data.is_published),
    };
  }

  async deletePortfolioItem(id: string): Promise<boolean> {
    const { error } = await this.admin().from('portfolio_items').delete().eq('id', id);
    return !error;
  }

  async listTutorials(includeUnpublished = false): Promise<TutorialItem[]> {
    let q = this.admin().from('tutorials').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    return (data || []).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      slug: String(r.slug),
      category: String(r.category),
      difficulty: (r.difficulty as TutorialItem['difficulty']) || 'Beginner',
      duration: String(r.duration || '8 min'),
      summary: String(r.summary),
      content: String(r.content),
      coverImage: String(r.cover_image),
      videoUrl: (r.video_url as string | null) ?? null,
      isAppOnly: Boolean(r.is_app_only),
      isPublished: Boolean(r.is_published ?? true),
    }));
  }

  async upsertTutorial(input: Partial<TutorialItem> & { title: string; category: string; summary: string; content: string }): Promise<TutorialItem> {
    const payload: Row = {
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      category: input.category,
      difficulty: input.difficulty || 'Beginner',
      duration: input.duration || '8 min',
      summary: input.summary,
      content: input.content,
      cover_image: input.coverImage || '/images/tutorial-1.svg',
      video_url: input.videoUrl || null,
      is_app_only: Boolean(input.isAppOnly),
      is_published: input.isPublished ?? true,
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('tutorials').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save tutorial');
    return {
      id: String(data.id),
      title: String(data.title),
      slug: String(data.slug),
      category: String(data.category),
      difficulty: data.difficulty as TutorialItem['difficulty'],
      duration: String(data.duration),
      summary: String(data.summary),
      content: String(data.content),
      coverImage: String(data.cover_image),
      videoUrl: (data.video_url as string | null) ?? null,
      isAppOnly: Boolean(data.is_app_only),
      isPublished: Boolean(data.is_published),
    };
  }

  async listBlogPosts(includeUnpublished = false): Promise<BlogPost[]> {
    let q = this.admin().from('blog_posts').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    return (data || []).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      slug: String(r.slug),
      category: String(r.category),
      excerpt: String(r.excerpt),
      content: String(r.content),
      coverImage: String(r.cover_image),
      authorName: String(r.author_name || 'AI Video Mastery Editorial'),
      readTime: String(r.read_time || '5 min read'),
      isPublished: Boolean(r.is_published ?? true),
      createdAt: String(r.created_at),
    }));
  }

  async upsertBlogPost(input: Partial<BlogPost> & { title: string; category: string; excerpt: string; content: string }): Promise<BlogPost> {
    const payload: Row = {
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      category: input.category,
      excerpt: input.excerpt,
      content: input.content,
      cover_image: input.coverImage || '/images/blog-1.svg',
      author_name: input.authorName || 'AI Video Mastery Editorial',
      read_time: input.readTime || '5 min read',
      is_published: input.isPublished ?? true,
    };
    if (input.id) payload.id = input.id;
    const { data, error } = await this.admin().from('blog_posts').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save blog post');
    return {
      id: String(data.id),
      title: String(data.title),
      slug: String(data.slug),
      category: String(data.category),
      excerpt: String(data.excerpt),
      content: String(data.content),
      coverImage: String(data.cover_image),
      authorName: String(data.author_name),
      readTime: String(data.read_time),
      isPublished: Boolean(data.is_published),
      createdAt: String(data.created_at),
    };
  }

  // --- Uploaded Files & AI Generations ---
  async listUploadedFiles(): Promise<UploadedFileRecord[]> {
    const { data } = await this.admin().from('uploaded_files').select('*').order('created_at', { ascending: false });
    return (data || []).map((r) => ({
      id: String(r.id),
      userId: (r.user_id as string | null) ?? null,
      fileName: String(r.file_name),
      mimeType: String(r.mime_type),
      sizeBytes: Number(r.size_bytes ?? 0),
      bucket: String(r.bucket),
      storagePath: String(r.storage_path),
      publicUrl: String(r.public_url),
      purpose: String(r.purpose || 'reference'),
      createdAt: String(r.created_at),
    }));
  }

  async getUploadedFileByStoragePath(fileNameOrPath: string): Promise<UploadedFileRecord | null> {
    const { data } = await this.admin()
      .from('uploaded_files')
      .select('*')
      .or(`storage_path.eq.${fileNameOrPath},storage_path.like.%/${fileNameOrPath}`)
      .limit(1)
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      userId: (data.user_id as string | null) ?? null,
      fileName: String(data.file_name),
      mimeType: String(data.mime_type),
      sizeBytes: Number(data.size_bytes ?? 0),
      bucket: String(data.bucket),
      storagePath: String(data.storage_path),
      publicUrl: String(data.public_url),
      purpose: String(data.purpose || 'reference'),
      createdAt: String(data.created_at),
    };
  }

  async saveUploadedFileRecord(rec: Omit<UploadedFileRecord, 'id' | 'createdAt'>): Promise<UploadedFileRecord> {
    const { data, error } = await this.admin()
      .from('uploaded_files')
      .insert({
        user_id: rec.userId || null,
        file_name: rec.fileName,
        mime_type: rec.mimeType,
        size_bytes: rec.sizeBytes,
        bucket: rec.bucket,
        storage_path: rec.storagePath,
        public_url: rec.publicUrl,
        purpose: rec.purpose,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save uploaded file metadata');
    return {
      ...rec,
      id: String(data.id),
      createdAt: String(data.created_at),
    };
  }

  async saveAiGeneration(input: {
    userId?: string | null;
    toolKey: string;
    provider: string;
    model: string;
    inputPayload: Record<string, string>;
    outputText: string;
    platform: PlatformType;
  }): Promise<void> {
    const sb = this.admin();
    await sb.from('ai_generations').insert({
      user_id: input.userId || null,
      tool_key: input.toolKey,
      provider: input.provider,
      model: input.model,
      input_payload: input.inputPayload,
      output_text: input.outputText,
      platform: input.platform,
    });
    if (input.userId) {
      await sb.from('projects').insert({
        user_id: input.userId,
        title: `AI Tool: ${input.toolKey}`,
        project_type: 'ai_generation',
        status: 'Completed',
        progress_percent: 100,
        summary: `Generated with ${input.model} via ${input.platform}`,
        deliverable_urls: [],
        ai_output: input.outputText,
      });
    }
  }

  async listAiGenerations(userId?: string): Promise<AiGenerationRecord[]> {
    let q = this.admin().from('ai_generations').select('*').order('created_at', { ascending: false });
    if (userId) q = q.eq('user_id', userId);
    const { data } = await q;
    return (data || []).map((r) => ({
      id: String(r.id),
      userId: (r.user_id as string | null) ?? null,
      toolKey: String(r.tool_key),
      provider: String(r.provider),
      model: String(r.model),
      inputPayload: (r.input_payload as Record<string, string>) || {},
      outputText: String(r.output_text),
      platform: (r.platform as PlatformType) || 'android-app',
      createdAt: String(r.created_at),
    }));
  }

  // --- Settings, CMS, Monetization, AI Provider ---
  private async getSetting(key: string): Promise<Row | null> {
    const { data } = await this.admin().from('app_settings').select('value').eq('key', key).maybeSingle();
    return (data?.value as Row) || null;
  }

  private async setSetting(key: string, value: Row, isPublic: boolean): Promise<void> {
    await this.admin().from('app_settings').upsert({ key, value, is_public: isPublic });
  }

  async getCmsContent() {
    const [web, app] = await Promise.all([
      this.getSetting('website_content'),
      this.getSetting('app_content'),
    ]);
    return {
      heroTitle: String(web?.hero_title || 'Create Better. Create Smarter.'),
      heroSubtitle: String(
        web?.hero_subtitle ||
          'All-in-One AI Video Creation, Master Prompts, Business Video Ads & Creative Studio.'
      ),
      announcementBanner: String(
        web?.announcement_banner ||
          'Free Launch Edition: All core Android App features are 100% free — no subscription required.'
      ),
      appWelcomeBadge: String(app?.welcome_badge || 'Creator Studio • Free Launch'),
      appFeaturedBanner: String(app?.featured_banner || '11 AI Creator Tools & Master Prompts'),
    };
  }

  async updateCmsContent(patch: Partial<{
    heroTitle: string;
    heroSubtitle: string;
    announcementBanner: string;
    appWelcomeBadge: string;
    appFeaturedBanner: string;
  }>) {
    const current = await this.getCmsContent();
    const next = { ...current, ...patch };
    await Promise.all([
      this.setSetting(
        'website_content',
        {
          hero_title: next.heroTitle,
          hero_subtitle: next.heroSubtitle,
          announcement_banner: next.announcementBanner,
        },
        true
      ),
      this.setSetting(
        'app_content',
        {
          welcome_badge: next.appWelcomeBadge,
          featured_banner: next.appFeaturedBanner,
        },
        true
      ),
    ]);
    return next;
  }

  async getMonetizationConfig(): Promise<{ config: MonetizationConfig; plans: SubscriptionPlan[] }> {
    const [val, { data: planRows }] = await Promise.all([
      this.getSetting('monetization_config'),
      this.admin().from('subscription_plans').select('*'),
    ]);
    const config: MonetizationConfig = {
      subscriptionsEnabled: Boolean(val?.subscriptions_enabled ?? false),
      oneTimePaymentsEnabled: Boolean(val?.one_time_payments_enabled ?? false),
      launchFreeAccess: Boolean(val?.launch_free_access ?? true),
      currency: String(val?.currency || 'USD'),
    };
    const plans: SubscriptionPlan[] = (planRows || []).map((r) => ({
      id: String(r.id),
      code: String(r.code),
      name: String(r.name),
      billingInterval: r.billing_interval as SubscriptionPlan['billingInterval'],
      priceCents: Number(r.price_cents ?? 0),
      currency: String(r.currency || 'USD'),
      features: Array.isArray(r.features) ? (r.features as string[]) : [],
      isActive: Boolean(r.is_active),
    }));
    return { config, plans };
  }

  async updateMonetizationConfig(patch: Partial<MonetizationConfig>, plans?: SubscriptionPlan[]) {
    const current = await this.getMonetizationConfig();
    const next: MonetizationConfig = { ...current.config, ...patch };
    await this.setSetting(
      'monetization_config',
      {
        subscriptions_enabled: next.subscriptionsEnabled,
        one_time_payments_enabled: next.oneTimePaymentsEnabled,
        launch_free_access: next.launchFreeAccess,
        currency: next.currency,
      },
      true
    );
    return { config: next, plans: plans || current.plans };
  }

  async getAiProviderStatus(): Promise<AiProviderConfig> {
    if (process.env.GEMINI_API_KEY) {
      return {
        provider: 'gemini',
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
        apiKeyConfigured: true,
        apiKeyLast4: process.env.GEMINI_API_KEY.slice(-4),
      };
    }
    if (process.env.OPENAI_API_KEY) {
      return {
        provider: 'openai',
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
        apiKeyConfigured: true,
        apiKeyLast4: process.env.OPENAI_API_KEY.slice(-4),
      };
    }
    const val = await this.getSetting('ai_provider_config');
    const storedKey = (val?.api_key as string | undefined) || undefined;
    return {
      provider: (val?.provider as AiProviderConfig['provider']) || 'unconfigured',
      model: String(val?.model || 'gemini-2.5-flash'),
      openaiBaseUrl: String(val?.openai_base_url || 'https://api.openai.com/v1'),
      apiKeyConfigured: Boolean(storedKey),
      apiKeyLast4: storedKey ? storedKey.slice(-4) : undefined,
    };
  }

  async getAiRuntimeCredentials(): Promise<{
    provider: 'unconfigured' | 'gemini' | 'openai';
    model: string;
    openaiBaseUrl: string;
    apiKey?: string;
  }> {
    if (process.env.GEMINI_API_KEY) {
      return {
        provider: 'gemini',
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        openaiBaseUrl: 'https://api.openai.com/v1',
        apiKey: process.env.GEMINI_API_KEY,
      };
    }
    if (process.env.OPENAI_API_KEY) {
      return {
        provider: 'openai',
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
        apiKey: process.env.OPENAI_API_KEY,
      };
    }
    const val = await this.getSetting('ai_provider_config');
    return {
      provider: (val?.provider as 'unconfigured' | 'gemini' | 'openai') || 'unconfigured',
      model: String(val?.model || 'gemini-2.5-flash'),
      openaiBaseUrl: String(val?.openai_base_url || 'https://api.openai.com/v1'),
      apiKey: (val?.api_key as string | undefined) || undefined,
    };
  }

  async updateAiProviderConfig(input: {
    provider: 'unconfigured' | 'gemini' | 'openai';
    model: string;
    openaiBaseUrl?: string;
    apiKey?: string;
  }): Promise<AiProviderConfig> {
    const existing = await this.getSetting('ai_provider_config');
    const nextKey = input.apiKey !== undefined ? input.apiKey.trim() : (existing?.api_key as string | undefined);
    await this.setSetting(
      'ai_provider_config',
      {
        provider: input.provider,
        model: input.model.trim() || 'gemini-2.5-flash',
        openai_base_url: input.openaiBaseUrl?.trim() || 'https://api.openai.com/v1',
        api_key_configured: Boolean(nextKey),
        ...(nextKey ? { api_key: nextKey } : {}),
      },
      false
    );
    return {
      provider: input.provider,
      model: input.model.trim() || 'gemini-2.5-flash',
      openaiBaseUrl: input.openaiBaseUrl?.trim() || 'https://api.openai.com/v1',
      apiKeyConfigured: Boolean(nextKey),
      apiKeyLast4: nextKey ? nextKey.slice(-4) : undefined,
    };
  }
}
