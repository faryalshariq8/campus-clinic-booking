export interface ClinicSlot {
  _id: string;
  name: string;
  doctorName: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  description: string;
  isAvailable: boolean;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResources {
  data: ClinicSlot[];
  meta: PaginationMeta;
}

export interface Appointment {
  _id: string;
  resource: ClinicSlot;
  student?: {
    _id: string;
    username: string;
    name: string;
    role: string;
  };
  reason: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export function getApiBaseUrl(): string {
  return (
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    'http://localhost:5000'
  );
}

export async function fetchResources(params?: {
  page?: number;
  limit?: number;
  q?: string;
}): Promise<PaginatedResources> {
  const baseUrl = getApiBaseUrl();
  const search = new URLSearchParams();
  if (params?.page) search.set('page', String(params.page));
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.q) search.set('q', params.q);

  const res = await fetch(`${baseUrl}/api/v1/resources?${search.toString()}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to load clinic slots');
  }
  return res.json();
}

export async function fetchResourceById(
  id: string,
  revalidateSeconds = 30
): Promise<ClinicSlot | null> {
  const baseUrl = getApiBaseUrl();
  const res = await fetch(`${baseUrl}/api/v1/resources/${id}`, {
    next: { revalidate: revalidateSeconds },
  });

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error('Failed to load clinic slot details');
  }
  const json = await res.json();
  return json.data;
}
