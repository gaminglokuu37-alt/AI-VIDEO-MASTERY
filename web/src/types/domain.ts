export type PlatformType = 'web' | 'android-app';
export type UserRole = 'customer' | 'admin' | 'super_admin';
export type ThemePreference = 'dark' | 'light';

export type OrderStatus =
  | 'Pending'
  | 'Reviewing'
  | 'Quotation Sent'
  | 'Confirmed'
  | 'In Production'
  | 'Revision'
  | 'Completed'
  | 'Delivered';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Reviewing',
  'Quotation Sent',
  'Confirmed',
  'In Production',
  'Revision',
  'Completed',
  'Delivered',
];

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
  companyName?: string | null;
  role: UserRole;
  themePreference: ThemePreference;
  preferredPlatform: PlatformType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: 'prompt' | 'service' | 'product' | 'tutorial' | 'blog';
  description: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
}

export interface PromptItem {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  coverImage: string;
  description: string;
  promptPreview: string;
  fullPrompt: string;
  instructions: string;
  exampleOutput: string;
  tags: string[];
  aiModel: string;
  isFeatured: boolean;
  isPublished: boolean;
  isAppOnly: boolean;
  copyCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DigitalProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  coverImage: string;
  priceCents: number;
  currency: string;
  isFree: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  platformScope: 'both' | 'app_only' | 'web_only';
  tags: string[];
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  serviceGroup: 'video_ad' | 'creative';
  tagline: string;
  description: string;
  deliverables: string[];
  turnaroundDays: number;
  startingPriceCents: number;
  isFreeQuote: boolean;
  coverImage: string;
  icon: string;
  features: string[];
  isFeatured: boolean;
  isPublished: boolean;
  isAppOnly: boolean;
  sortOrder: number;
}

export interface ServiceOrder {
  id: string;
  orderNumber: string;
  userId: string;
  serviceId?: string | null;
  serviceTitle?: string;
  customerName: string;
  businessName: string;
  contactEmail: string;
  contactPhone: string;
  productDescription: string;
  videoType: string;
  preferredDuration: string;
  preferredLanguage: string;
  videoStyle: string;
  additionalInstructions: string;
  referenceFiles: string[];
  logoUrl?: string | null;
  status: OrderStatus;
  sourcePlatform: PlatformType;
  quotedAmountCents?: number | null;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProject {
  id: string;
  userId: string;
  orderId?: string | null;
  title: string;
  projectType: string;
  status: string;
  progressPercent: number;
  summary: string;
  deliverableUrls: { name: string; url: string; size: string }[];
  aiOutput?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DownloadRecord {
  id: string;
  userId: string;
  productId?: string | null;
  promptId?: string | null;
  projectId?: string | null;
  fileName: string;
  fileUrl: string;
  fileSize: string;
  platform: PlatformType;
  createdAt: string;
}

export interface FavoriteRecord {
  id: string;
  userId: string;
  itemType: 'prompt' | 'product' | 'service';
  itemId: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'order' | 'system' | 'update';
  isRead: boolean;
  actionUrl?: string | null;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId?: string | null;
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  adminReply: string;
  sourcePlatform: PlatformType;
  createdAt: string;
  updatedAt: string;
}

export interface AppVersion {
  id: string;
  versionName: string;
  versionCode: number;
  apkUrl: string;
  fileSize: string;
  sha256: string;
  releaseNotes: string;
  minSupportedCode: number;
  isMandatory: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface FeaturePermission {
  id: string;
  featureKey: string;
  featureName: string;
  description: string;
  category: string;
  webEnabled: boolean;
  appEnabled: boolean;
  requiresAuth: boolean;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  clientName: string;
  duration: string;
  description: string;
  thumbnailUrl: string;
  mediaUrl?: string | null;
  metrics: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface TutorialItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  summary: string;
  content: string;
  coverImage: string;
  videoUrl?: string | null;
  isAppOnly: boolean;
  isPublished: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTime: string;
  isPublished: boolean;
  createdAt: string;
}

export interface UploadedFileRecord {
  id: string;
  userId?: string | null;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  bucket: string;
  storagePath: string;
  publicUrl: string;
  purpose: string;
  createdAt: string;
}

export interface MonetizationConfig {
  subscriptionsEnabled: boolean;
  oneTimePaymentsEnabled: boolean;
  launchFreeAccess: boolean;
  currency: string;
}

export interface AiProviderConfig {
  provider: 'unconfigured' | 'gemini' | 'openai';
  model: string;
  openaiBaseUrl: string;
  apiKeyConfigured: boolean;
  apiKeyLast4?: string;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  billingInterval: 'monthly' | 'yearly' | 'one_time';
  priceCents: number;
  currency: string;
  features: string[];
  isActive: boolean;
}
