/**
 * Browser-safe cybersecurity & anti-XSS / anti-ReDoS utilities.
 * Zero Node.js built-ins so this module compiles cleanly in Vite client bundles.
 */

const SAFE_EXTERNAL_PROTOCOLS = new Set(['http:', 'https:']);
const SAFE_DOWNLOAD_DATA_PREFIXES = [
  'data:image/png;base64,',
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/webp;base64,',
  'data:image/gif;base64,',
  'data:image/svg+xml',
  'data:audio/',
  'data:video/',
  'data:application/pdf;base64,',
];

/**
 * Validates external clickable href URLs, blocking javascript:, data:, and vbscript: payloads.
 */
export function safeExternalUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed, typeof window !== 'undefined' ? window.location.origin : 'https://localhost');
    if (!SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates download / media href targets (allows blob:, http:, https:, and verified media data URIs).
 */
export function safeDownloadUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('blob:')) return trimmed;
  if (SAFE_DOWNLOAD_DATA_PREFIXES.some((p) => lower.startsWith(p))) {
    return trimmed;
  }
  return safeExternalUrl(trimmed);
}

const DANGEROUS_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'applet',
  'base',
  'meta',
  'link',
  'form',
]);

const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster']);

/**
 * Sanitizes HTML/SVG fragments (such as AI-generated motion compositions) using DOMParser,
 * removing scripts, frames, inline on* event handlers, and unsafe URL schemes while keeping
 * layout tags, <style> CSS animations, classes, and data-* timeline attributes intact.
 */
export function sanitizeRenderHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return rawHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');

    const sanitizeNode = (el: Element) => {
      const tag = el.tagName.toLowerCase();
      if (DANGEROUS_TAGS.has(tag)) {
        el.remove();
        return;
      }

      // Sanitize <style> blocks to prevent legacy CSS expression() or external @import exfiltration
      if (tag === 'style' && el.textContent) {
        el.textContent = el.textContent
          .replace(/expression\s*\(/gi, 'blocked(')
          .replace(/@import\b[^;]*;?/gi, '')
          .replace(/javascript\s*:/gi, '');
      }

      const attrs = Array.from(el.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim();
        if (name.startsWith('on') || name === 'srcdoc') {
          el.removeAttribute(attr.name);
          continue;
        }
        if (URL_ATTRS.has(name)) {
          const vLower = val.toLowerCase();
          if (
            vLower.startsWith('javascript:') ||
            vLower.startsWith('vbscript:') ||
            vLower.startsWith('data:text/html')
          ) {
            el.removeAttribute(attr.name);
          }
        }
        if (name === 'style' && /expression\s*\(|javascript\s*:/i.test(val)) {
          el.removeAttribute(attr.name);
        }
      }

      const children = Array.from(el.children);
      for (const child of children) {
        sanitizeNode(child);
      }
    };

    const bodyChildren = Array.from(doc.body.children);
    for (const child of bodyChildren) {
      sanitizeNode(child);
    }

    // Also include sanitized <style> elements if the parser placed any into <head>
    const headStyles = Array.from(doc.head.querySelectorAll('style')).map((styleEl) => {
      sanitizeNode(styleEl);
      return styleEl.outerHTML;
    });

    return `${headStyles.join('\n')}${doc.body.innerHTML}`;
  } catch {
    return '';
  }
}

/**
 * Compiles user-supplied regex patterns safely with length cap, flag allowlist,
 * and nested-quantifier ReDoS protection.
 */
export function compileSafeRegex(
  pattern: string,
  flags = 'g',
  maxLength = 256
): { regex: RegExp | null; error?: string } {
  const src = String(pattern || '');
  if (!src) return { regex: null, error: 'Empty pattern' };
  if (src.length > maxLength) {
    return { regex: null, error: `Pattern exceeds maximum length (${maxLength} chars).` };
  }

  // Detect catastrophic backtracking nested quantifiers e.g. (a+)+, (.*)*, ([a-z]+)*
  const nestedQuantifierPattern = /\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)\s*[+*{]/;
  if (nestedQuantifierPattern.test(src)) {
    return {
      regex: null,
      error: 'Nested quantifiers blocked to prevent ReDoS exponential backtracking.',
    };
  }

  const safeFlags = Array.from(new Set(String(flags || '').replace(/[^gimsuy]/g, '').split(''))).join('');
  try {
    return { regex: new RegExp(src, safeFlags) };
  } catch (err: any) {
    return { regex: null, error: err?.message || 'Invalid regular expression syntax.' };
  }
}

// In-memory session token store (never saved to localStorage/sessionStorage)
let inMemoryClientSessionToken: string | null = null;
let inMemoryAdminToken: string | null = null;

export function setInMemoryAdminToken(token: string | null) {
  inMemoryAdminToken = token;
}

export function getInMemoryAdminToken(): string | null {
  return inMemoryAdminToken;
}

export async function ensureClientSecuritySession(): Promise<string | null> {
  if (inMemoryClientSessionToken) return inMemoryClientSessionToken;
  try {
    const res = await fetch('/api/security/session', {
      headers: { 'X-Requested-With': 'TrueArtAvatar-Client' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.token) {
        inMemoryClientSessionToken = data.token;
        return inMemoryClientSessionToken;
      }
    }
  } catch {
    // Non-fatal in offline mode
  }
  return null;
}

export function getSecurityRequestHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'TrueArtAvatar-Client',
    ...extra,
  };
  if (inMemoryAdminToken) {
    headers.Authorization = `Bearer ${inMemoryAdminToken}`;
  } else if (inMemoryClientSessionToken) {
    headers['X-TrueArt-Session'] = inMemoryClientSessionToken;
  }
  return headers;
}
