import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;

  const repo = getRepository();
  const [
    users,
    prompts,
    products,
    categories,
    services,
    orders,
    tickets,
    files,
    portfolio,
    tutorials,
    blogPosts,
    permissions,
    appVersions,
    aiStatus,
    monetization,
    cmsContent,
  ] = await Promise.all([
    repo.listUsers(),
    repo.listPrompts({ includeUnpublished: true }),
    repo.listProducts(true),
    repo.listCategories(),
    repo.listServices(true),
    repo.listOrders(),
    repo.listSupportTickets(),
    repo.listUploadedFiles(),
    repo.listPortfolio(true),
    repo.listTutorials(true),
    repo.listBlogPosts(true),
    repo.listFeaturePermissions(),
    repo.listAppVersions(),
    repo.getAiProviderStatus(),
    repo.getMonetizationConfig(),
    repo.getCmsContent(),
  ]);

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      totalPrompts: prompts.length,
      totalProducts: products.length,
      totalServices: services.length,
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === 'Pending' || o.status === 'Reviewing').length,
      openTickets: tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
      uploadedFilesCount: files.length,
    },
    storageMode: repo.getStorageMode(),
    users,
    prompts,
    products,
    categories,
    services,
    orders,
    tickets,
    files,
    portfolio,
    tutorials,
    blogPosts,
    permissions,
    appVersions,
    aiStatus,
    monetization,
    cmsContent,
  });
}
