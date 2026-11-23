import type { Request } from 'express';
import { DeviceTypeEnum } from './enum';

export interface ParsedSessionMetadata {
  deviceId?: string;
  clientName?: string;
  clientVersion?: string;
  deviceType: DeviceTypeEnum;
  deviceBrand?: string;
  deviceModel?: string;
  browserName?: string;
  browserVersion?: string;
  browserEngine?: string;
  operatingSystem?: string;
  osVersion?: string;
  userAgent?: string;
  screenResolution?: string;
  language?: string;
  timezone?: string;
  connectionType?: string;
  ipAddress?: string;
  country?: string;
  countryCode?: string;
  state?: string;
  city?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
}

function getHeader(req: Request, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0]?.trim() || undefined;
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

function parseNumber(value?: string): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function extractIpAddress(req: Request): string | undefined {
  const forwarded = getHeader(req, 'x-forwarded-for');
  const raw = forwarded?.split(',')[0]?.trim() || req.ip || req.socket?.remoteAddress;
  if (!raw) return undefined;
  return raw.startsWith('::ffff:') ? raw.slice(7) : raw;
}

function parseDeviceInfo(ua: string): {
  deviceType: DeviceTypeEnum;
  deviceBrand?: string;
  deviceModel?: string;
} {
  if (!ua) return { deviceType: DeviceTypeEnum.UNKNOWN };
  if (/bot|crawler|spider|slurp|curl|postman|insomnia/i.test(ua)) {
    return { deviceType: DeviceTypeEnum.BOT };
  }
  if (/ipad/i.test(ua)) {
    return { deviceType: DeviceTypeEnum.TABLET, deviceBrand: 'Apple', deviceModel: 'iPad' };
  }
  if (/iphone/i.test(ua)) {
    return { deviceType: DeviceTypeEnum.MOBILE, deviceBrand: 'Apple', deviceModel: 'iPhone' };
  }
  if (/tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return { deviceType: DeviceTypeEnum.TABLET };
  }
  if (/mobile|android|blackberry|iemobile|opera mini/i.test(ua)) {
    const brand = /samsung|sm-/i.test(ua) ? 'Samsung' : /pixel/i.test(ua) ? 'Google' : /oneplus/i.test(ua) ? 'OnePlus' : /xiaomi|redmi|poco/i.test(ua) ? 'Xiaomi' : undefined;
    return { deviceType: DeviceTypeEnum.MOBILE, deviceBrand: brand };
  }
  return { deviceType: DeviceTypeEnum.DESKTOP };
}

function parseBrowserInfo(ua: string): {
  browserName?: string;
  browserVersion?: string;
  browserEngine?: string;
} {
  if (!ua) return {};

  const engine = /Gecko\/\d+/i.test(ua) ? 'Gecko' : /AppleWebKit\/[\d.]+/i.test(ua) ? (/Chrome|Edg|OPR|Chromium/i.test(ua) ? 'Blink' : 'WebKit') : undefined;

  const matchers: Array<[RegExp, string]> = [
    [/Edg\/([\d.]+)/i, 'Edge'],
    [/OPR\/([\d.]+)/i, 'Opera'],
    [/SamsungBrowser\/([\d.]+)/i, 'Samsung Internet'],
    [/Chrome\/([\d.]+)/i, 'Chrome'],
    [/Firefox\/([\d.]+)/i, 'Firefox'],
    [/Version\/([\d.]+).*Safari/i, 'Safari'],
  ];

  for (const [regex, name] of matchers) {
    const match = ua.match(regex);
    if (match) {
      return { browserName: name, browserVersion: match[1], browserEngine: engine };
    }
  }

  return { browserEngine: engine };
}

function parseOsInfo(ua: string): {
  operatingSystem?: string;
  osVersion?: string;
} {
  if (!ua) return {};

  const winMatch = ua.match(/Windows NT ([\d.]+)/i);
  if (winMatch) {
    const versionMap: Record<string, string> = {
      '10.0': '10/11',
      '6.3': '8.1',
      '6.2': '8',
      '6.1': '7',
    };
    return { operatingSystem: 'Windows', osVersion: versionMap[winMatch[1]] ?? winMatch[1] };
  }

  const androidMatch = ua.match(/Android ([\d.]+)/i);
  if (androidMatch) {
    return { operatingSystem: 'Android', osVersion: androidMatch[1] };
  }

  const iosMatch = ua.match(/OS ([\d_]+) like Mac OS X/i);
  if (iosMatch) {
    return { operatingSystem: 'iOS', osVersion: iosMatch[1].replace(/_/g, '.') };
  }

  const macMatch = ua.match(/Mac OS X ([\d_]+)/i);
  if (macMatch) {
    return { operatingSystem: 'macOS', osVersion: macMatch[1].replace(/_/g, '.') };
  }

  if (/Linux/i.test(ua)) {
    return { operatingSystem: 'Linux' };
  }

  return {};
}

/**
 * Extracts device, browser, OS, network, and proxy geolocation metadata from an Express request.
 */
export function parseSessionMetadata(req?: Request): ParsedSessionMetadata {
  if (!req) {
    return { deviceType: DeviceTypeEnum.UNKNOWN };
  }

  const userAgent = getHeader(req, 'user-agent') ?? '';
  const device = parseDeviceInfo(userAgent);
  const browser = parseBrowserInfo(userAgent);
  const os = parseOsInfo(userAgent);
  const acceptLanguage = getHeader(req, 'accept-language');

  return {
    deviceId: getHeader(req, 'x-device-id'),
    clientName: getHeader(req, 'x-client-name'),
    clientVersion: getHeader(req, 'x-client-version'),
    deviceType: device.deviceType,
    deviceBrand: device.deviceBrand,
    deviceModel: device.deviceModel,
    browserName: browser.browserName,
    browserVersion: browser.browserVersion,
    browserEngine: browser.browserEngine,
    operatingSystem: os.operatingSystem,
    osVersion: os.osVersion,
    userAgent: userAgent || undefined,
    screenResolution: getHeader(req, 'x-screen-resolution'),
    language: acceptLanguage?.split(',')[0]?.trim() || undefined,
    timezone: getHeader(req, 'x-timezone'),
    connectionType: getHeader(req, 'x-connection-type'),
    ipAddress: extractIpAddress(req),
    country: getHeader(req, 'x-country') ?? getHeader(req, 'cf-ipcountry'),
    countryCode: getHeader(req, 'cf-ipcountry') ?? getHeader(req, 'x-country-code'),
    state: getHeader(req, 'x-state'),
    city: getHeader(req, 'x-city') ?? getHeader(req, 'cf-ipcity'),
    region: getHeader(req, 'x-region'),
    latitude: parseNumber(getHeader(req, 'x-latitude') ?? getHeader(req, 'cf-iplatitude')),
    longitude: parseNumber(getHeader(req, 'x-longitude') ?? getHeader(req, 'cf-iplongitude')),
  };
}

/**
 * Converts JWT expiry strings (e.g. "365d", "24h", "60m", "3600") into milliseconds.
 */
export function parseDurationToMs(value: string, fallbackMs = 365 * 24 * 60 * 60 * 1000): number {
  const match = value.trim().match(/^(\d+)\s*([smhdy])?$/i);
  if (!match) return fallbackMs;

  const amount = Number(match[1]);
  const unit = (match[2] ?? 's').toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000,
  };

  return Number.isFinite(amount) ? amount * (multipliers[unit] ?? 1000) : fallbackMs;
}
