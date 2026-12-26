import type { SchoolProfile } from '@core/store/settingsSlice';
import type { LetterDraft, LetterType } from '../types';

export const A4_ASPECT_RATIO = 210 / 297;

export const LEAVE_REASON_PRESETS = [
  'fever and cold',
  'a mild stomach upset',
  'a family function',
  'a scheduled medical appointment',
  'personal family work',
  'travelling out of station',
] as const;

export const SNACK_REASON_PRESETS = [
  'a mild cold and cough',
  'a temporary stomach sensitivity',
  'dietary preference for the day',
  'medical advice from the pediatrician',
  'family religious observance',
  'unavailability of the scheduled item at home',
] as const;

export const ALTERNATE_SNACK_SUGGESTIONS = [
  'Idli',
  'Fresh Fruits (Apple / Banana)',
  'Vegetable Sandwich',
  'Upma',
  'Boiled Corn',
  'Plain Biscuit & Milk',
] as const;

export function toIsoDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return toIsoDate();
  const copy = new Date(parsed);
  copy.setDate(copy.getDate() + days);
  return toIsoDate(copy);
}

export function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatLongDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso || '____';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatWeekday(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return '';
  return date.toLocaleDateString('en-IN', { weekday: 'long' });
}

export function countInclusiveDays(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) return 1;
  const diffMs = end.getTime() - start.getTime();
  const days = Math.floor(diffMs / 86_400_000) + 1;
  return days >= 1 ? days : 1;
}

export function buildDefaultDraft(
  type: LetterType,
  profile: SchoolProfile,
): LetterDraft {
  const today = toIsoDate();
  const tomorrow = addDaysIso(today, 1);
  return {
    type,
    title:
      type === 'leave'
        ? `Leave Letter — ${formatLongDate(tomorrow)}`
        : `Alternate Snack — ${formatLongDate(tomorrow)}`,
    letterDate: today,
    recipientName: profile.recipientName || 'The Class Teacher',
    schoolName: profile.schoolName || '',
    studentName: profile.studentName || '',
    gradeSection: profile.gradeSection || '',
    parentName: profile.parentName || '',
    parentPhone: profile.parentPhone || '',
    leaveStartDate: tomorrow,
    leaveEndDate: tomorrow,
    leaveReason: 'fever and cold',
    snackDate: tomorrow,
    regularSnack: '',
    alternateSnack: '',
    snackReason: 'a mild cold and cough',
    additionalNote: '',
  };
}

export type ComposedLetter = {
  dateLine: string;
  toLines: string[];
  subject: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signatureName: string;
  signatureMeta: string[];
};

