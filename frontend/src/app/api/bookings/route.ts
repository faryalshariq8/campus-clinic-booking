import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getApiBaseUrl } from '@/lib/api';
import { getCorrelationId, getRequestLogger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const correlationId = getCorrelationId(request.headers);
  const log = getRequestLogger(correlationId);

  log.info({ path: '/api/bookings', method: 'POST' }, 'Create booking request received');

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    log.warn('Unauthorized booking attempt');
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const res = await fetch(`${getApiBaseUrl()}/api/v1/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`,
      'x-correlation-id': correlationId,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({ message: 'Unexpected API response' }));
  log.info({ status: res.status }, 'Create booking backend response');

  return NextResponse.json(data, {
    status: res.status,
    headers: { 'x-correlation-id': correlationId },
  });
}
