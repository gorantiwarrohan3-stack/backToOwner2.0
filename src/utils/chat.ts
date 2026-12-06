/**
 * True when the text looks like a phone number: a run of digits and separators holding
 * 7 or more digits. Times ("4:30"), rooms ("room 204") and "3 pm" stay below that.
 */
export function looksLikePhoneNumber(text: string): boolean {
  const runs = text.match(/\+?[\d][\d\s().-]*/g) ?? [];
  return runs.some((run) => run.replace(/\D/g, '').length >= 7);
}

export const PHONE_NOTE = 'For your safety, keep contact details in the app.';
