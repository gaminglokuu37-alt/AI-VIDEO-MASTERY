import { NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';

export async function GET() {
  const repo = getRepository();
  const [
    categories,
    services,
    portfolio,
    tutorials,
    blogPosts,
    cmsContent,
    monetization,
    permissions,
    latestApp,
  ] = await Promise.all([
    repo.listCategories(),
    repo.listServices(),
    repo.listPortfolio(),
    repo.listTutorials(),
    repo.listBlogPosts(),
    repo.getCmsContent(),
    repo.getMonetizationConfig(),
    repo.listFeaturePermissions(),
    repo.getLatestActiveAppVersion(),
  ]);

  return NextResponse.json({
    categories,
    services,
    portfolio,
    tutorials,
    blogPosts,
    cmsContent,
    monetization,
    permissions,
    latestApp,
  });
}
