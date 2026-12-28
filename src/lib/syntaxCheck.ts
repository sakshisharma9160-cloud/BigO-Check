import type { Finding, Language } from '../../shared/types';

/** Lezer parse errors are reported as likely, never confirmed. */
export async function syntaxCheck(code: string, language: Language): Promise<Finding[]> {
  if (language === 'java') return [];
  const { parser } = language === 'python' ? await import('@lezer/python') : await import('@lezer/cpp');
  const cursor = parser.parse(code).cursor();
  do {
    if (cursor.type.isError) {
      const line = code.slice(0, cursor.from).split('\n').length;
      return [{ line, lineText: code.split('\n')[line - 1].trim(), type: 'syntax', certainty: 'likely_bug', title: 'Possible syntax error', explanation: 'The browser parser could not read the code here. The cause may be on an earlier line.', failingInput: '', fix: 'Check brackets, colons, semicolons and indentation.' }];
    }
  } while (cursor.next());
  return [];
}
