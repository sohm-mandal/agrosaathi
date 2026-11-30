import { api } from '../../../lib/api';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const response = await api(`/api/v1/admin/guides/${id}/source`);
  if (!response.ok) return new Response('The source PDF is not available', { status: response.status });
  return new Response(await response.arrayBuffer(), {
    headers: { 'Content-Type': 'application/pdf' },
  });
}
