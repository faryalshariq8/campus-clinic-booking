import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getApiBaseUrl } from '@/lib/api';
import { getCorrelationId, getRequestLogger } from '@/lib/logger';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const correlationId = getCorrelationId(request.headers);
  const log = getRequestLogger(correlationId);
  const { id } = await context.params;

  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  // Server-side role verification (in addition to middleware)
  if (session.user?.role !== 'staff') {
    log.warn({ role: session.user?.role }, 'Forbidden: non-staff user attempted status update');
    return NextResponse.json({ message: 'Forbidden: staff role required' }, { status: 403 });
  }

  const body = await request.json();
  log.info({ bookingId: id, nextStatus: body?.status }, 'Updating appointment status');

  const res = await fetch(`${getApiBaseUrl()}/api/v1/bookings/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.accessToken}`,
      'x-correlation-id': correlationId,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({ message: 'Unexpected API response' }));
  return NextResponse.json(data, {
    status: res.status,
    headers: { 'x-correlation-id': correlationId },
  });
}
