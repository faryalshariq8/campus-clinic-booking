import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getApiBaseUrl } from '@/lib/api';
import { getCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  const correlationId = getCorrelationId(request.headers);
  const log = getRequestLogger(correlationId);

  log.info({ path: '/api/bookings/mine', method: 'GET' }, 'Fetching student appointments');

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const res = await fetch(`${getApiBaseUrl()}/api/v1/bookings/mine`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      'x-correlation-id': correlationId,
    },
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({ message: 'Unexpected API response' }));
  log.info({ status: res.status }, 'Fetched student appointments');

  return NextResponse.json(data, {
    status: res.status,
    headers: { 'x-correlation-id': correlationId },
  });
}
