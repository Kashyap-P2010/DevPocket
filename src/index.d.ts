export function utf8ToBytes(str: string): Uint8Array;
export function bytesToUtf8(bytes: Uint8Array): string;
export function crc32Hex(input: string | Uint8Array): string;
export function bytesToHex(bytes: Uint8Array, sep?: string): string;
export function hexToBytes(hex: string): Uint8Array;
export function toBase64(str: string): string;
export function fromBase64(b64: string): string;
export function toBase64Url(str: string): string;
export function fromBase64Url(input: string): string;
export function formatJsonText(raw: string, spaces?: number): { ok: boolean; formatted?: string; parsed?: unknown; error?: string };
export function diffJsonValues(left: unknown, right: unknown, prefix?: string): Array<{ path: string; kind: string; before: unknown; after: unknown }>;
export function convertTimestamp(raw: string | number): { epochSec: number; epochMs: number; isoUtc: string };

export function sha256Bytes(input: string | Uint8Array): Uint8Array;
export function sha256Hex(input: string | Uint8Array): string;
export function hmacSha256(key: string | Uint8Array, msg: string | Uint8Array): Uint8Array;
export function hmacSha256Hex(key: string | Uint8Array, msg: string | Uint8Array): string;
export function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean;

export function decodeJwt(token: string): { header: Record<string, unknown>; payload: Record<string, unknown>; signature: string; signingInput: string };
export function evaluateJwtClaims(payload: Record<string, unknown>, nowSec?: number): { active: boolean; expired: boolean; notYetValid: boolean; remainingSec: number | null };
export function verifyJwtHs256(token: string, secret: string | null, nowSec?: number): Record<string, unknown>;
export function signJwtHs256(payload: Record<string, unknown>, secret: string, headerExtra?: Record<string, unknown>): string;

export function parseCron(expr: string): Record<string, unknown>;
export function describeCron(expr: string): string;
export function nextCronRuns(expr: string, count?: number, startDate?: Date): string[];

export function evaluateRegex(pattern: string, flags?: string, sampleText?: string, maxMatches?: number): {
  ok: boolean;
  count: number;
  matches: Array<{ index: number; end: number; match: string; groups: string[]; named: Record<string, string> | null }>;
  error?: string;
};

export function parseUrlDetails(rawUrl: string): {
  protocol: string;
  host: string;
  port: string;
  pathname: string;
  hash: string;
  params: Array<{ key: string; value: string }>;
};
export function buildUrlWithParams(baseUrl: string, pairs?: Array<{ key: string; value: string }>): string;
export function ipv4ToInt(ip: string): number;
export function intToIpv4(num: number): string;
export function inspectCidr(cidr: string): {
  input: string;
  network: string;
  broadcast: string;
  netmask: string;
  firstHost: string;
  lastHost: string;
  totalHosts: number;
  usableHosts: number;
};

export function createMemoryStorage(): { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

export class HistoryStore {
  constructor(storage?: { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void } | null, opts?: { key?: string; maxItems?: number });
  list(): Array<{ id: string; tool: string; label: string; payload: string; pinned: boolean; savedAt: string }>;
  save(tool: string, label: string, payload: string): Record<string, unknown>;
  togglePin(id: string): boolean;
  remove(id: string): boolean;
  clearUnpinned(): number;
}

export const DEVPOCKET_TOOLS: string[];
