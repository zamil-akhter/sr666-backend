import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { DepositStatusEnum, RegisterAsEnum, ThemePreferenceEnum } from 'src/common/helpers/enum';
import { messages } from 'src/common/helpers/messages';
import type { ServiceResponse } from 'src/modules/auth/auth.service';
import { Deposit } from 'src/schemas/deposit.schema';
import type { DepositDocument } from 'src/schemas/deposit.schema';
import { UserSession } from 'src/schemas/user-session.schema';
import type { UserSessionDocument } from 'src/schemas/user-session.schema';
import { User } from 'src/schemas/user.schema';
import type { UserDocument } from 'src/schemas/user.schema';
import type { AnalyticsRange } from './dto/user-analytics.dto';

export interface GrowthPoint {
  label: string;
  newUsers: number;
  activeUsers: number;
  cumulative: number;
}

export interface SegmentStat {
  name: string;
  value: number;
  share: number;
}

export interface FunnelStep {
  step: string;
  count: number;
  percent: number;
}

export interface UserAnalyticsOverviewData {
  range: AnalyticsRange;
  summary: {
    totalUsers: number;
    newUsersInRange: number;
    growthPct: number;
    activeUsersInRange: number;
    activeUserRate: number;
    phoneVerifiedCount: number;
    phoneVerificationRate: number;
  };
  growthSeries: GrowthPoint[];
  registrationMethods: SegmentStat[];
  themePreferences: SegmentStat[];
  funnel: FunnelStep[];
}

export interface CountryStat {
  country: string;
  code: string;
  users: number;
  share: number;
  activeRate: number;
}

export interface CityStat {
  city: string;
  country: string;
  code: string;
  users: number;
  share: number;
}

export interface UserAnalyticsGeographyData {
  totalTrackedUsers: number;
  countries: CountryStat[];
  cities: CityStat[];
}

const DAY_MS = 86_400_000;

function getRangeDays(range: AnalyticsRange): number {
  if (range === '90d') return 90;
  if (range === '30d') return 30;
  return 7;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function toShare(value: number, total: number): number {
  if (total <= 0) return 0;
  return round1((value / total) * 100);
}

function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
}

function formatMonthLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
}

/**
 * Aggregated user growth, geography, and behavioral analytics for the Admin Console.
 */
