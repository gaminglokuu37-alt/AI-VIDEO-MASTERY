import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRepository } from '@/lib/db/repository';
import { ServiceDetailClient } from '@/components/services/ServiceDetailClient';

export async function generateStaticParams() {
  const repo = getRepository();
  const services = await repo.listServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = getRepository();
  const service = await repo.getServiceBySlug(slug);
  return {
    title: service ? service.title : 'Service Details',
    description: service?.tagline || 'Custom creative production service by AI Video Mastery.',
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = getRepository();
  const service = await repo.getServiceBySlug(slug);
  if (!service) notFound();

  return <ServiceDetailClient service={service} />;
}
