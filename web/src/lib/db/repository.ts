import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createInitialSeedDatabase, type LocalDatabaseSchema, type StoredUserRecord } from '@/lib/db/seed-data';
import { hashPassword, verifyPassword } from '@/lib/auth/crypto';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/supabase/config';
import { SupabaseRepository } from '@/lib/db/supabase-repo';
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

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'local-db.json');

function sanitizeUser(u: StoredUserRecord): UserProfile {
  // Strip passwordHash before returning to callers
  const { passwordHash: _omit, ...profile } = u;
  void _omit;
  return profile;
}

class LocalJsonRepository {
  private readDb(): LocalDatabaseSchema {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const seeded = createInitialSeedDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2), 'utf8');
      return seeded;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw) as LocalDatabaseSchema;
  }

  private writeDb(db: LocalDatabaseSchema): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, DB_FILE);
  }

  getStorageMode(): 'supabase' | 'local' {
    return isSupabaseConfigured() ? 'supabase' : 'local';
  }

  async getUserById(id: string): Promise<UserProfile | null> {
    const sb = getSupabaseAdminClient();
    if (sb) {
      const { data } = await sb.from('profiles').select('*').eq('id', id).maybeSingle();
      if (data) return this.mapSupabaseProfile(data);
    }
    const db = this.readDb();
    const found = db.users.find((u) => u.id === id);
    return found ? sanitizeUser(found) : null;
  }

  async getUserByEmail(email: string): Promise<UserProfile | null> {
    const normalized = email.trim().toLowerCase();
    const sb = getSupabaseAdminClient();
    if (sb) {
      const { data } = await sb.from('profiles').select('*').eq('email', normalized).maybeSingle();
      if (data) return this.mapSupabaseProfile(data);
    }
    const db = this.readDb();
    const found = db.users.find((u) => u.email.toLowerCase() === normalized);
    return found ? sanitizeUser(found) : null;
  }

  async authenticateUser(email: string, password: string): Promise<UserProfile | null> {
    const normalized = email.trim().toLowerCase();
    const db = this.readDb();
    const localUser = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (localUser && verifyPassword(password, localUser.passwordHash) && localUser.isActive) {
      return sanitizeUser(localUser);
    }
    return null;
  }

  async registerUser(input: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    companyName?: string;
    preferredPlatform?: PlatformType;
  }): Promise<UserProfile> {
    const normalized = input.email.trim().toLowerCase();
    const db = this.readDb();
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with this email already exists.');
    }
    const now = new Date().toISOString();
    const user: StoredUserRecord = {
      id: `usr-${crypto.randomUUID()}`,
      email: normalized,
      fullName: input.fullName.trim(),
      phone: input.phone?.trim() || null,
      companyName: input.companyName?.trim() || null,
      role: 'customer',
      themePreference: 'dark',
      preferredPlatform: input.preferredPlatform || 'web',
      isActive: true,
      createdAt: now,
      updatedAt: now,
      passwordHash: hashPassword(input.password),
    };
    db.users.push(user);
    db.notifications.unshift({
      id: `ntf-${crypto.randomUUID()}`,
      userId: user.id,
      title: 'Welcome to AI Video Mastery',
      message: 'Your creator account is ready. Download the Android App to unlock all 11 AI Tools & Master Prompts free.',
      type: 'info',
      isRead: false,
      actionUrl: '/download-app',
      createdAt: now,
    });
    this.writeDb(db);
    return sanitizeUser(user);
  }

  async updateUserProfile(
    userId: string,
    patch: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'companyName' | 'themePreference' | 'avatarUrl'>>
  ): Promise<UserProfile | null> {
    const db = this.readDb();
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    db.users[idx] = {
      ...db.users[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.writeDb(db);
    return sanitizeUser(db.users[idx]);
  }

  async listUsers(): Promise<UserProfile[]> {
    const db = this.readDb();
    return db.users.map(sanitizeUser);
  }

  async adminUpdateUser(
    userId: string,
    patch: Partial<Pick<UserProfile, 'role' | 'isActive' | 'fullName'>>
  ): Promise<UserProfile | null> {
    const db = this.readDb();
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx === -1) return null;
    db.users[idx] = {
      ...db.users[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.writeDb(db);
    return sanitizeUser(db.users[idx]);
  }

  // --- Categories ---
  async listCategories(type?: Category['type']): Promise<Category[]> {
    const db = this.readDb();
    return db.categories
      .filter((c) => (!type || c.type === type) && c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async upsertCategory(input: Omit<Category, 'id'> & { id?: string }): Promise<Category> {
    const db = this.readDb();
    if (input.id) {
      const idx = db.categories.findIndex((c) => c.id === input.id);
      if (idx >= 0) {
        db.categories[idx] = { ...db.categories[idx], ...input };
        this.writeDb(db);
        return db.categories[idx];
      }
    }
    const created: Category = { ...input, id: input.id || `cat-${crypto.randomUUID()}` };
    db.categories.push(created);
    this.writeDb(db);
    return created;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const db = this.readDb();
    const before = db.categories.length;
    db.categories = db.categories.filter((c) => c.id !== id);
    this.writeDb(db);
    return db.categories.length < before;
  }

  // --- Prompts ---
  async listPrompts(opts?: { category?: string; search?: string; includeUnpublished?: boolean }): Promise<PromptItem[]> {
    const db = this.readDb();
    const catMap = new Map(db.categories.map((c) => [c.id, c]));
    let items = db.prompts.map((p) => ({
      ...p,
      categoryName: catMap.get(p.categoryId)?.name || p.categoryName || 'General',
    }));
    if (!opts?.includeUnpublished) {
      items = items.filter((p) => p.isPublished);
    }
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
    const db = this.readDb();
    const found = db.prompts.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (!found) return null;
    const cat = db.categories.find((c) => c.id === found.categoryId);
    return { ...found, categoryName: cat?.name || found.categoryName };
  }

  async upsertPrompt(input: Partial<PromptItem> & { title: string; categoryId: string; description: string; promptPreview: string; fullPrompt: string }): Promise<PromptItem> {
    const db = this.readDb();
    const now = new Date().toISOString();
    const cat = db.categories.find((c) => c.id === input.categoryId);
    if (input.id) {
      const idx = db.prompts.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        db.prompts[idx] = {
          ...db.prompts[idx],
          ...input,
          categoryName: cat?.name || db.prompts[idx].categoryName,
          updatedAt: now,
        };
        this.writeDb(db);
        return db.prompts[idx];
      }
    }
    const slug =
      input.slug ||
      input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') + `-${Date.now().toString(36)}`;
    const created: PromptItem = {
      id: `prm-${crypto.randomUUID()}`,
      title: input.title,
      slug,
      categoryId: input.categoryId,
      categoryName: cat?.name || 'General',
      coverImage: input.coverImage || '/images/placeholder-prompt.svg',
      description: input.description,
      promptPreview: input.promptPreview,
      fullPrompt: input.fullPrompt,
      instructions: input.instructions || '',
      exampleOutput: input.exampleOutput || '',
      tags: input.tags || [],
      aiModel: input.aiModel || 'Google Flow / Veo',
      isFeatured: Boolean(input.isFeatured),
      isPublished: input.isPublished ?? true,
      isAppOnly: input.isAppOnly ?? true,
      copyCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    db.prompts.unshift(created);
    this.writeDb(db);
    return created;
  }

  async incrementPromptCopy(id: string): Promise<void> {
    const db = this.readDb();
    const idx = db.prompts.findIndex((p) => p.id === id);
    if (idx >= 0) {
      db.prompts[idx].copyCount += 1;
      this.writeDb(db);
    }
  }

  async deletePrompt(id: string): Promise<boolean> {
    const db = this.readDb();
    const before = db.prompts.length;
    db.prompts = db.prompts.filter((p) => p.id !== id);
    this.writeDb(db);
    return db.prompts.length < before;
  }

  // --- Digital Products ---
  async listProducts(includeUnpublished = false): Promise<DigitalProduct[]> {
    const db = this.readDb();
    return includeUnpublished ? db.products : db.products.filter((p) => p.isPublished);
  }

  async upsertProduct(input: Partial<DigitalProduct> & { title: string; description: string }): Promise<DigitalProduct> {
    const db = this.readDb();
    if (input.id) {
      const idx = db.products.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        db.products[idx] = { ...db.products[idx], ...input };
        this.writeDb(db);
        return db.products[idx];
      }
    }
    const created: DigitalProduct = {
      id: `prd-${crypto.randomUUID()}`,
      title: input.title,
      slug:
        input.slug ||
        input.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      description: input.description,
      shortDescription: input.shortDescription || input.description.slice(0, 110),
      categoryId: input.categoryId || 'cat-veo',
      coverImage: input.coverImage || '/images/placeholder-prompt.svg',
      priceCents: input.priceCents ?? 0,
      currency: input.currency || 'USD',
      isFree: input.isFree ?? true,
      isFeatured: Boolean(input.isFeatured),
      isPublished: input.isPublished ?? true,
      platformScope: input.platformScope || 'app_only',
      tags: input.tags || [],
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(created);
    this.writeDb(db);
    return created;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const db = this.readDb();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    this.writeDb(db);
    return db.products.length < before;
  }

  // --- Services ---
  async listServices(includeUnpublished = false): Promise<ServiceItem[]> {
    const db = this.readDb();
    return (includeUnpublished ? db.services : db.services.filter((s) => s.isPublished)).sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
  }

  async getServiceBySlug(slug: string): Promise<ServiceItem | null> {
    const db = this.readDb();
    return db.services.find((s) => s.slug === slug || s.id === slug) || null;
  }

  async upsertService(input: Partial<ServiceItem> & { title: string; slug: string; description: string }): Promise<ServiceItem> {
    const db = this.readDb();
    if (input.id) {
      const idx = db.services.findIndex((s) => s.id === input.id);
      if (idx >= 0) {
        db.services[idx] = { ...db.services[idx], ...input };
        this.writeDb(db);
        return db.services[idx];
      }
    }
    const created: ServiceItem = {
      id: `srv-${crypto.randomUUID()}`,
      title: input.title,
      slug: input.slug,
      serviceGroup: input.serviceGroup || 'creative',
      tagline: input.tagline || '',
      description: input.description,
      deliverables: input.deliverables || [],
      turnaroundDays: input.turnaroundDays ?? 3,
      startingPriceCents: input.startingPriceCents ?? 0,
      isFreeQuote: input.isFreeQuote ?? true,
      coverImage: input.coverImage || '/images/placeholder-service.svg',
      icon: input.icon || 'sparkles',
      features: input.features || [],
      isFeatured: Boolean(input.isFeatured),
      isPublished: input.isPublished ?? true,
      isAppOnly: input.isAppOnly ?? true,
      sortOrder: input.sortOrder ?? db.services.length + 1,
    };
    db.services.push(created);
    this.writeDb(db);
    return created;
  }

  async deleteService(id: string): Promise<boolean> {
    const db = this.readDb();
    const before = db.services.length;
    db.services = db.services.filter((s) => s.id !== id);
    this.writeDb(db);
    return db.services.length < before;
  }

  // --- Orders & Projects ---
  async listOrders(userId?: string): Promise<ServiceOrder[]> {
    const db = this.readDb();
    const list = userId ? db.orders.filter((o) => o.userId === userId) : db.orders;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createOrder(
    input: Omit<ServiceOrder, 'id' | 'orderNumber' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
  ): Promise<ServiceOrder> {
    const db = this.readDb();
    const now = new Date().toISOString();
    const orderNumber = `AVM-${1050 + db.orders.length}`;
    const service = input.serviceId ? db.services.find((s) => s.id === input.serviceId) : undefined;
    const order: ServiceOrder = {
      ...input,
      id: `ord-${crypto.randomUUID()}`,
      orderNumber,
      serviceTitle: input.serviceTitle || service?.title || input.videoType || 'Custom Creative Service',
      status: 'Pending',
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };
    db.orders.unshift(order);

    // Automatically spin up a linked Customer Project for tracking
    const project: CustomerProject = {
      id: `prj-${crypto.randomUUID()}`,
      userId: input.userId,
      orderId: order.id,
      title: `${input.businessName || input.customerName} — ${order.serviceTitle}`,
      projectType: service?.serviceGroup || 'video_ad',
      status: 'Pending',
      progressPercent: 10,
      summary: `Order ${orderNumber} received (${input.videoType || order.serviceTitle}). Awaiting studio review.`,
      deliverableUrls: [],
      createdAt: now,
      updatedAt: now,
    };
    db.projects.unshift(project);

    db.notifications.unshift({
      id: `ntf-${crypto.randomUUID()}`,
      userId: input.userId,
      title: `Order ${orderNumber} Confirmed`,
      message: `We received your ${order.serviceTitle} brief. Track live production stages inside My Projects.`,
      type: 'order',
      isRead: false,
      actionUrl: '/dashboard',
      createdAt: now,
    });

    this.writeDb(db);
    return order;
  }

  async updateOrderStatus(
    orderId: string,
    patch: { status?: OrderStatus; adminNotes?: string; quotedAmountCents?: number | null; deliverableUrl?: string; deliverableName?: string }
  ): Promise<ServiceOrder | null> {
    const db = this.readDb();
    const idx = db.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return null;
    const now = new Date().toISOString();
    db.orders[idx] = {
      ...db.orders[idx],
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
      ...(patch.quotedAmountCents !== undefined ? { quotedAmountCents: patch.quotedAmountCents } : {}),
      updatedAt: now,
    };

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

    const prjIdx = db.projects.findIndex((p) => p.orderId === orderId);
    if (prjIdx >= 0) {
      const nextStatus = patch.status || db.projects[prjIdx].status;
      const deliverables = [...db.projects[prjIdx].deliverableUrls];
      if (patch.deliverableUrl && patch.deliverableName) {
        deliverables.push({
          name: patch.deliverableName,
          url: patch.deliverableUrl,
          size: 'Master Export',
        });
      }
      db.projects[prjIdx] = {
        ...db.projects[prjIdx],
        status: nextStatus,
        progressPercent: patch.status ? progressByStatus[patch.status] : db.projects[prjIdx].progressPercent,
        summary: patch.adminNotes || db.projects[prjIdx].summary,
        deliverableUrls: deliverables,
        updatedAt: now,
      };
    }

    if (patch.status) {
      db.notifications.unshift({
        id: `ntf-${crypto.randomUUID()}`,
        userId: db.orders[idx].userId,
        title: `Order ${db.orders[idx].orderNumber} → ${patch.status}`,
        message: patch.adminNotes || `Your order status has been updated to ${patch.status}.`,
        type: 'order',
        isRead: false,
        actionUrl: '/dashboard',
        createdAt: now,
      });
    }

    this.writeDb(db);
    return db.orders[idx];
  }

  async listProjects(userId?: string): Promise<CustomerProject[]> {
    const db = this.readDb();
    const list = userId ? db.projects.filter((p) => p.userId === userId) : db.projects;
    return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async createProject(input: {
    userId: string;
    title: string;
    projectType?: string;
    summary?: string;
    aiOutput?: string | null;
    deliverableUrls?: { name: string; url: string; size: string }[];
  }): Promise<CustomerProject> {
    const db = this.readDb();
    const now = new Date().toISOString();
    const created: CustomerProject = {
      id: `prj-${crypto.randomUUID()}`,
      userId: input.userId,
      title: input.title,
      projectType: input.projectType || 'ai_generation',
      status: 'Completed',
      progressPercent: 100,
      summary: input.summary || 'Saved from AI Studio',
      deliverableUrls: input.deliverableUrls || [],
      aiOutput: input.aiOutput ?? null,
      createdAt: now,
      updatedAt: now,
    };
    db.projects.unshift(created);
    this.writeDb(db);
    return created;
  }

  // --- Favorites & Downloads & Notifications ---
  async listFavorites(userId: string): Promise<FavoriteRecord[]> {
    const db = this.readDb();
    return db.favorites.filter((f) => f.userId === userId);
  }

  async toggleFavorite(userId: string, itemType: FavoriteRecord['itemType'], itemId: string): Promise<{ favorited: boolean }> {
    const db = this.readDb();
    const existingIdx = db.favorites.findIndex(
      (f) => f.userId === userId && f.itemType === itemType && f.itemId === itemId
    );
    if (existingIdx >= 0) {
      db.favorites.splice(existingIdx, 1);
      this.writeDb(db);
      return { favorited: false };
    }
    db.favorites.unshift({
      id: `fav-${crypto.randomUUID()}`,
      userId,
      itemType,
      itemId,
      createdAt: new Date().toISOString(),
    });
    this.writeDb(db);
    return { favorited: true };
  }

  async listDownloads(userId: string): Promise<DownloadRecord[]> {
    const db = this.readDb();
    return db.downloads.filter((d) => d.userId === userId);
  }

  async recordDownload(input: Omit<DownloadRecord, 'id' | 'createdAt'>): Promise<DownloadRecord> {
    const db = this.readDb();
    const rec: DownloadRecord = {
      ...input,
      id: `dwn-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    db.downloads.unshift(rec);
    this.writeDb(db);
    return rec;
  }

  async listNotifications(userId: string): Promise<NotificationItem[]> {
    const db = this.readDb();
    return db.notifications.filter((n) => n.userId === userId);
  }

  async markNotificationsRead(userId: string): Promise<void> {
    const db = this.readDb();
    db.notifications = db.notifications.map((n) => (n.userId === userId ? { ...n, isRead: true } : n));
    this.writeDb(db);
  }

  // --- Support Tickets ---
  async listSupportTickets(userId?: string): Promise<SupportTicket[]> {
    const db = this.readDb();
    const list = userId ? db.supportTickets.filter((t) => t.userId === userId) : db.supportTickets;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createSupportTicket(
    input: Omit<SupportTicket, 'id' | 'ticketNumber' | 'status' | 'adminReply' | 'createdAt' | 'updatedAt'>
  ): Promise<SupportTicket> {
    const db = this.readDb();
    const now = new Date().toISOString();
    const ticket: SupportTicket = {
      ...input,
      id: `tkt-${crypto.randomUUID()}`,
      ticketNumber: `SUP-${300 + db.supportTickets.length}`,
      status: 'Open',
      adminReply: '',
      createdAt: now,
      updatedAt: now,
    };
    db.supportTickets.unshift(ticket);
    this.writeDb(db);
    return ticket;
  }

  async updateSupportTicket(id: string, patch: { status?: SupportTicket['status']; adminReply?: string }): Promise<SupportTicket | null> {
    const db = this.readDb();
    const idx = db.supportTickets.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    db.supportTickets[idx] = {
      ...db.supportTickets[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.writeDb(db);
    return db.supportTickets[idx];
  }

  // --- Feature Permissions (Server-Side Web vs App Gate) ---
  async listFeaturePermissions(): Promise<FeaturePermission[]> {
    const db = this.readDb();
    return db.featurePermissions;
  }

  async getFeaturePermission(featureKey: string): Promise<FeaturePermission | null> {
    const db = this.readDb();
    return db.featurePermissions.find((p) => p.featureKey === featureKey) || null;
  }

  async updateFeaturePermission(
    featureKey: string,
    patch: Partial<Pick<FeaturePermission, 'webEnabled' | 'appEnabled' | 'requiresAuth'>>
  ): Promise<FeaturePermission | null> {
    const db = this.readDb();
    const idx = db.featurePermissions.findIndex((p) => p.featureKey === featureKey);
    if (idx === -1) return null;
    db.featurePermissions[idx] = {
      ...db.featurePermissions[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.writeDb(db);
    return db.featurePermissions[idx];
  }

  // --- App Versions ---
  async listAppVersions(): Promise<AppVersion[]> {
    const db = this.readDb();
    return [...db.appVersions].sort((a, b) => b.versionCode - a.versionCode);
  }

  async getLatestActiveAppVersion(): Promise<AppVersion | null> {
    const versions = await this.listAppVersions();
    return versions.find((v) => v.isActive) || versions[0] || null;
  }

  async createAppVersion(input: Omit<AppVersion, 'id' | 'createdAt'>): Promise<AppVersion> {
    const db = this.readDb();
    const created: AppVersion = {
      ...input,
      id: `ver-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    db.appVersions.unshift(created);
    this.writeDb(db);
    return created;
  }

  // --- Portfolio / Tutorials / Blog / CMS ---
  async listPortfolio(includeUnpublished = false): Promise<PortfolioItem[]> {
    const db = this.readDb();
    return includeUnpublished ? db.portfolioItems : db.portfolioItems.filter((i) => i.isPublished);
  }

  async upsertPortfolioItem(input: Partial<PortfolioItem> & { title: string; category: string; description: string }): Promise<PortfolioItem> {
    const db = this.readDb();
    if (input.id) {
      const idx = db.portfolioItems.findIndex((p) => p.id === input.id);
      if (idx >= 0) {
        db.portfolioItems[idx] = { ...db.portfolioItems[idx], ...input };
        this.writeDb(db);
        return db.portfolioItems[idx];
      }
    }
    const item: PortfolioItem = {
      id: `ptf-${crypto.randomUUID()}`,
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      category: input.category,
      clientName: input.clientName || 'Featured Brand',
      duration: input.duration || '0:30',
      description: input.description,
      thumbnailUrl: input.thumbnailUrl || '/images/portfolio-1.svg',
      mediaUrl: input.mediaUrl || null,
      metrics: input.metrics || 'High Conversion Commercial',
      isFeatured: input.isFeatured ?? true,
      isPublished: input.isPublished ?? true,
    };
    db.portfolioItems.unshift(item);
    this.writeDb(db);
    return item;
  }

  async deletePortfolioItem(id: string): Promise<boolean> {
    const db = this.readDb();
    const before = db.portfolioItems.length;
    db.portfolioItems = db.portfolioItems.filter((p) => p.id !== id);
    this.writeDb(db);
    return db.portfolioItems.length < before;
  }

  async listTutorials(includeUnpublished = false): Promise<TutorialItem[]> {
    const db = this.readDb();
    return includeUnpublished ? db.tutorials : db.tutorials.filter((t) => t.isPublished);
  }

  async upsertTutorial(input: Partial<TutorialItem> & { title: string; category: string; summary: string; content: string }): Promise<TutorialItem> {
    const db = this.readDb();
    if (input.id) {
      const idx = db.tutorials.findIndex((t) => t.id === input.id);
      if (idx >= 0) {
        db.tutorials[idx] = { ...db.tutorials[idx], ...input };
        this.writeDb(db);
        return db.tutorials[idx];
      }
    }
    const created: TutorialItem = {
      id: `tut-${crypto.randomUUID()}`,
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      category: input.category,
      difficulty: input.difficulty || 'Beginner',
      duration: input.duration || '8 min',
      summary: input.summary,
      content: input.content,
      coverImage: input.coverImage || '/images/tutorial-1.svg',
      videoUrl: input.videoUrl || null,
      isAppOnly: Boolean(input.isAppOnly),
      isPublished: input.isPublished ?? true,
    };
    db.tutorials.unshift(created);
    this.writeDb(db);
    return created;
  }

  async listBlogPosts(includeUnpublished = false): Promise<BlogPost[]> {
    const db = this.readDb();
    return includeUnpublished ? db.blogPosts : db.blogPosts.filter((b) => b.isPublished);
  }

  async upsertBlogPost(input: Partial<BlogPost> & { title: string; category: string; excerpt: string; content: string }): Promise<BlogPost> {
    const db = this.readDb();
    if (input.id) {
      const idx = db.blogPosts.findIndex((b) => b.id === input.id);
      if (idx >= 0) {
        db.blogPosts[idx] = { ...db.blogPosts[idx], ...input };
        this.writeDb(db);
        return db.blogPosts[idx];
      }
    }
    const created: BlogPost = {
      id: `blg-${crypto.randomUUID()}`,
      title: input.title,
      slug: input.slug || `${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      category: input.category,
      excerpt: input.excerpt,
      content: input.content,
      coverImage: input.coverImage || '/images/blog-1.svg',
      authorName: input.authorName || 'AI Video Mastery Editorial',
      readTime: input.readTime || '5 min read',
      isPublished: input.isPublished ?? true,
      createdAt: new Date().toISOString(),
    };
    db.blogPosts.unshift(created);
    this.writeDb(db);
    return created;
  }

  // --- Uploaded Files & AI Generations ---
  async listUploadedFiles(): Promise<UploadedFileRecord[]> {
    const db = this.readDb();
    return db.uploadedFiles;
  }

  async getUploadedFileByStoragePath(fileNameOrPath: string): Promise<UploadedFileRecord | null> {
    const db = this.readDb();
    return (
      db.uploadedFiles.find(
        (f) => f.storagePath === fileNameOrPath || f.storagePath.endsWith(`/${fileNameOrPath}`)
      ) || null
    );
  }

  async saveUploadedFileRecord(rec: Omit<UploadedFileRecord, 'id' | 'createdAt'>): Promise<UploadedFileRecord> {
    const db = this.readDb();
    const created: UploadedFileRecord = {
      ...rec,
      id: `fil-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    db.uploadedFiles.unshift(created);
    this.writeDb(db);
    return created;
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
    const db = this.readDb();
    db.aiGenerations.unshift({
      id: `aig-${crypto.randomUUID()}`,
      ...input,
      createdAt: new Date().toISOString(),
    });
    if (input.userId) {
      db.projects.unshift({
        id: `prj-${crypto.randomUUID()}`,
        userId: input.userId,
        title: `AI Tool: ${input.toolKey}`,
        projectType: 'ai_generation',
        status: 'Completed',
        progressPercent: 100,
        summary: `Generated with ${input.model} via ${input.platform}`,
        deliverableUrls: [],
        aiOutput: input.outputText,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    this.writeDb(db);
  }

  async listAiGenerations(userId?: string) {
    const db = this.readDb();
    return userId ? db.aiGenerations.filter((g) => g.userId === userId) : db.aiGenerations;
  }

  // --- Settings & Future Monetization ---
  async getCmsContent() {
    const db = this.readDb();
    return db.cmsContent;
  }

  async updateCmsContent(patch: Partial<LocalDatabaseSchema['cmsContent']>) {
    const db = this.readDb();
    db.cmsContent = { ...db.cmsContent, ...patch };
    this.writeDb(db);
    return db.cmsContent;
  }

  async getMonetizationConfig(): Promise<{ config: MonetizationConfig; plans: SubscriptionPlan[] }> {
    const db = this.readDb();
    return { config: db.monetizationConfig, plans: db.subscriptionPlans };
  }

  async updateMonetizationConfig(patch: Partial<MonetizationConfig>, plans?: SubscriptionPlan[]) {
    const db = this.readDb();
    db.monetizationConfig = { ...db.monetizationConfig, ...patch };
    if (plans) db.subscriptionPlans = plans;
    this.writeDb(db);
    return { config: db.monetizationConfig, plans: db.subscriptionPlans };
  }

  async getAiProviderStatus(): Promise<AiProviderConfig> {
    const db = this.readDb();
    const envGemini = process.env.GEMINI_API_KEY;
    const envOpenAi = process.env.OPENAI_API_KEY;
    if (envGemini) {
      return {
        provider: 'gemini',
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        openaiBaseUrl: db.aiProviderConfig.openaiBaseUrl,
        apiKeyConfigured: true,
        apiKeyLast4: envGemini.slice(-4),
      };
    }
    if (envOpenAi) {
      return {
        provider: 'openai',
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
        apiKeyConfigured: true,
        apiKeyLast4: envOpenAi.slice(-4),
      };
    }
    const { apiKey, ...rest } = db.aiProviderConfig;
    return {
      ...rest,
      apiKeyConfigured: Boolean(apiKey),
      apiKeyLast4: apiKey ? apiKey.slice(-4) : undefined,
    };
  }

  async getAiRuntimeCredentials(): Promise<{
    provider: 'unconfigured' | 'gemini' | 'openai';
    model: string;
    openaiBaseUrl: string;
    apiKey?: string;
  }> {
    const db = this.readDb();
    if (process.env.GEMINI_API_KEY) {
      return {
        provider: 'gemini',
        model: process.env.GEMINI_MODEL || db.aiProviderConfig.model || 'gemini-2.5-flash',
        openaiBaseUrl: db.aiProviderConfig.openaiBaseUrl,
        apiKey: process.env.GEMINI_API_KEY,
      };
    }
    if (process.env.OPENAI_API_KEY) {
      return {
        provider: 'openai',
        model: process.env.OPENAI_MODEL || db.aiProviderConfig.model || 'gpt-4o-mini',
        openaiBaseUrl: process.env.OPENAI_BASE_URL || db.aiProviderConfig.openaiBaseUrl || 'https://api.openai.com/v1',
        apiKey: process.env.OPENAI_API_KEY,
      };
    }
    return {
      provider: db.aiProviderConfig.provider,
      model: db.aiProviderConfig.model,
      openaiBaseUrl: db.aiProviderConfig.openaiBaseUrl,
      apiKey: db.aiProviderConfig.apiKey,
    };
  }

  async updateAiProviderConfig(input: {
    provider: 'unconfigured' | 'gemini' | 'openai';
    model: string;
    openaiBaseUrl?: string;
    apiKey?: string;
  }): Promise<AiProviderConfig> {
    const db = this.readDb();
    const nextKey = input.apiKey !== undefined ? input.apiKey.trim() : db.aiProviderConfig.apiKey;
    db.aiProviderConfig = {
      provider: input.provider,
      model: input.model.trim() || 'gemini-2.5-flash',
      openaiBaseUrl: input.openaiBaseUrl?.trim() || 'https://api.openai.com/v1',
      apiKey: nextKey || undefined,
      apiKeyConfigured: Boolean(nextKey),
      apiKeyLast4: nextKey ? nextKey.slice(-4) : undefined,
    };
    this.writeDb(db);
    const { apiKey: _omit, ...safe } = db.aiProviderConfig;
    void _omit;
    return safe;
  }

  private mapSupabaseProfile(row: Record<string, unknown>): UserProfile {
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
}

const localRepoInstance = new LocalJsonRepository();
const supabaseRepoInstance = new SupabaseRepository();

export function getRepository(): LocalJsonRepository | SupabaseRepository {
  return isSupabaseConfigured() ? supabaseRepoInstance : localRepoInstance;
}
