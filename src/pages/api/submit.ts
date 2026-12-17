/**
 * POST /api/submit — server route for the /join and /find-a-place forms.
 * Keeps GOOGLE_SHEET_WEBHOOK_URL and GOOGLE_SHEET_WEBHOOK_SECRET on the server.
 * Supports both JSON (from pa-form.ts) and standard HTML form POSTs (JS-off fallback).
 */
import type { APIRoute } from 'astro';
import { handleSubmission, type SubmitResponse } from '../../lib/forms/submit';

export const prerender = false;

function jsonResponse(body: SubmitResponse, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function clientIp(request: Request, fallback?: string): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  return fallback || 'unknown';
}

function returnUrlFor(form: unknown, lang: unknown, status: string): string {
  const prefix = lang === 'bn' ? '/bn' : '';
  const slug = form === 'place' ? 'find-a-place' : 'join';
  return `${prefix}/${slug}?submit=${encodeURIComponent(status)}#form`;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let fallbackIp = '';
  try {
    fallbackIp = clientAddress;
  } catch {
    fallbackIp = '';
  }
  const ip = clientIp(request, fallbackIp);

  const contentType = request.headers.get('content-type') || '';
  const isFormEncoded =
    contentType.includes('application/x-www-form-urlencoded') ||
    contentType.includes('multipart/form-data');

  let raw: Record<string, unknown>;
  try {
    if (isFormEncoded) {
      const fd = await request.formData();
      raw = Object.fromEntries(
        Array.from(fd.entries()).map(([k, v]) => [k, typeof v === 'string' ? v : '']),
      );
    } else {
      const parsed = await request.json();
      raw = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    }
  } catch {
    if (isFormEncoded) {
      return Response.redirect(new URL('/join?submit=invalid#form', request.url), 303);
    }
    return jsonResponse({ ok: false, status: 'invalid' }, 400);
  }

  const result = await handleSubmission(raw, { ip });

  if (isFormEncoded) {
    const target = returnUrlFor(raw.form, raw.lang, result.body.status);
    return Response.redirect(new URL(target, request.url), 303);
  }

  return jsonResponse(result.body, result.httpStatus);
};

export const GET: APIRoute = () => jsonResponse({ ok: false, status: 'invalid' }, 405);
export const ALL: APIRoute = () => jsonResponse({ ok: false, status: 'invalid' }, 405);
