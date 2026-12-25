import crypto from 'crypto';
import { NextResponse } from 'next/server';
import type { Member } from '@/lib/db';
import { privateMemberFields } from '@/lib/rosterPrivacy';

export const SESSION_COOKIE_NAME = 'zcatchers_session';
const sessionTokenPattern = /^s2_[A-Za-z0-9_-]{43}$/;

interface SessionRecord {
  memberId: string;
  discordId: string;
  role: Member['role'];
  signedInAt: string;
  expiresAt?: string;
}

interface RequestSession extends SessionRecord {
  digest: string;
}

/**
 * Payload contained in signed Discord claim tokens during first-time onboarding.
 */
export interface ClaimTokenPayload {
  discordId: string;
  discordUsername: string;
  discordHandle?: string | null;
  avatarUrl: string | null;
  isModerator: boolean;
  verifiedGuildId?: string | null;
  exp: number;
}

/**
 * Retrieves the cryptographic salt used for PIN hashing.
 * Prefers PIN_SALT environment variable; falls back to a deterministic key derived
 * from server credentials (SUPABASE_SERVICE_ROLE_KEY or DISCORD_CLIENT_SECRET) or a stable fallback salt.
 * Strictly throws in production to prevent static fallback salt compromise (fail-closed).
 *
 * @returns Secret salt string
 */
export function getPinSalt(): string {
  const explicitSalt = process.env.PIN_SALT?.trim();
  if (explicitSalt) {
    return explicitSalt;
  }

  // Derive deterministically from persistent server secrets if available
  const serverSecret =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.DISCORD_CLIENT_SECRET?.trim();
  if (serverSecret) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[AUTH] PIN_SALT environment variable is not explicitly set; using deterministic key derived from server credentials.'
      );
    }
    return crypto.createHmac('sha256', serverSecret).update('zcatchers_pin_salt_v1').digest('hex');
  }

  const isDevOrTest = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
  if (!isDevOrTest) {
    throw new Error(
      '[CRITICAL] Production deployment requires PIN_SALT or server credentials (SUPABASE_SERVICE_ROLE_KEY, DISCORD_CLIENT_SECRET). Fallback dev salt is forbidden in production.'
    );
  }
  return 'z_catchers_salt_dev_only';
}

// The onboarding proof uses its own signing key. Member sessions are opaque.
export function getSessionSecret(): string {
  const explicitSecret = process.env.SESSION_SECRET?.trim();
  if (explicitSecret) return explicitSecret;

  const discordSecret = process.env.DISCORD_CLIENT_SECRET?.trim();
  if (discordSecret) {
    return crypto.createHmac('sha256', discordSecret).update('zcatchers_claim_v2').digest('hex');
  }

  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
    return 'z_catchers_claim_dev_only_v2';
  }
  throw new Error('Configure SESSION_SECRET or DISCORD_CLIENT_SECRET to sign onboarding claims.');
}

/**
 * Hash a member's 4-digit PIN for safe database storage.
 * @deprecated Legacy PIN helper maintained for backward compatibility.
 */
export function hashPin(pin: string, salt?: string): string {
  const activeSalt = salt || getPinSalt();
  return crypto.createHmac('sha256', activeSalt).update(pin.trim()).digest('hex');
}

/**
 * Verifies a provided PIN against the member's stored passcode hash.
 * @deprecated Legacy PIN helper maintained for backward compatibility.
 */
export function verifyPin(pin: string, storedHash: string | null, salt?: string): boolean {
  if (!pin || !storedHash) return false;
  try {
    const computed = hashPin(pin, salt);
    return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(storedHash));
  } catch {
    return false;
  }
}

/**
 * Configuration options for host header validation.
 */
export interface TrustedHostOptions {
  /**
   * Explicitly allow or disallow localhost / loopback hosts.
   * If omitted, loopback hosts are allowed in development and test environments,
   * but disallowed in production unless explicitly configured in ALLOWED_HOSTS.
   */
  allowLocalhost?: boolean;
}

