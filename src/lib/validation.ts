// ============================================================
// Input Validation, URL Safety & HTML Sanitization Utilities
// ============================================================
import { z } from 'zod';
import DOMPurify from 'isomorphic-dompurify';
import {
  FRAGRANCE_FAMILIES,
  FRAGRANCE_GENDERS,
  INQUIRY_STATUSES,
  QUANTITY_RANGES,
} from './constants';

export const SEO_SLUGS = [
  'home',
  'services',
  'fragrances',
  'packaging',
  'portfolio',
  'about',
  'faq',
  'contact',
] as const;

export const seoSlugSchema = z.enum(SEO_SLUGS);

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHARS_REGEX, '').trim();
}

/**
 * Validates external HTTP(S) URLs.
 * Allows https: in all environments, and http://localhost or http://127.0.0.1 in development.
 */
export function safeHttpUrl(url: string | undefined | null): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (
      process.env.NODE_ENV === 'development' &&
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const SAFE_RASTER_DATA_URI_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

/**
 * Validates image URLs for <Image> / <img> elements.
 * Allows relative paths starting with "/" (excluding "//"), safeHttpUrl(),
 * and base64 raster data URIs (png, jpeg, jpg, webp, gif).
 */
export function safeImageUrl(url: string | undefined | null): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && trimmed.length <= 2048) {
    if (CONTROL_CHARS_REGEX.test(trimmed)) return null;
    return trimmed;
  }

  if (SAFE_RASTER_DATA_URI_REGEX.test(trimmed) && trimmed.length <= 750_000) {
    return trimmed;
  }

  return safeHttpUrl(trimmed);
}

const emailValidator = z.string().email().max(254);

/**
 * Validates and cleans an email address for safe use in mailto: hrefs.
 * Rejects query/fragment/header-injection characters (?, &, #, whitespace, quotes, etc.).
 */
export function sanitizeEmailForMailto(email: string | undefined | null): string | null {
  if (typeof email !== 'string') return null;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return null;
  if (/[\s?&#/\\<>'"`\u0000-\u001F\u007F]/.test(trimmed)) return null;

  const result = emailValidator.safeParse(trimmed);
  return result.success ? result.data : null;
}

/**
 * Validates and normalizes a telephone number for safe use in tel: hrefs.
 */
export function sanitizeTel(phone: string | undefined | null): string | null {
  if (typeof phone !== 'string') return null;
  const trimmed = phone.trim();
  if (!trimmed || trimmed.length > 40) return null;

  const normalized = trimmed.replace(/[\s().-]/g, '');
  if (!/^\+?\d{5,20}$/.test(normalized)) return null;
  return normalized;
}

let purifyHooksConfigured = false;

function ensurePurifyHooks() {
  if (purifyHooksConfigured) return;
  if (typeof DOMPurify?.addHook === 'function') {
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
      if (node.tagName === 'A') {
        const href = node.getAttribute('href');
        if (href) {
          const isSafeRel = href.startsWith('/') && !href.startsWith('//');
          const isSafeMailto =
            href.toLowerCase().startsWith('mailto:') &&
            sanitizeEmailForMailto(href.slice(7)) !== null;
          const isSafeTel =
            href.toLowerCase().startsWith('tel:') &&
            sanitizeTel(href.slice(4)) !== null;
          if (!isSafeRel && !isSafeMailto && !isSafeTel && safeHttpUrl(href) === null) {
            node.removeAttribute('href');
          }
        }
        if (node.getAttribute('target') === '_blank') {
          node.setAttribute('rel', 'noopener noreferrer');
        }
      }
    });
    purifyHooksConfigured = true;
  }
}

const ALLOWED_LEGAL_TAGS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'ul',
  'ol',
  'li',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'blockquote',
  'a',
  'span',
];

const ALLOWED_LEGAL_ATTR = ['href', 'title', 'target', 'rel'];

/**
 * Sanitizes rich HTML content using isomorphic-dompurify with a strict allowlist.
 */
export function sanitizeHtml(html: string): string {
  if (typeof html !== 'string') return '';
  ensurePurifyHooks();
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ALLOWED_LEGAL_TAGS,
    ALLOWED_ATTR: ALLOWED_LEGAL_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|\/(?!\/))/i,
    FORBID_TAGS: ['style', 'script', 'iframe', 'object', 'embed', 'form', 'input', 'svg', 'math'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick', 'onmouseover'],
  });
}

// ---- Reusable Field Validators ----

const optionalSafeHttpUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((val) => val === '' || safeHttpUrl(val) !== null, {
    message: 'Must be a valid https:// URL.',
  })
  .transform((val) => (val === '' ? '' : safeHttpUrl(val)!));

