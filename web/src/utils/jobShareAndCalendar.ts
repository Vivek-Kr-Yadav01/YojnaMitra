import type { JobEvaluationResult, JobPosting } from '../domain/jobTypes';
import type { AppLanguage } from '../domain/types';

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

/**
 * Generates and downloads an RFC-5545 .ics calendar reminder for a job's application last date.
 */
export function downloadJobDeadlineIcs(job: JobPosting, lang: AppLanguage): void {
  if (!job.last_date) return;
  const title = lang === 'hi' && job.title.hi ? job.title.hi : job.title.en;
  const dtStart = `${toIcsDate(job.last_date)}T090000`;
  const dtEnd = `${toIcsDate(job.last_date)}T100000`;
  const uid = `${job.id}@yojanamitra.github.io`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const shareUrl = buildJobShareUrl(job.id);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YojanaMitra//Job Deadline Reminder//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
    `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
    `SUMMARY:${escapeIcsText(`Last Date: ${title}`)}`,
    `DESCRIPTION:${escapeIcsText(`${job.organisation} — Official URL: ${job.official_apply_url || job.official_notification_url}\nDetails: ${shareUrl}`)}`,
    `URL:${job.official_apply_url || job.official_notification_url}`,
    'BEGIN:VALARM',
    'TRIGGER:-P3D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`3 days left to apply: ${title}`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `${job.id}-deadline.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

/**
 * Builds the canonical deep link URL for sharing a specific job posting.
 */
export function buildJobShareUrl(jobId: string): string {
  if (typeof window === 'undefined') {
    return `https://vivek-kr-yadav01.github.io/YojnaMitra/?job=${encodeURIComponent(jobId)}`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('job', jobId);
  return url.toString();
}

/**
 * Builds a WhatsApp share link containing job summary, deadline, official URL, and deep link.
 */
export function buildWhatsAppShareUrl(
  job: JobPosting,
  evaluation: JobEvaluationResult | undefined,
  lang: AppLanguage
): string {
  const title = lang === 'hi' && job.title.hi ? job.title.hi : job.title.en;
  const link = buildJobShareUrl(job.id);
  const feeNote =
    evaluation?.userFeeInr != null
      ? lang === 'hi'
        ? ` | शुल्क: ₹${evaluation.userFeeInr}`
        : ` | Fee: ₹${evaluation.userFeeInr}`
      : '';
  const text =
    lang === 'hi'
      ? `*${title}* (${job.organisation})\nअंतिम तिथि: ${job.last_date ?? 'आधिकारिक सूचना देखें'}${feeNote}\nआधिकारिक लिंक: ${job.official_notification_url}\nयोजनामित्र पर पात्रता जाँचें: ${link}`
      : `*${title}* (${job.organisation})\nLast Date: ${job.last_date ?? 'See official notice'}${feeNote}\nOfficial Link: ${job.official_notification_url}\nCheck your eligibility on YojanaMitra: ${link}`;

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Builds a pre-filled GitHub Issue link to report wrong or expired job notifications.
 */
export function buildReportIssueUrl(job: JobPosting, lang: AppLanguage): string {
  const title = `[Job Report] ${job.title.en} (${job.id})`;
  const body =
    lang === 'hi'
      ? `**Job ID:** ${job.id}\n**Organisation:** ${job.organisation}\n**Source URL:** ${job.official_notification_url}\n**Last Date listed:** ${job.last_date ?? 'N/A'}\n\n**समस्या का विवरण (गलत जानकारी / लिंक टूटा / भर्ती समाप्त):**\n`
      : `**Job ID:** ${job.id}\n**Organisation:** ${job.organisation}\n**Source URL:** ${job.official_notification_url}\n**Last Date listed:** ${job.last_date ?? 'N/A'}\n\n**What needs to be corrected or archived?**\n`;
  const params = new URLSearchParams({
    title,
    labels: 'job-report',
    body
  });
  return `https://github.com/Vivek-Kr-Yadav01/YojnaMitra/issues/new?${params.toString()}`;
}

/**
 * Updates browser document title and Open Graph tags dynamically for shareable job deep links.
 */
export function updateJobDocumentMeta(job: JobPosting | null, lang: AppLanguage): void {
  if (typeof document === 'undefined') return;
  if (!job) {
    document.title = 'YojanaMitra — योजनामित्र | Indian Schemes, Scholarships & Jobs';
    return;
  }
  const title = lang === 'hi' && job.title.hi ? job.title.hi : job.title.en;
  const fullTitle = `${title} — ${job.organisation} | YojanaMitra`;
  document.title = fullTitle;
  const desc = `${job.organisation}: ${job.vacancies ?? 'Multiple'} vacancies. Last date: ${job.last_date ?? 'Check official notice'}. Check personalised eligibility in browser.`;

  const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };

  setMeta('name', 'description', desc);
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', buildJobShareUrl(job.id));
}
