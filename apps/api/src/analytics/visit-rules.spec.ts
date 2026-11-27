import { deviceOf, isBot, trafficSource } from './visit-rules.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-A146M) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36';

describe('visit rules', () => {
  it('classifies the traffic source from utm tags or the referring site', () => {
    expect(trafficSource(null, null, 'modaflow.bo')).toBe('DIRECT');
    expect(trafficSource('https://modaflow.bo/otra', null, 'modaflow.bo')).toBe('DIRECT');
    expect(trafficSource('https://l.instagram.com/', null, 'modaflow.bo')).toBe('INSTAGRAM');
    expect(trafficSource('https://m.facebook.com/', null, null)).toBe('FACEBOOK');
    expect(trafficSource('https://www.google.com/', null, null)).toBe('GOOGLE');
    expect(trafficSource(null, 'whatsapp', null)).toBe('WHATSAPP');
    expect(trafficSource('https://www.google.com/', 'tiktok', null)).toBe('TIKTOK');
    expect(trafficSource('https://blog.ejemplo.com/', null, null)).toBe('OTHER');
    expect(trafficSource('no es url', null, null)).toBe('DIRECT');
  });

  it('detects the device', () => {
    expect(deviceOf(IPHONE)).toBe('MOBILE');
    expect(deviceOf(ANDROID)).toBe('MOBILE');
    expect(deviceOf(IPAD)).toBe('TABLET');
    expect(deviceOf(DESKTOP)).toBe('DESKTOP');
  });

  it('ignores crawlers and link previews', () => {
    expect(isBot('Googlebot/2.1 (+http://www.google.com/bot.html)')).toBe(true);
    expect(isBot('WhatsApp/2.23.20.0 A')).toBe(true);
    expect(isBot('facebookexternalhit/1.1')).toBe(true);
    expect(isBot(null)).toBe(true);
    expect(isBot(IPHONE)).toBe(false);
  });
});
