import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitize HTML string to prevent XSS attacks
 * Use this before rendering any user-generated content
 */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false
  });
}

/**
 * Sanitize plain text (strips all HTML)
 * Use for fields that should never contain HTML
 */
export function sanitizeText(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
}

/**
 * Sanitize URL to prevent javascript: and data: schemes
 */
export function sanitizeUrl(url: string): string {
  if (!url || url.trim() === '') {
    return '';
  }
  
  const cleaned = DOMPurify.sanitize(url, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  });
  
  // Only allow http, https, and mailto
  if (cleaned.match(/^(https?:\/\/|mailto:)/i)) {
    return cleaned;
  }
  
  return '';
}

/**
 * Sanitize object recursively (for CVData)
 * Sanitizes all string values to prevent XSS
 */
export function sanitizeObject<T>(obj: T): T {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'string') {
    return sanitizeText(obj) as T;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item)) as T;
  }
  
  if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      // Skip null/undefined values
      if (value === null || value === undefined) {
        sanitized[key] = value;
        continue;
      }
      
      // Special handling for URL fields
      if (key.toLowerCase().includes('url') || key === 'website') {
        sanitized[key] = typeof value === 'string' ? sanitizeUrl(value) : value;
      } else {
        sanitized[key] = sanitizeObject(value);
      }
    }
    return sanitized as T;
  }
  
  return obj;
}
