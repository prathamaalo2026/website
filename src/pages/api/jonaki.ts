/**
 * POST /api/jonaki — the only server route on the site (PLAN.md §4).
 * Keeps the Groq key on the server; the browser only ever sees the JSON reply.
 * The guard pipeline lives in src/lib/jonaki/pipeline.ts.
 */
import type { APIRoute } from 'astro';
import { runPipeline, type JonakiResponse } from '../../lib/jonaki/pipeline';
import { signReply } from '../../lib/jonaki/hmac';
import { BAD_REQUEST_REPLY } from '../../lib/jonaki/replies';

export const prerender = false;

function jsonResponse(body: JonakiResponse, status = 200): Response {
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

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let fallbackIp = '';
  try {
    fallbackIp = clientAddress;
  } catch {
    fallbackIp = '';
  }
  const ip = clientIp(request, fallbackIp);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const reply = BAD_REQUEST_REPLY.en;
    return jsonResponse(
      {
        status: 'error',
        reply,
        citations: [],
        sources: [],
        next: [],
        reply_lang: 'en',
        signature: signReply(reply),
      },
      400,
    );
  }

  const result = await runPipeline(body, { ip });
  return jsonResponse(result.body, result.httpStatus);
};

export const GET: APIRoute = () => {
  const reply = BAD_REQUEST_REPLY.en;
  return jsonResponse(
    {
      status: 'error',
      reply,
      citations: [],
      sources: [],
      next: [],
      reply_lang: 'en',
      signature: signReply(reply),
    },
    405,
  );
};

export const ALL: APIRoute = () => {
  const reply = BAD_REQUEST_REPLY.en;
  return jsonResponse(
    {
      status: 'error',
      reply,
      citations: [],
      sources: [],
      next: [],
      reply_lang: 'en',
      signature: signReply(reply),
    },
    405,
  );
};