export function composeLetter(draft: LetterDraft): ComposedLetter {
  const student = draft.studentName.trim() || '[Student Name]';
  const grade = draft.gradeSection.trim() || '[Class / Section]';
  const recipient = draft.recipientName.trim() || 'The Class Teacher';
  const school = draft.schoolName.trim() || '[School Name]';
  const parent = draft.parentName.trim() || '[Parent / Guardian Name]';
  const phone = draft.parentPhone.trim();
  const dateLine = formatLongDate(draft.letterDate);

  const toLines = [recipient, school];
  const signatureMeta = [`Parent / Guardian of ${student} (${grade})`];
  if (phone) signatureMeta.push(`Contact: ${phone}`);

  if (draft.type === 'leave') {
    const startIso = draft.leaveStartDate || draft.letterDate;
    const endIso = draft.leaveEndDate || startIso;
    const days = countInclusiveDays(startIso, endIso);
    const reason = draft.leaveReason.trim() || 'personal reasons';
    const isSingleDay = days === 1 || startIso === endIso;
    const rangePhrase = isSingleDay
      ? `on ${formatLongDate(startIso)} (${formatWeekday(startIso) || 'school day'})`
      : `for ${days} days from ${formatLongDate(startIso)} to ${formatLongDate(endIso)}`;

    const subject = isSingleDay
      ? `Leave Application for ${student} (${grade}) on ${formatLongDate(startIso)}`
      : `Leave Application for ${student} (${grade}) — ${days} Days`;

    const paragraphs = [
      `I am writing to inform you that my child, ${student}, studying in ${grade}, will not be able to attend school ${rangePhrase} due to ${reason}.`,
      `I kindly request you to grant ${isSingleDay ? 'one day of leave' : `${days} days of leave`} and excuse ${student}'s absence for the mentioned ${isSingleDay ? 'day' : 'period'}. We will ensure that any classwork or homework missed during this time is completed promptly upon return.`,
    ];

    if (draft.additionalNote.trim()) {
      paragraphs.push(draft.additionalNote.trim());
    }

    paragraphs.push(
      'Thank you for your understanding and continued support.',
    );

    return {
      dateLine,
      toLines,
      subject,
      salutation: 'Respected Sir / Madam,',
      paragraphs,
      closing: 'Yours sincerely,',
      signatureName: parent,
      signatureMeta,
    };
  }

  // Alternate snack request letter
  const snackIso = draft.snackDate || draft.letterDate;
  const snackDateStr = formatLongDate(snackIso);
  const snackDayStr = formatWeekday(snackIso);
  const regular = draft.regularSnack.trim();
  const alternate = draft.alternateSnack.trim() || '[Alternate Snack]';
  const snackReason = draft.snackReason.trim() || 'personal reasons';

  const dateWithDay = snackDayStr ? `${snackDateStr} (${snackDayStr})` : snackDateStr;
  const snackComparison = regular
    ? `${alternate} instead of the scheduled ${regular}`
    : `${alternate} as an alternate snack`;

  const subject = `Request for Alternate Snack on ${snackDateStr} — ${student} (${grade})`;

  const paragraphs = [
    `I am writing to kindly request your permission to send an alternate snack for my child, ${student}, studying in ${grade}, on ${dateWithDay}.`,
    `Due to ${snackReason}, I will be packing ${snackComparison} for that day. I assure you that it will be healthy, clean, and easy for ${student} to have during the snack break.`,
  ];

  if (draft.additionalNote.trim()) {
    paragraphs.push(draft.additionalNote.trim());
  }

  paragraphs.push(
    'Thank you for your kind consideration and cooperation.',
  );

  return {
    dateLine,
    toLines,
    subject,
    salutation: 'Respected Sir / Madam,',
    paragraphs,
    closing: 'Yours sincerely,',
    signatureName: parent,
    signatureMeta,
  };
}

export function letterToPlainText(draft: LetterDraft): string {
  const c = composeLetter(draft);
  return [
    `Date: ${c.dateLine}`,
    '',
    'To,',
    ...c.toLines,
    '',
    `Subject: ${c.subject}`,
    '',
    c.salutation,
    '',
    ...c.paragraphs.flatMap((p) => [p, '']),
    c.closing,
    '',
    c.signatureName,
    ...c.signatureMeta,
  ].join('\n');
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildLetterHtml(draft: LetterDraft): string {
  const c = composeLetter(draft);
  const toHtml = c.toLines.map((line) => `<div>${escapeHtml(line)}</div>`).join('\n');
  const bodyHtml = c.paragraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('\n');
  const metaHtml = c.signatureMeta
    .map((line) => `<div class="sig-meta">${escapeHtml(line)}</div>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(draft.title || c.subject)}</title>
  <style>
    @page {
      size: A4;
      margin: 22mm 20mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 13pt;
      line-height: 1.65;
      color: #111827;
      background: #ffffff;
    }
    .sheet {
      max-width: 170mm;
      margin: 0 auto;
    }
    .date-row {
      text-align: right;
      margin-bottom: 24px;
      font-size: 12pt;
    }
    .to-block {
      margin-bottom: 24px;
    }
    .to-label {
      font-weight: bold;
      margin-bottom: 2px;
    }
    .subject {
      font-weight: bold;
      text-decoration: underline;
      text-underline-offset: 3px;
      margin-bottom: 24px;
    }
    .salutation {
      margin-bottom: 14px;
    }
    p {
      margin: 0 0 14px 0;
      text-align: justify;
    }
    .closing {
      margin-top: 32px;
      margin-bottom: 36px;
    }
    .sig-name {
      font-weight: bold;
      font-size: 12.5pt;
    }
    .sig-meta {
      font-size: 11pt;
      color: #374151;
    }
    @media print {
      body { background: #ffffff; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="date-row"><strong>Date:</strong> ${escapeHtml(c.dateLine)}</div>
    <div class="to-block">
      <div class="to-label">To,</div>
      ${toHtml}
    </div>
    <div class="subject">Subject: ${escapeHtml(c.subject)}</div>
    <div class="salutation">${escapeHtml(c.salutation)}</div>
    ${bodyHtml}
    <div class="closing">${escapeHtml(c.closing)}</div>
    <div class="sig-name">${escapeHtml(c.signatureName)}</div>
    ${metaHtml}
  </div>
</body>
</html>`;
}
