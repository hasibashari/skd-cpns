import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { Request, Response } from 'express';
import { envConfig } from '../../app/config/env.js';

export const AUTH_COOKIE_NAME = 'cpns_auth_token';
export const GUEST_COOKIE_NAME = 'cpns_guest_token';

export interface JwtPayload {
  sub: number;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signAuthJwt(user: { id: number; email: string; name: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.name,
      iat: now,
      exp: now + envConfig.jwtTtlSeconds,
    })
  );
  const data = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', envConfig.jwtSecret).update(data).digest()
  );
  return `${data}.${signature}`;
}

export function verifyAuthJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', envConfig.jwtSecret).update(`${header}.${payload}`).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(payload)) as JwtPayload;
    if (
      typeof decoded.sub !== 'number' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, envConfig.bcryptCost);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateGuestToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashGuestToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function isSecureContext(req: Request): boolean {
  const proto = req.get('x-forwarded-proto');
  return req.secure || proto === 'https' || envConfig.isProduction;
}

function emitCookie(
  req: Request,
  res: Response,
  name: string,
  value: string,
  maxAgeSeconds: number
): void {
  const secure = isSecureContext(req);
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'HttpOnly',
  ];
  if (secure) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.append('Set-Cookie', attrs.join('; '));
}

export function setAuthCookie(req: Request, res: Response, token: string): void {
  emitCookie(req, res, AUTH_COOKIE_NAME, token, envConfig.jwtTtlSeconds);
}

export function clearAuthCookie(req: Request, res: Response): void {
  emitCookie(req, res, AUTH_COOKIE_NAME, '', 0);
}

export function setGuestCookie(req: Request, res: Response, rawToken: string): void {
  emitCookie(req, res, GUEST_COOKIE_NAME, rawToken, envConfig.guestTtlSeconds);
}
