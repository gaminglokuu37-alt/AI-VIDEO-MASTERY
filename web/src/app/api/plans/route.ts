import { NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';

export async function GET() {
  const repo = getRepository();
  const { config, plans } = await repo.getMonetizationConfig();

  return NextResponse.json({
    monetization: config,
    plans: config.subscriptionsEnabled || config.oneTimePaymentsEnabled ? plans : [],
  });
}