/**
 * Sanitizes and validates the format of a raw host header string.
 * Strips multiple comma-separated proxy entries (taking the first client-facing host),
 * and strictly rejects control characters, CRLF injections, spaces, userinfo (@),
 * paths (/), query strings (?), and invalid characters.
 *
 * @param rawHost - Raw Host or X-Forwarded-Host header value
 * @returns Sanitized lowercase host string (e.g. "z-catchers.vercel.app" or "localhost:3000"), or null if invalid
 */
export function sanitizeHostHeader(rawHost: string | null | undefined): string | null {
  if (!rawHost) return null;

  // Multi-value header defense: take first client-facing host if comma-separated
  const first = rawHost.split(',')[0].trim();
  if (!first) return null;

  // Strict injection defense: reject any control characters, whitespace, CRLF, null bytes,
  // quotes, backslashes, forward slashes, userinfo (@), query (?), fragments (#)
  if (/[\s\r\n\0'"\\/@?#]/.test(first)) {
    return null;
  }

  // Parse IPv6 [bracketed] host or standard hostname/IPv4 with optional port
  const ipv6Match = first.match(/^\[([a-fA-F0-9:]+)\](?::([0-9]{1,5}))?$/);
  const standardMatch = first.match(/^([a-zA-Z0-9.-]+)(?::([0-9]{1,5}))?$/);

  if (!ipv6Match && !standardMatch) {
    return null;
  }

  let hostname: string;
  let port: string | undefined;

  if (ipv6Match) {
    hostname = `[${ipv6Match[1].toLowerCase()}]`;
    port = ipv6Match[2];
  } else if (standardMatch) {
    hostname = standardMatch[1].toLowerCase();
    port = standardMatch[2];

    // RFC 1123 hostname validation:
    // - Max total length 253 chars
    // - Max label length 63 chars
    // - Labels cannot start or end with a hyphen or dot
    // - No consecutive dots
    if (hostname.length > 253 || hostname.includes('..')) {
      return null;
    }
    const labels = hostname.split('.');
    for (const label of labels) {
      if (!label || label.length > 63 || label.startsWith('-') || label.endsWith('-')) {
        return null;
      }
    }
  } else {
    return null;
  }

  // Port range validation (1-65535)
  if (port !== undefined) {
    const portNum = parseInt(port, 10);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535 || String(portNum) !== port) {
      return null;
    }
    return `${hostname}:${portNum}`;
  }

  return hostname;
}

/**
 * Validates whether a given host is in the trusted origins allowlist.
 * Prevents Host Header Poisoning, OAuth redirect hijacking, and SSRF.
 *
 * Trusted sources:
 * 1. Host from NEXT_PUBLIC_APP_URL or APP_URL (if configured)
 * 2. Host from ALLOWED_HOSTS / TRUSTED_HOSTS environment variable (comma-separated)
 * 3. Exact Vercel production domain: z-catchers.vercel.app and its subdomains
 * 4. Vercel deployment domain: VERCEL_URL / VERCEL_PROJECT_PRODUCTION_URL
 * 5. Project preview deployments: ^z-catchers(-[a-z0-9-]+)?\.vercel\.app$
 * 6. Localhost & loopback addresses (localhost, 127.0.0.1, [::1], 0.0.0.0, *.local)
 *    in non-production environments (or when allowLocalhost is true).
 *
 * @param rawHost - Host string to validate
 * @param options - Configuration options (e.g. allowLocalhost)
 * @returns True if host is authenticated as trusted
 */