@Injectable()
export class UserAnalyticsService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(UserSession.name) private readonly sessionModel: Model<UserSessionDocument>,
    @InjectModel(Deposit.name) private readonly depositModel: Model<DepositDocument>,
  ) {}

  async getOverview(range: AnalyticsRange = '7d'): Promise<ServiceResponse<UserAnalyticsOverviewData>> {
    const days = getRangeDays(range);
    const now = new Date();
    const startDate = new Date(now.getTime() - (days - 1) * DAY_MS);
    startDate.setUTCHours(0, 0, 0, 0);
    const prevStartDate = new Date(startDate.getTime() - days * DAY_MS);

    const [
      totalUsers,
      newUsersInRange,
      prevPeriodUsers,
      phoneVerifiedCount,
      profileCompletedCount,
      pinSetCount,
      firstDepositUsers,
      registerAgg,
      themeAgg,
      activeUserIds,
      usersBeforeStart,
      recentUsers,
      recentSessions,
    ] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.userModel.countDocuments({ createdAt: { $gte: startDate } }).exec(),
      this.userModel.countDocuments({ createdAt: { $gte: prevStartDate, $lt: startDate } }).exec(),
      this.userModel.countDocuments({ isPhoneVerified: true }).exec(),
      this.userModel.countDocuments({ nickName: { $exists: true, $ne: '' }, dateOfBirth: { $exists: true } }).exec(),
      this.userModel.countDocuments({ withdrawalPassword: { $exists: true, $ne: '' } }).exec(),
      this.depositModel.distinct('userId', { status: DepositStatusEnum.APPROVED }).exec(),
      this.userModel.aggregate<{ _id: RegisterAsEnum; count: number }>([{ $group: { _id: '$registerAs', count: { $sum: 1 } } }]).exec(),
      this.userModel.aggregate<{ _id: ThemePreferenceEnum; count: number }>([{ $group: { _id: '$themePreference', count: { $sum: 1 } } }]).exec(),
      this.sessionModel.distinct('userId', { lastActiveAt: { $gte: startDate } }).exec(),
      this.userModel.countDocuments({ createdAt: { $lt: startDate } }).exec(),
      this.userModel.find({ createdAt: { $gte: startDate } }).select('createdAt').lean<{ createdAt?: Date }[]>().exec(),
      this.sessionModel.find({ lastActiveAt: { $gte: startDate } }).select('userId lastActiveAt').lean<{ userId: unknown; lastActiveAt: Date }[]>().exec(),
    ]);

    const growthSeries = this.buildGrowthSeries(range, startDate, usersBeforeStart, recentUsers, recentSessions);

    const regCounts = new Map<string, number>(registerAgg.map((r) => [r._id, r.count]));
    const phoneCount = regCounts.get(RegisterAsEnum.PHONE) ?? 0;
    const accountCount = regCounts.get(RegisterAsEnum.ACCOUNT) ?? 0;
    const registrationMethods: SegmentStat[] = [
      { name: 'Mobile Phone', value: phoneCount, share: toShare(phoneCount, totalUsers) },
      { name: 'Account ID', value: accountCount, share: toShare(accountCount, totalUsers) },
    ];

    const themeLabels: Record<ThemePreferenceEnum, string> = {
      [ThemePreferenceEnum.DARK]: 'Dark Mode',
      [ThemePreferenceEnum.LIGHT]: 'Light Mode',
      [ThemePreferenceEnum.SYSTEM]: 'System Auto',
      [ThemePreferenceEnum.SCHEDULED]: 'Scheduled',
    };
    const themeMap = new Map<string, number>(themeAgg.map((t) => [t._id ?? ThemePreferenceEnum.SYSTEM, t.count]));
    const themePreferences: SegmentStat[] = Object.values(ThemePreferenceEnum).map((mode) => {
      const value = themeMap.get(mode) ?? 0;
      return { name: themeLabels[mode], value, share: toShare(value, totalUsers) };
    });

    const firstDepositCount = firstDepositUsers.length;
    const funnel: FunnelStep[] = [
      { step: 'Registered Accounts', count: totalUsers, percent: totalUsers > 0 ? 100 : 0 },
      { step: 'Phone Verified', count: phoneVerifiedCount, percent: toShare(phoneVerifiedCount, totalUsers) },
      { step: 'Profile Completed', count: profileCompletedCount, percent: toShare(profileCompletedCount, totalUsers) },
      { step: 'Withdrawal PIN Set', count: pinSetCount, percent: toShare(pinSetCount, totalUsers) },
      { step: 'First Deposit Completed', count: firstDepositCount, percent: toShare(firstDepositCount, totalUsers) },
    ];

    const activeUsersInRange = activeUserIds.length;
    const growthPct = prevPeriodUsers > 0 ? round1(((newUsersInRange - prevPeriodUsers) / prevPeriodUsers) * 100) : newUsersInRange > 0 ? 100 : 0;

    return {
      success: true,
      message: messages.USER_ANALYTICS_FETCHED_SUCCESSFULLY,
      data: {
        range,
        summary: {
          totalUsers,
          newUsersInRange,
          growthPct,
          activeUsersInRange,
          activeUserRate: toShare(activeUsersInRange, totalUsers),
          phoneVerifiedCount,
          phoneVerificationRate: toShare(phoneVerifiedCount, totalUsers),
        },
        growthSeries,
        registrationMethods,
        themePreferences,
        funnel,
      },
    };
  }

  async getGeography(countryFilter = 'ALL'): Promise<ServiceResponse<UserAnalyticsGeographyData>> {
    const normalizedCountry = countryFilter.trim().toUpperCase();
    const activeCutoff = new Date(Date.now() - 30 * DAY_MS);

    // Pick each user's most recent session so geo counts reflect unique users rather than raw logins.
    const latestSessions = await this.sessionModel
      .aggregate<{
        country?: string;
        countryCode?: string;
        city?: string;
        lastActiveAt?: Date;
      }>([
        { $sort: { lastActiveAt: -1 } },
        {
          $group: {
            _id: '$userId',
            country: { $first: '$country' },
            countryCode: { $first: '$countryCode' },
            city: { $first: '$city' },
            lastActiveAt: { $first: '$lastActiveAt' },
          },
        },
      ])
      .exec();

    const totalTrackedUsers = latestSessions.length;
    const countryMap = new Map<string, { country: string; code: string; users: number; active: number }>();
    const cityMap = new Map<string, { city: string; country: string; code: string; users: number }>();

    for (const s of latestSessions) {
      const countryName = s.country?.trim() || 'Unknown';
      const code = s.countryCode?.trim().toUpperCase() || 'UNK';
      const cityName = s.city?.trim() || 'Unknown';
      const isActive = s.lastActiveAt ? new Date(s.lastActiveAt).getTime() >= activeCutoff.getTime() : false;

      const cEntry = countryMap.get(code) ?? { country: countryName, code, users: 0, active: 0 };
      cEntry.users += 1;
      if (isActive) cEntry.active += 1;
      countryMap.set(code, cEntry);

      if (normalizedCountry === 'ALL' || !normalizedCountry || normalizedCountry === code) {
        const cityKey = `${code}:${cityName.toLowerCase()}`;
        const cityEntry = cityMap.get(cityKey) ?? { city: cityName, country: countryName, code, users: 0 };
        cityEntry.users += 1;
        cityMap.set(cityKey, cityEntry);
      }
    }

    const countries: CountryStat[] = [...countryMap.values()]
      .sort((a, b) => b.users - a.users)
      .slice(0, 12)
      .map((entry) => ({
        country: entry.country,
        code: entry.code,
        users: entry.users,
        share: toShare(entry.users, totalTrackedUsers),
        activeRate: toShare(entry.active, entry.users),
      }));

    const cities: CityStat[] = [...cityMap.values()]
      .sort((a, b) => b.users - a.users)
      .slice(0, 12)
      .map((entry) => ({
        city: entry.city,
        country: entry.country,
        code: entry.code,
        users: entry.users,
        share: toShare(entry.users, totalTrackedUsers),
      }));

    return {
      success: true,
      message: messages.USER_ANALYTICS_FETCHED_SUCCESSFULLY,
      data: {
        totalTrackedUsers,
        countries,
        cities,
      },
    };
  }

  private buildGrowthSeries(
    range: AnalyticsRange,
    startDate: Date,
    usersBeforeStart: number,
    recentUsers: { createdAt?: Date }[],
    recentSessions: { userId: unknown; lastActiveAt: Date }[],
  ): GrowthPoint[] {
    const bucketDefs: { key: string; label: string; start: number; end: number }[] = [];

    if (range === '7d') {
      for (let i = 0; i < 7; i++) {
        const start = startDate.getTime() + i * DAY_MS;
        bucketDefs.push({ key: `d-${i}`, label: formatDayLabel(new Date(start)), start, end: start + DAY_MS });
      }
    } else if (range === '30d') {
      const bucketCount = 5;
      const stepMs = 6 * DAY_MS;
      for (let i = 0; i < bucketCount; i++) {
        const start = startDate.getTime() + i * stepMs;
        bucketDefs.push({ key: `w-${i}`, label: formatDayLabel(new Date(start)), start, end: start + stepMs });
      }
    } else {
      const bucketCount = 3;
      const stepMs = 30 * DAY_MS;
      for (let i = 0; i < bucketCount; i++) {
        const start = startDate.getTime() + i * stepMs;
        bucketDefs.push({ key: `m-${i}`, label: formatMonthLabel(new Date(start)), start, end: start + stepMs });
      }
    }

    let cumulative = usersBeforeStart;
    return bucketDefs.map((bucket) => {
      const newUsers = recentUsers.filter((u) => {
        const ts = u.createdAt ? new Date(u.createdAt).getTime() : 0;
        return ts >= bucket.start && ts < bucket.end;
      }).length;

      const activeSet = new Set<string>();
      for (const session of recentSessions) {
        const ts = new Date(session.lastActiveAt).getTime();
        if (ts >= bucket.start && ts < bucket.end) {
          activeSet.add(String(session.userId));
        }
      }

      cumulative += newUsers;
      return {
        label: bucket.label,
        newUsers,
        activeUsers: activeSet.size,
        cumulative,
      };
    });
  }
}
