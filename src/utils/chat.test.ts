import { looksLikePhoneNumber } from './chat';

describe('looksLikePhoneNumber', () => {
  it.each([
    '508-831-5000',
    '(508) 831 5000',
    '+1 508 831 5000',
    '5088315000',
    'call 508.831.5000 ok',
  ])('flags %s', (text) => expect(looksLikePhoneNumber(text)).toBe(true));
  it.each(['See you at 4:30', 'room 204', 'around 3 pm', 'Thanks!', 'Gate 12 at 10:15'])(
    'allows %s',
    (text) => expect(looksLikePhoneNumber(text)).toBe(false),
  );
});