export function isTrustedHost(
  rawHost: string | null | undefined,
  options?: TrustedHostOptions
): boolean {
  const sanitized = sanitizeHostHeader(rawHost);
  if (!sanitized) return false;

  // Extract hostname without port for domain matching
  const hostname = sanitized.startsWith('[')
    ? sanitized.split(']')[0] + ']'
    : sanitized.split(':')[0];

  const isProduction = process.env.NODE_ENV === 'production';
  const allowLocal = options?.allowLocalhost ?? !isProduction;

  // 1. Loopback / Localhost validation
  const isLoopback =
    ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(hostname) ||
    hostname.endsWith('.local');

  if (isLoopback) {
    if (allowLocal) return true;
    // In production, loopback is rejected unless explicitly allowlisted in env
  }

  // 2. Canonical production domain
  if (hostname === 'z-catchers.vercel.app' || hostname.endsWith('.z-catchers.vercel.app')) {
    return true;
  }

  // 3. Project preview deployments on Vercel
  // Strictly matches verified branch previews (z-catchers-git-*.vercel.app) or scoped project preview URLs
  // (*-projects.vercel.app), preventing arbitrary prefix collision from unrelated projects.
  if (
    /^z-catchers-git-[a-z0-9-]+(\.[a-z0-9-]+)?\.vercel\.app$/i.test(hostname) ||
    /^z-catchers(-[a-z0-9-]+)?-[a-z0-9]+-projects\.vercel\.app$/i.test(hostname)
  ) {
    return true;
  }

  // 4. Check NEXT_PUBLIC_APP_URL / APP_URL
  for (const envKey of ['NEXT_PUBLIC_APP_URL', 'APP_URL'] as const) {
    const envVal = process.env[envKey]?.trim();
    if (envVal) {
      try {
        const u = new URL(envVal);
        if (u.hostname.toLowerCase() === hostname) {
          return true;
        }
      } catch {
        // ignore malformed env URL
      }
    }
  }

  // 5. Check VERCEL_URL & VERCEL_PROJECT_PRODUCTION_URL
  for (const envKey of ['VERCEL_URL', 'VERCEL_PROJECT_PRODUCTION_URL'] as const) {
    const envVal = process.env[envKey]?.trim();
    if (envVal) {
      const cleanVal = envVal.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].toLowerCase();
      if (cleanVal === hostname) {
        return true;
      }
    }
  }

  // 6. Check explicit ALLOWED_HOSTS / TRUSTED_HOSTS env variables
  const customHosts = (process.env.ALLOWED_HOSTS || process.env.TRUSTED_HOSTS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  for (const pattern of customHosts) {
    if (pattern.startsWith('*.')) {
      const root = pattern.slice(2);
      if (hostname === root || hostname.endsWith(`.${root}`)) {
        return true;
      }
    } else if (hostname === pattern) {
      return true;
    }
  }

  return false;
}

/**
 * Resolves the canonical application base URL for OAuth callbacks and redirects.
 *
 * Security Architecture (ZC-19 / GH #33):
 * 1. Prioritizes NEXT_PUBLIC_APP_URL as the authoritative source of truth.
 * 2. When resolving from incoming request headers (x-forwarded-host or host),
 *    strictly validates and sanitizes against an allowlist of trusted origins.
 * 3. Sanitizes x-forwarded-proto to prevent protocol injection.
 * 4. Fails safe by returning a trusted default URL (production domain in prod,
 *    localhost in dev) whenever an untrusted or malformed host is detected.
 *
 * @param request - Optional incoming HTTP request
 * @returns Canonical base URL string (without trailing slash)
 */
