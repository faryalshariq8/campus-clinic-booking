import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '@/lib/api';
import { getCorrelationId, getRequestLogger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const correlationId = getCorrelationId(request.headers);
  const log = getRequestLogger(correlationId);

  log.info({ path: '/api/health', method: 'GET' }, 'Health check request received');

  const baseUrl = getApiBaseUrl();
  let apiStatus: 'up' | 'down' = 'down';

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${baseUrl}/api/v1/health`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      apiStatus = 'up';
    }
  } catch (err) {
    log.warn({ err: (err as Error).message, baseUrl }, 'Backend API health probe failed');
    apiStatus = 'down';
  }

  const healthy = apiStatus === 'up';
  const payload = {
    status: healthy ? 'ok' : 'degraded',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    dependencies: {
      api: apiStatus,
    },
  };

  log.info({ status: healthy ? 200 : 503, apiStatus }, 'Health check completed');

  return NextResponse.json(payload, {
    status: healthy ? 200 : 503,
    headers: { 'x-correlation-id': correlationId },
  });
}
