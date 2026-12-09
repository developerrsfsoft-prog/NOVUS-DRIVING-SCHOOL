import crypto from 'node:crypto';
import { z } from 'zod';

export function sanitizeText(val) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, (ch) => (ch === '<' ? '&lt;' : '&gt;'))
    .trim();
}

export function sanitizeRichHtml(val) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

export function hashIp(ip) {
  return crypto.createHash('sha256').update(String(ip || 'unknown')).digest('hex').slice(0, 16);
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371.0088;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
}

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(30),
  interested_service: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(8, 'Please include a short message (at least 8 characters)').max(2500),
  source_page: z.string().trim().max(200).optional().default('/contact'),
  website_hp: z.string().optional().default(''), // honeypot
});

export const bookingSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid UK phone or WhatsApp number').max(30),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  lesson_type: z.string().trim().min(2, 'Please select a preferred lesson type').max(120),
  preferred_date: z.string().trim().max(40).optional().default(''),
  preferred_time: z.string().trim().max(60).optional().default(''),
  pickup_location: z.string().trim().min(2, 'Please enter your pickup location or postcode').max(160),
  additional_info: z.string().trim().max(2500).optional().default(''),
  source_page: z.string().trim().max(200).optional().default('/book-lessons'),
  website_hp: z.string().optional().default(''), // honeypot
});