export function getAppBaseUrl(request?: Request): string {
  // 1. Authoritative source of truth: NEXT_PUBLIC_APP_URL
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      const hostLower = parsed.hostname.toLowerCase();
      const isPlaceholderHost =
        hostLower === 'example.com' ||
        hostLower.endsWith('.example.com') ||
        hostLower === 'your-production-domain.com' ||
        hostLower.includes('placeholder');

      if (!isPlaceholderHost && (parsed.protocol === 'http:' || parsed.protocol === 'https:')) {
        return parsed.origin;
      }
    } catch {
      console.warn('[Security] Malformed NEXT_PUBLIC_APP_URL configured; proceeding to header resolution.');
    }
  }

  // Vercel exposes its production domain on Preview builds as well.
  const vercelEnvironment = process.env.VERCEL_TARGET_ENV || process.env.VERCEL_ENV;
  if (vercelEnvironment && vercelEnvironment !== 'production' && vercelEnvironment !== 'development') {
    return process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000';
  }

  // 2. Resolve and validate from incoming request headers
  if (request) {
    const rawHost = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const sanitizedHost = sanitizeHostHeader(rawHost);

    if (sanitizedHost) {
      if (isTrustedHost(sanitizedHost)) {
        // Resolve and sanitize protocol
        let proto = 'https';
        const rawProto = request.headers.get('x-forwarded-proto');
        if (rawProto) {
          const firstProto = rawProto.split(',')[0].trim().toLowerCase();
          if (firstProto === 'http' || firstProto === 'https') {
            proto = firstProto;
          }
        } else if (request.url) {
          try {
            const u = new URL(request.url);
            if (u.protocol === 'http:' || u.protocol === 'https:') {
              proto = u.protocol.replace(':', '');
            }
          } catch {
            // keep default https
          }
        }

        // In production, force HTTPS unless host is loopback/localhost
        const hostname = sanitizedHost.startsWith('[')
          ? sanitizedHost.split(']')[0] + ']'
          : sanitizedHost.split(':')[0];
        const isLoopback = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(hostname);

        if (process.env.NODE_ENV === 'production' && !isLoopback) {
          proto = 'https';
        }

        return `${proto}://${sanitizedHost}`;
      } else {
        console.warn(
          `[Security] Untrusted host header rejected: "${rawHost}". Falling back to safe default origin.`
        );
      }
    }

    // Check request.url if headers were missing or untrusted
    if (request.url) {
      try {
        const parsed = new URL(request.url);
        if (isTrustedHost(parsed.host)) {
          const isLoopback = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(parsed.hostname);
          if (process.env.NODE_ENV === 'production' && !isLoopback) {
            return `https://${parsed.host}`;
          }
          return parsed.origin;
        }
      } catch {
        // ignore malformed request.url
      }
    }
  }

  // 3. Fallback to deployment-configured URLs
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const clean = vercelProd.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (isTrustedHost(clean)) {
      return `https://${clean}`;
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const clean = vercelUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    if (isTrustedHost(clean)) {
      return `https://${clean}`;
    }
  }

  // 4. Fail-safe canonical defaults
  if (process.env.NODE_ENV === 'production') {
    return 'https://z-catchers.vercel.app';
  }

  return 'http://localhost:3000';
}

/**
 * Generates an HMAC-SHA256 signed claim token for first-time Discord logins.
 *
 * @param data - Candidate Discord profile data
 * @param validMinutes - Token validity window (default: 60 minutes)
 * @returns Signed claim token string
 */
export function createClaimToken(
  data: Omit<ClaimTokenPayload, 'exp'>,
  validMinutes: number = 60
): string {
  const secret = getSessionSecret();
  const payloadObj: ClaimTokenPayload = {
    ...data,
    exp: Date.now() + 1000 * 60 * validMinutes,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update('discord-claim-v3.').update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

/**
 * Verifies and decodes a signed Discord claim token.
 *
 * @param token - Claim token from query parameter or cookie
 * @returns Decoded claim payload or null
 */
export function verifyClaimToken(token: string | null | undefined): ClaimTokenPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;

  try {
    const expected = Buffer.from(crypto.createHmac('sha256', getSessionSecret()).update('discord-claim-v3.').update(payload).digest('base64url'));
    const provided = Buffer.from(signature);
    if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof decoded.discordId !== 'string' || !/^\d+$/.test(decoded.discordId) ||
      typeof decoded.discordUsername !== 'string' || !Number.isFinite(decoded.exp) || Date.now() >= decoded.exp) {
      return null;
    }
    return decoded as ClaimTokenPayload;
  } catch {
    return null;
  }
}

