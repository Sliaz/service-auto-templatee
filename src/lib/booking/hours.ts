import type { OpeningHoursDay, Weekday } from "@/types/content";
import type { BookingRecord, SlotAvailability } from "./types";

export const SHOP_TIMEZONE = "Europe/Bucharest";

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  mon: "Luni",
  tue: "Marți",
  wed: "Miercuri",
  thu: "Joi",
  fri: "Vineri",
  sat: "Sâmbătă",
  sun: "Duminică",
};

export const WEEKDAY_SHORT_LABELS: Record<Weekday, string> = {
  mon: "Lun",
  tue: "Mar",
  wed: "Mie",
  thu: "Joi",
  fri: "Vin",
  sat: "Sâm",
  sun: "Dum",
};

const WEEKDAY_ORDER: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

const INTL_TO_WEEKDAY: Record<string, Weekday> = {
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
  Sun: "sun",
};

export interface BucharestNow {
  date: string; // YYYY-MM-DD
  weekday: Weekday;
  minutesSinceMidnight: number;
}

export function getBucharestNow(now: Date = new Date()): BucharestNow {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SHOP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map = new Map(parts.map((part) => [part.type, part.value]));
  const year = map.get("year") ?? "2026";
  const month = map.get("month") ?? "01";
  const day = map.get("day") ?? "01";
  const weekday = INTL_TO_WEEKDAY[map.get("weekday") ?? "Mon"] ?? "mon";
  const hour = Number.parseInt(map.get("hour") ?? "0", 10) % 24;
  const minute = Number.parseInt(map.get("minute") ?? "0", 10);

  return {
    date: `${year}-${month}-${day}`,
    weekday,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map((part) => Number.parseInt(part, 10));
  return h * 60 + m;
}

export function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getWeekdayForIsoDate(isoDate: string): Weekday {
  const [y, m, d] = isoDate.split("-").map((part) => Number.parseInt(part, 10));
  const utc = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const jsDay = utc.getUTCDay(); // 0 = Sun, 1 = Mon...
  return jsDay === 0 ? "sun" : WEEKDAY_ORDER[jsDay - 1];
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map((part) => Number.parseInt(part, 10));
  const utc = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  const yyyy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function formatIsoDateShortRo(isoDate: string): { weekdayShort: string; dayMonth: string } {
  const weekday = getWeekdayForIsoDate(isoDate);
  const [, m, d] = isoDate.split("-");
  return {
    weekdayShort: WEEKDAY_SHORT_LABELS[weekday],
    dayMonth: `${d}.${m}`,
  };
}

export interface OpenStatus {
  isOpen: boolean;
  today: Weekday;
  todayHours: string;
  headline: string;
  detail: string;
}

export function getOpenStatus(openingHours: OpeningHoursDay[], now: Date = new Date()): OpenStatus {
  const current = getBucharestNow(now);
  const byDay = new Map(openingHours.map((entry) => [entry.day, entry]));
  const todayEntry = byDay.get(current.weekday);

  const todayHours =
    todayEntry && !todayEntry.closed && todayEntry.open && todayEntry.close
      ? `${todayEntry.open}–${todayEntry.close}`
      : "Închis";

  if (todayEntry && !todayEntry.closed && todayEntry.open && todayEntry.close) {
    const openMin = parseTimeToMinutes(todayEntry.open);
    const closeMin = parseTimeToMinutes(todayEntry.close);

    if (current.minutesSinceMidnight >= openMin && current.minutesSinceMidnight < closeMin) {
      return {
        isOpen: true,
        today: current.weekday,
        todayHours,
        headline: "Deschis acum",
        detail: `azi până la ${todayEntry.close}`,
      };
    }

    if (current.minutesSinceMidnight < openMin) {
      return {
        isOpen: false,
        today: current.weekday,
        todayHours,
        headline: "Închis acum",
        detail: `deschidem azi la ${todayEntry.open}`,
      };
    }
  }

  // Find next open day
  const startIdx = WEEKDAY_ORDER.indexOf(current.weekday);
  for (let offset = 1; offset <= 7; offset += 1) {
    const nextDay = WEEKDAY_ORDER[(startIdx + offset) % 7];
    const nextEntry = byDay.get(nextDay);
    if (nextEntry && !nextEntry.closed && nextEntry.open) {
      const dayLabel = offset === 1 ? "mâine" : WEEKDAY_LABELS[nextDay].toLowerCase();
      return {
        isOpen: false,
        today: current.weekday,
        todayHours,
        headline: "Închis acum",
        detail: `deschidem ${dayLabel} la ${nextEntry.open}`,
      };
    }
  }

  return {
    isOpen: false,
    today: current.weekday,
    todayHours,
    headline: "Închis",
    detail: "verifică programul",
  };
}

export function getBookableDates(
  openingHours: OpeningHoursDay[],
  daysAhead: number,
  now: Date = new Date(),
): Array<{ date: string; weekday: Weekday; label: string; isToday: boolean }> {
  const current = getBucharestNow(now);
  const byDay = new Map(openingHours.map((entry) => [entry.day, entry]));
  const results: Array<{ date: string; weekday: Weekday; label: string; isToday: boolean }> = [];

  for (let offset = 0; offset <= daysAhead; offset += 1) {
    const date = addDaysToIsoDate(current.date, offset);
    const weekday = getWeekdayForIsoDate(date);
    const entry = byDay.get(weekday);
    if (!entry || entry.closed || !entry.open || !entry.close) continue;

    // Skip today if it's already too close to closing time (< 45 min left)
    if (offset === 0) {
      const closeMin = parseTimeToMinutes(entry.close);
      if (current.minutesSinceMidnight + 45 >= closeMin) continue;
    }

    const short = formatIsoDateShortRo(date);
    results.push({
      date,
      weekday,
      label: offset === 0 ? `Azi, ${short.dayMonth}` : `${short.weekdayShort}, ${short.dayMonth}`,
      isToday: offset === 0,
    });
  }

  return results;
}

export function computeAvailableSlots(params: {
  date: string;
  openingHours: OpeningHoursDay[];
  bays: number;
  slotStepMinutes: number;
  durationMinutes: number;
  existingBookings: BookingRecord[];
  now?: Date;
}): SlotAvailability[] {
  const { date, openingHours, bays, slotStepMinutes, durationMinutes, existingBookings, now = new Date() } = params;
  const weekday = getWeekdayForIsoDate(date);
  const entry = openingHours.find((item) => item.day === weekday);

  if (!entry || entry.closed || !entry.open || !entry.close) {
    return [];
  }

  const openMin = parseTimeToMinutes(entry.open);
  const closeMin = parseTimeToMinutes(entry.close);
  const current = getBucharestNow(now);
  const minStartToday = current.date === date ? current.minutesSinceMidnight + 30 : -1;

  const activeBookings = existingBookings
    .filter((booking) => booking.status !== "cancelled" && booking.kind === "slot" && booking.startTime)
    .map((booking) => {
      const start = parseTimeToMinutes(booking.startTime as string);
      return { start, end: start + booking.durationMinutes };
    });

  const slots: SlotAvailability[] = [];
  for (let start = openMin; start + durationMinutes <= closeMin; start += slotStepMinutes) {
    if (start < minStartToday) continue;

    const end = start + durationMinutes;
    let peakOccupancy = 0;

    // Check occupancy at every 15-min slice inside [start, end)
    for (let t = start; t < end; t += 15) {
      let overlapping = 0;
      for (const b of activeBookings) {
        if (b.start <= t && t < b.end) {
          overlapping += 1;
        }
      }
      if (overlapping > peakOccupancy) {
        peakOccupancy = overlapping;
      }
    }

    const remainingBays = Math.max(0, bays - peakOccupancy);
    slots.push({
      time: formatMinutesToTime(start),
      available: remainingBays > 0,
      remainingBays,
    });
  }

  return slots;
}