const optionalSafeImageUrl = z
  .string()
  .trim()
  .max(750_000)
  .refine((val) => val === '' || safeImageUrl(val) !== null, {
    message: 'Must be a valid image URL (https://, /path, or image upload).',
  })
  .transform((val) => (val === '' ? '' : safeImageUrl(val)!));

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a 6-digit hex code (e.g. #B08D57).');

// ---- Public Schemas ----

export const inquiryCreateSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Please enter your full name.')
      .max(120, 'Full name must be 120 characters or fewer.'),
    businessName: z
      .string()
      .trim()
      .max(150, 'Business name must be 150 characters or fewer.'),
    phone: z
      .string()
      .trim()
      .min(5, 'Please enter a valid phone or WhatsApp number.')
      .max(40, 'Phone number must be 40 characters or fewer.')
      .refine((val) => sanitizeTel(val) !== null, {
        message: 'Please enter a valid phone or WhatsApp number.',
      }),
    email: z
      .string()
      .trim()
      .min(3, 'Please enter a valid email address.')
      .max(254, 'Email address is too long.')
      .refine((val) => sanitizeEmailForMailto(val) !== null, {
        message: 'Please enter a valid email address.',
      }),
    fragrances: z
      .array(z.string().trim().min(1).max(120))
      .max(30, 'You can select up to 30 fragrances.'),
    quantity: z.enum(QUANTITY_RANGES),
    message: z
      .string()
      .trim()
      .max(3000, 'Message must be 3,000 characters or fewer.'),
  })
  .strict();

export const contactQuerySchema = z
  .object({
    fragrance: z
      .string()
      .transform(stripControlChars)
      .pipe(z.string().min(1).max(120))
      .optional(),
    brandReference: z
      .string()
      .transform(stripControlChars)
      .pipe(z.string().min(1).max(120))
      .optional(),
  })
  .strict();

export const fragranceFilterSchema = z
  .object({
    gender: z.enum(['All', ...FRAGRANCE_GENDERS]),
    family: z.enum(['All', ...FRAGRANCE_FAMILIES]),
    searchQuery: z.string().transform(stripControlChars).pipe(z.string().max(100)),
  })
  .strict();

// ---- Admin Schemas ----

export const siteSettingsSchema = z
  .object({
    businessName: z.string().trim().min(1, 'Business name is required.').max(120),
    logo: z
      .object({
        type: z.enum(['text', 'image']),
        text: z.string().trim().max(80),
        imageUrl: optionalSafeImageUrl,
      })
      .strict(),
    tagline: z.string().trim().max(200),
    subHeadline: z.string().trim().max(500),
    favicon: optionalSafeImageUrl,
    phone: z
      .string()
      .trim()
      .max(40)
      .refine((val) => val === '' || sanitizeTel(val) !== null, {
        message: 'Direct phone number must be a valid phone number.',
      }),
    whatsapp: z
      .string()
      .trim()
      .max(40)
      .refine((val) => val === '' || sanitizeTel(val) !== null, {
        message: 'WhatsApp number must be a valid phone number.',
      }),
    whatsappMessage: z.string().trim().max(500),
    email: z
      .string()
      .trim()
      .max(254)
      .refine((val) => val === '' || sanitizeEmailForMailto(val) !== null, {
        message: 'Official email must be a valid email address.',
      }),
    address: z.string().trim().max(300),
    socialLinks: z
      .object({
        instagram: optionalSafeHttpUrl.optional(),
        facebook: optionalSafeHttpUrl.optional(),
        tiktok: optionalSafeHttpUrl.optional(),
        twitter: optionalSafeHttpUrl.optional(),
        linkedin: optionalSafeHttpUrl.optional(),
        youtube: optionalSafeHttpUrl.optional(),
      })
      .strict(),
    footerText: z.string().trim().max(300),
  })
  .strict();

export const themeColorsSchema = z
  .object({
    background: hexColorSchema,
    surface: hexColorSchema,
    primaryText: hexColorSchema,
    secondaryText: hexColorSchema,
    accent: hexColorSchema,
    accentDark: hexColorSchema,
    darkBg: hexColorSchema,
    borders: hexColorSchema,
  })
  .strict();

export const legalPageSchema = z
  .object({
    title: z.string().trim().min(1, 'Document title is required.').max(150),
    content: z
      .string()
      .max(100_000, 'Document content is too large.')
      .transform((val) => sanitizeHtml(val)),
  })
  .strict();

export const pageSEOSchema = z
  .object({
    pageSlug: seoSlugSchema,
    title: z.string().trim().min(1, 'Page title is required.').max(160),
    metaDescription: z.string().trim().max(500),
    ogImage: optionalSafeImageUrl,
  })
  .strict();

export const fragranceSchema = z
  .object({
    name: z.string().trim().min(1, 'Fragrance name is required.').max(120),
    description: z.string().trim().max(2000),
    family: z.enum(FRAGRANCE_FAMILIES),
    gender: z.enum(FRAGRANCE_GENDERS),
    notesTop: z.string().trim().max(300),
    notesHeart: z.string().trim().max(300),
    notesBase: z.string().trim().max(300),
    imageUrl: optionalSafeImageUrl,
    featured: z.boolean(),
    visible: z.boolean(),
    sortOrder: z.number().int().min(0).max(10_000),
  })
  .strict();

export const faqSchema = z
  .object({
    question: z.string().trim().min(1, 'Question is required.').max(500),
    answer: z.string().trim().min(1, 'Answer is required.').max(5000),
    sortOrder: z.number().int().min(0).max(10_000),
    visible: z.boolean(),
  })
  .strict();

export const inquiryUpdateSchema = z
  .object({
    status: z.enum(INQUIRY_STATUSES).optional(),
    notes: z.string().trim().max(5000).optional(),
    read: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => data.status !== undefined || data.notes !== undefined || data.read !== undefined,
    { message: 'At least one field must be provided.' }
  );
