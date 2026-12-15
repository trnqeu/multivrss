import { revalidateTag } from 'next/cache'
import { frontpageTag } from '@/app/actions/shared'
import { DAILY_PICKS_TAG } from '@/lib/revalidate'

export async function POST(request: Request) {
  const secret = request.headers.get('x-internal-secret')
  if (!secret || secret !== process.env.INTERNAL_SECRET) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { userId?: unknown; scope?: unknown }
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // Shared, non-user cache: only this one fixed scope is accepted.
  if (body?.scope === 'daily-picks') {
    revalidateTag(DAILY_PICKS_TAG, 'max')
    return Response.json({ ok: true })
  }

  const { userId } = body
  if (!userId || typeof userId !== 'string') {
    return Response.json({ error: 'Invalid payload' }, { status: 400 })
  }

  revalidateTag(`feed:${userId}`, 'max')
  revalidateTag(`sidebar:${userId}`, 'max')
  revalidateTag(frontpageTag(userId), 'max')

  return Response.json({ ok: true })
}
