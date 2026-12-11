import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

const htmlCache = new Map<string, string>();
const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');
const SAFE_SEGMENT = /^[a-z0-9-]+$/i;

function readHtmlFile(segments: string[]): string | null {
  for (const seg of segments) {
    if (!SAFE_SEGMENT.test(seg)) return null;
  }
  const relKey = segments.join('/') || '__root__';
  const cached = htmlCache.get(relKey);
  if (cached !== undefined) return cached;

  const target = path.resolve(PUBLIC_ROOT, ...segments, 'index.html');
  if (!target.startsWith(PUBLIC_ROOT + path.sep) && target !== path.join(PUBLIC_ROOT, 'index.html')) {
    return null;
  }
  if (!fs.existsSync(target)) return null;

  const html = fs.readFileSync(target, 'utf8');
  htmlCache.set(relKey, html);
  return html;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug?: string[] }> }
) {
  const { slug = [] } = await context.params;
  const html = readHtmlFile(slug);
  if (html !== null) {
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  }

  const notFoundPath = path.join(PUBLIC_ROOT, '404.html');
  const notFoundHtml = fs.existsSync(notFoundPath)
    ? fs.readFileSync(notFoundPath, 'utf8')
    : '<!doctype html><html><body><h1>404 Not Found</h1></body></html>';

  return new NextResponse(notFoundHtml, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
