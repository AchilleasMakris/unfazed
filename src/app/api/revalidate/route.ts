import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
import { CMS_TAG } from '@/sanity/env';

/** Sanity calls this when something is published, so the site refreshes without waiting. */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ message: 'The webhook is not set up' }, { status: 503 });
  try {
    const { isValidSignature } = await parseBody(request, secret);
    if (!isValidSignature) return NextResponse.json({ message: 'Wrong signature' }, { status: 401 });
  } catch {
    return NextResponse.json({ message: 'The request could not be read' }, { status: 400 });
  }
  revalidateTag(CMS_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true });
}
