import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { LetterDraft } from '../types';
import { buildLetterHtml } from '../utils/letterTemplates';

/**
 * Prints a formatted A4 letter.
 * On web, injects the HTML into a hidden iframe so the browser print dialog
 * renders ONLY the clean letter sheet instead of the app shell.
 */
export async function printLetter(draft: LetterDraft): Promise<void> {
  const html = buildLetterHtml(draft);

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    await new Promise<void>((resolve, reject) => {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.setAttribute('aria-hidden', 'true');

      const cleanup = () => {
        setTimeout(() => {
          iframe.remove();
        }, 1000);
      };

      iframe.onload = () => {
        try {
          const win = iframe.contentWindow;
          if (!win) {
            cleanup();
            reject(new Error('Could not open print preview window.'));
            return;
          }
          win.focus();
          win.print();
          cleanup();
          resolve();
        } catch (err) {
          cleanup();
          reject(err);
        }
      };

      document.body.appendChild(iframe);
      iframe.srcdoc = html;
    });
    return;
  }

  await Print.printAsync({ html });
}

/**
 * Exports the letter as a PDF and opens the native share sheet.
 * On web, falls back to the browser print dialog (Save as PDF).
 */
export async function shareLetterPdf(draft: LetterDraft): Promise<void> {
  if (Platform.OS === 'web') {
    await printLetter(draft);
    return;
  }

  const html = buildLetterHtml(draft);
  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: draft.title || 'Share School Letter',
      UTI: 'com.adobe.pdf',
    });
  } else {
    await Print.printAsync({ uri });
  }
}
