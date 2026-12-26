import { Platform, StyleSheet, Text, View } from 'react-native';

import type { LetterDraft } from '../types';
import { A4_ASPECT_RATIO, composeLetter } from '../utils/letterTemplates';

const SERIF = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  web: 'Georgia, "Times New Roman", serif',
  default: 'serif',
});

type LetterSheetProps = {
  draft: LetterDraft;
  /** Target width in dp. Height scales proportionally to A4 (210 × 297). */
  width: number;
};

/**
 * Print-accurate A4 letter sheet rendered inside React Native views so it can
 * be zoomed crisply in both `ZoomablePreview` and `ImageLightboxModal`.
 */
export function LetterSheet({ draft, width }: LetterSheetProps) {
  const safeWidth = Math.max(200, width);
  const scale = safeWidth / 595; // Base typography designed at 595pt (A4 width)
  const height = safeWidth / A4_ASPECT_RATIO;
  const c = composeLetter(draft);

  const fs = (pt: number) => Math.max(5.5, pt * scale);
  const padH = 52 * scale;
  const padV = 56 * scale;
  const gap = 16 * scale;

  return (
    <View
      style={[
        styles.paper,
        {
          width: safeWidth,
          height,
          paddingHorizontal: padH,
          paddingVertical: padV,
        },
      ]}
    >
      <Text style={[styles.date, { fontSize: fs(11.5), lineHeight: fs(17), marginBottom: gap * 1.4 }]}>
        <Text style={styles.bold}>Date: </Text>
        {c.dateLine}
      </Text>

      <View style={{ marginBottom: gap * 1.4 }}>
        <Text style={[styles.text, styles.bold, { fontSize: fs(12), lineHeight: fs(18) }]}>
          To,
        </Text>
        {c.toLines.map((line, i) => (
          <Text
            key={`${line}-${i}`}
            style={[styles.text, { fontSize: fs(12), lineHeight: fs(18) }]}
          >
            {line}
          </Text>
        ))}
      </View>

      <Text
        style={[
          styles.text,
          styles.bold,
          styles.subject,
          { fontSize: fs(12), lineHeight: fs(18), marginBottom: gap * 1.4 },
        ]}
      >
        Subject: {c.subject}
      </Text>

      <Text style={[styles.text, { fontSize: fs(12), lineHeight: fs(19), marginBottom: gap }]}>
        {c.salutation}
      </Text>

      {c.paragraphs.map((p, i) => (
        <Text
          key={i}
          style={[
            styles.text,
            styles.body,
            { fontSize: fs(12), lineHeight: fs(19.5), marginBottom: gap * 0.85 },
          ]}
        >
          {p}
        </Text>
      ))}

      <Text
        style={[
          styles.text,
          {
            fontSize: fs(12),
            lineHeight: fs(18),
            marginTop: gap * 1.6,
            marginBottom: gap * 2.1,
          },
        ]}
      >
        {c.closing}
      </Text>

      <Text style={[styles.text, styles.bold, { fontSize: fs(12.2), lineHeight: fs(18) }]}>
        {c.signatureName}
      </Text>
      {c.signatureMeta.map((line, i) => (
        <Text
          key={`${line}-${i}`}
          style={[styles.meta, { fontSize: fs(10.5), lineHeight: fs(15.5) }]}
        >
          {line}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    overflow: 'hidden',
  },
  text: {
    fontFamily: SERIF,
    color: '#111827',
  },
  date: {
    fontFamily: SERIF,
    color: '#111827',
    textAlign: 'right',
  },
  bold: {
    fontWeight: '700',
  },
  subject: {
    textDecorationLine: 'underline',
  },
  body: {
    textAlign: 'left',
  },
  meta: {
    fontFamily: SERIF,
    color: '#374151',
  },
});