function durationSeconds(value: string | undefined, fallback: number, multiplier: number, maximum: number): number {
  const units = Number(value);
  return Number.isInteger(units) && units > 0 && units <= maximum ? units * multiplier : fallback * multiplier;
}

const sessionSeconds = 30 * 86400;
export const recentSignInSeconds = () => durationSeconds(process.env.STAFF_RECENT_SIGN_IN_MINUTES, 15, 60, 60);

function digestToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function readSessionToken(request: Request): string | null {
  if (request.method !== 'GET' && request.method !== 'HEAD' && !isSameOriginMutation(request)) return null;
  const cookies = request.headers.get('cookie')?.split(';') ?? [];
  const sessionCookies = cookies.map(cookie => cookie.trim()).filter(cookie => cookie.startsWith(SESSION_COOKIE_NAME + '='));
  if (sessionCookies.length !== 1) return null;
  const token = sessionCookies[0].slice(SESSION_COOKIE_NAME.length + 1);
  return sessionTokenPattern.test(token) ? token : null;
}

export class SessionUnavailableError extends Error {
  constructor(readonly databaseCode?: string) {
    super('Could not verify your session. Try again.');
  }
}

function sessionCookie(token: string, expiresAt: string) {
  return {
    name: SESSION_COOKIE_NAME, value: token, httpOnly: true,
    secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const,
    path: '/', expires: new Date(expiresAt),
  };
}

export function renewForegroundCookie(request: Request, response: NextResponse, session: RequestSession) {
  const token = readSessionToken(request);
  if (token && session.expiresAt && isSameOriginMutation(request)) {
    response.cookies.set(sessionCookie(token, session.expiresAt));
  }
}

export async function startDiscordSession(
  response: NextResponse, profile: Pick<Member, 'id' | 'discord_id' | 'access_version'>,
  guildVerified = false,
): Promise<void> {
  const { supabaseAdmin } = await import('@/lib/db');
  const token = 's2_' + crypto.randomBytes(32).toString('base64url');
  const { data: expiresAt, error } = await supabaseAdmin.rpc('create_admitted_member_session', {
    p_member_id: profile.id, p_discord_id: profile.discord_id, p_access_version: profile.access_version,
    p_token_digest: digestToken(token), p_idle_seconds: sessionSeconds,
    p_staff_seconds: sessionSeconds, p_member_seconds: sessionSeconds, p_guild_verified: guildVerified,
  });
  if (error || !expiresAt) throw new SessionUnavailableError(error?.code);
  response.cookies.set(sessionCookie(token, expiresAt));
  response.headers.set('Cache-Control', 'private, no-store');
}

async function readRequestSession(request: Request): Promise<RequestSession | null> {
  const token = readSessionToken(request);
  if (!token) return null;
  const digest = digestToken(token);
  const { supabaseAdmin } = await import('@/lib/db');
  const write = request.method !== 'GET' && request.method !== 'HEAD';
  const foreground = request.method === 'GET' && new URL(request.url).pathname === '/api/auth/me';
  const { data, error } = await supabaseAdmin.rpc('read_member_session', {
    p_token_digest: digest, p_idle_seconds: sessionSeconds,
    p_touch: write || (foreground && isSameOriginMutation(request)),
  });
  if (error) throw new SessionUnavailableError(error.code);
  // Next route handlers share a mutable response cookie store across write endpoints.
  if (write && data?.expiresAt && 'cookies' in request) {
    const { cookies } = await import('next/headers');
    (await cookies()).set(sessionCookie(token, data.expiresAt));
  }
  return data ? { ...(data as SessionRecord), digest } : null;
}

const requestSessions = new WeakMap<Request, Promise<RequestSession | null>>();

export function getRequestSession(request: Request): Promise<RequestSession | null> {
  const existing = requestSessions.get(request);
  if (existing) return existing;
  const session = readRequestSession(request);
  requestSessions.set(request, session);
  return session;
}

