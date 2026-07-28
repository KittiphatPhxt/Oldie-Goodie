import 'server-only';

type Entry = { count: number; resetAt: number };

const globalForRateLimit = globalThis as typeof globalThis & {
  oldieGoodieRateLimits?: Map<string, Entry>;
};

const entries = globalForRateLimit.oldieGoodieRateLimits ?? new Map<string, Entry>();
if (process.env.NODE_ENV !== 'production') {
  globalForRateLimit.oldieGoodieRateLimits = entries;
}

export function getRequestIdentifier(request: Request, scope: string) {
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwardedFor || request.headers.get('x-real-ip') || 'unknown';
  return `${scope}:${ip}`;
}

export function consumeRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
) {
  const now = Date.now();
  const current = entries.get(key);

  if (!current || current.resetAt <= now) {
    entries.set(key, { count: 1, resetAt: now + options.windowMs });
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, options.limit - 1),
    };
  }

  if (current.count >= options.limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
      remaining: 0,
    };
  }

  current.count += 1;
  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, options.limit - current.count),
  };
}

export function releaseRateLimit(key: string) {
  const current = entries.get(key);
  if (!current) return;

  if (current.count <= 1) {
    entries.delete(key);
    return;
  }

  current.count -= 1;
}
