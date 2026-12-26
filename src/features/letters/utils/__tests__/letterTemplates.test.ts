import {
  buildLetterHtml,
  composeLetter,
  countInclusiveDays,
  escapeHtml,
  letterToPlainText,
} from '../letterTemplates';
import type { LetterDraft } from '../../types';

const baseDraft: LetterDraft = {
  type: 'leave',
  title: 'Leave Letter — Test',
  letterDate: '2026-12-26',
  recipientName: 'The Class Teacher',
  schoolName: 'Greenfield Public School',
  studentName: 'Aarav Kumar',
  gradeSection: 'Grade 2 - B',
  parentName: 'Karthik V',
  parentPhone: '+91 9876543210',
  leaveStartDate: '2026-12-28',
  leaveEndDate: '2026-12-28',
  leaveReason: 'fever and cold',
  snackDate: '2026-12-29',
  regularSnack: 'Sprouts',
  alternateSnack: 'Idli',
  snackReason: 'a mild cold and cough',
  additionalNote: '',
};

describe('letterTemplates', () => {
  it('counts inclusive leave days accurately', () => {
    expect(countInclusiveDays('2026-12-28', '2026-12-28')).toBe(1);
    expect(countInclusiveDays('2026-12-28', '2026-12-30')).toBe(3);
  });

  it('composes a single-day leave letter', () => {
    const composed = composeLetter(baseDraft);
    expect(composed.subject).toContain('Leave Application for Aarav Kumar (Grade 2 - B)');
    expect(composed.paragraphs[0]).toContain('fever and cold');
    expect(composed.signatureName).toBe('Karthik V');
  });

  it('composes a multi-day leave letter', () => {
    const composed = composeLetter({
      ...baseDraft,
      leaveStartDate: '2026-12-28',
      leaveEndDate: '2026-12-30',
    });
    expect(composed.subject).toContain('3 Days');
    expect(composed.paragraphs[0]).toContain('for 3 days');
  });

  it('composes an alternate snack request letter with both snacks', () => {
    const composed = composeLetter({ ...baseDraft, type: 'alternate_snack' });
    expect(composed.subject).toContain('Request for Alternate Snack');
    expect(composed.paragraphs[1]).toContain('Idli instead of the scheduled Sprouts');
  });

  it('escapes HTML safely in print output', () => {
    expect(escapeHtml('<script>"alert"&\'x\'</script>')).toBe(
      '&lt;script&gt;&quot;alert&quot;&amp;&#39;x&#39;&lt;/script&gt;',
    );
    const html = buildLetterHtml({
      ...baseDraft,
      studentName: 'Aarav <Test>',
    });
    expect(html).toContain('Aarav &lt;Test&gt;');
    expect(html).not.toContain('Aarav <Test>');
    expect(html).toContain('@page');
  });

  it('produces readable plain text for clipboard copy', () => {
    const text = letterToPlainText(baseDraft);
    expect(text).toContain('Subject: Leave Application');
    expect(text).toContain('Yours sincerely,');
    expect(text).toContain('Karthik V');
  });
});
