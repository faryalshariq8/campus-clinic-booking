import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getApiBaseUrl } from '@/lib/api';
import { getCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  const correlationId = getCorrelationId(request.headers);
  const log = getRequestLogger(correlationId);

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  // Server-side role verification (in addition to middleware)
  if (session.user?.role !== 'staff') {
    log.warn({ role: session.user?.role }, 'Forbidden: non-staff user requested staff bookings');
    return NextResponse.json({ message: 'Forbidden: staff role required' }, { status: 403 });
  }

  log.info({ path: '/api/staff/bookings', method: 'GET' }, 'Fetching all appointments for staff');

  const res = await fetch(`${getApiBaseUrl()}/api/v1/bookings`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      'x-correlation-id': correlationId,
    },
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({ message: 'Unexpected API response' }));
  return NextResponse.json(data, {
    status: res.status,
    headers: { 'x-correlation-id': correlationId },
  });
}
