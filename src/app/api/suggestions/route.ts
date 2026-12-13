import { NextRequest } from 'next/server';
import { apiRoute } from '@/lib/api';
import { ApiError } from '@/lib/repository';
import type { TopicSuggestion } from '@/lib/types';
export const runtime = 'nodejs';
interface WikiPage { title: string; description?: string; excerpt?: string; key: string; }
export async function GET(request: NextRequest) {
  return apiRoute(request, async () => {
    const query = request.nextUrl.searchParams.get('q')?.trim() || '';
    if (query.length < 2 || query.length > 120) throw new ApiError(400, 'Search with between 2 and 120 characters.');
    try {
      const url = new URL('https://en.wikipedia.org/w/rest.php/v1/search/page');
      url.searchParams.set('q', query); url.searchParams.set('limit', '6');
      const result = await fetch(url, { headers: { 'User-Agent': 'RabbitHole/0.1 (educational topic explorer)' }, signal: AbortSignal.timeout(8000), next: { revalidate: 3600 } });
      if (!result.ok) throw new Error(`Wikipedia returned ${result.status}`);
      const payload = await result.json() as { pages?: WikiPage[] };
      const suggestions: TopicSuggestion[] = (payload.pages || []).map((page) => ({
        title: page.title,
        description: page.description || (page.excerpt || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').slice(0, 600),
        sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.key).replace(/%2F/g, '/')}`,
      }));
      return { suggestions };
    } catch { throw new ApiError(503, 'Wikipedia suggestions are unavailable right now. You can still add a topic manually.'); }
  });
}