export async function revokeRequestSession(request: Request): Promise<void> {
  const token = readSessionToken(request);
  if (!token) return;
  const digest = digestToken(token);
  const { supabaseAdmin } = await import('@/lib/db');
  const { error } = await supabaseAdmin.rpc('revoke_member_session', { p_token_digest: digest });
  if (error) throw new SessionUnavailableError(error.code);
}

export async function getRequestSessionMemberId(request: Request): Promise<string | null> {
  return (await getRequestSession(request))?.memberId ?? null;
}

export function ownsDiscordProfile(
  session: RequestSession | null,
  member: Pick<Member, 'id' | 'discord_id' | 'is_active'>,
): boolean {
  return Boolean(member.is_active && session && session.memberId === member.id && session.discordId === member.discord_id);
}

export function hasDatabaseModeratorRole(role: Member['role']): boolean {
  return role === 'moderator' || role === 'owner';
}

/**
 * Strips sensitive authentication credentials (passcode_hash) from a Member record
 * and provides safe boolean indicators has_pin and is_moderator.
 *
 * @param member - Raw Member entity from database
 * @returns Sanitized Member object safe for client exposure
 */
export function sanitizeMember(member: Member): Member {
  const { passcode_hash } = member;
  const isMod = Boolean(member.is_active && member.discord_id && hasDatabaseModeratorRole(member.role));
  return {
    ...privateMemberFields(member),
    is_moderator: isMod,
    has_pin: Boolean(passcode_hash),
  };
}

export interface StaffActor {
  id: string;
  discordId: string;
  role: 'owner' | 'moderator';
  sessionDigest: string;
  signedInAt: string;
}

export type ModAuthResult =
  | { authorized: true; actor: StaffActor }
  | { authorized: false; status: 401 | 403 | 503; error: string; databaseCode?: string };

export async function verifyModeratorSession(request: Request): Promise<ModAuthResult> {
  try {
    const session = await getRequestSession(request);
    if (!session) return { authorized: false, status: 401, error: 'Sign in with your linked Discord account.' };
    if (session.role !== 'owner' && session.role !== 'moderator') {
      return { authorized: false, status: 403, error: 'Moderator access is required.' };
    }
    return { authorized: true, actor: {
      id: session.memberId, discordId: session.discordId, role: session.role,
      sessionDigest: session.digest, signedInAt: session.signedInAt,
    } };
  } catch (error) {
    return { authorized: false, status: 503, error: 'Could not verify your moderator access. Try again.',
      databaseCode: error instanceof SessionUnavailableError ? error.databaseCode : undefined };
  }
}

export function requireRecentStaffSignIn(actor: StaffActor): Response | null {
  if (Date.parse(actor.signedInAt) + recentSignInSeconds() * 1000 > Date.now()) return null;
  return NextResponse.json({ error: 'Sign in again with Discord to confirm this action.', code: 'recent_sign_in_required' },
    { status: 428, headers: { 'Cache-Control': 'private, no-store' } });
}

export function canModerateTarget(
  actor: StaffActor, target: Pick<Member, 'id' | 'role'>, { allowOwnerSelf = false } = {},
): boolean {
  if (actor.id === target.id) return allowOwnerSelf && actor.role === 'owner' && target.role === 'owner';
  return target.role === 'member' || (actor.role === 'owner' && target.role === 'moderator');
}

export function isSameOriginMutation(request: Request): boolean {
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site' || fetchSite === 'same-site') return false;
  const origin = request.headers.get('origin');
  if (origin === null) return true;

  const url = new URL(request.url);
  const host = request.headers.get('host');
  if (host === null) return origin === url.origin;
  // Next can replace the URL's hostname with the listening address.
  const destination = sanitizeHostHeader(host);
  if (!destination || host.includes(',')) return false;
  try {
    return origin === new URL(`${url.protocol}//${destination}`).origin;
  } catch {
    return false;
  }
}
