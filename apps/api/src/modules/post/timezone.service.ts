import { Injectable, BadRequestException } from "@nestjs/common";

@Injectable()
export class TimezoneService {
  /**
   * Convert a timezone-naive local date-time string to a UTC Date object.
   * e.g., localTimeStr = "2026-06-20T15:00:00", timezone = "Asia/Jakarta"
   * returns Date object representing 2026-06-20T08:00:00.000Z
   */
  convertToUtc(localTimeStr: string, timezone: string): Date {
    try {
      const matches = localTimeStr.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/);
      if (!matches) {
        throw new BadRequestException("Invalid date format. Expected YYYY-MM-DDTHH:mm");
      }
      const [_, year, month, day, hour, minute, second = "00"] = matches;

      const tempUtcDate = new Date(Date.UTC(
        parseInt(year, 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
        parseInt(hour, 10),
        parseInt(minute, 10),
        parseInt(second, 10)
      ));

      const offsetMinutes = this.getTimezoneOffset(timezone, tempUtcDate);
      return new Date(tempUtcDate.getTime() - offsetMinutes * 60 * 1000);
    } catch (err: any) {
      throw new BadRequestException(err.message || "Failed to convert timezone");
    }
  }

  /**
   * Convert a UTC Date object to a timezone-specific local date-time string.
   */
  convertToLocal(utcDate: Date, timezone: string): string {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(utcDate);
    const p = parts.reduce((acc, part) => ({ ...acc, [part.type]: part.value }), {} as any);
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
  }

  /**
   * Get the UTC offset in minutes for a timezone at a specific Date.
   */
  getTimezoneOffset(timezone: string, date: Date): number {
    const utcParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
    }).formatToParts(date);

    const tzParts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false,
    }).formatToParts(date);

    const getVal = (parts: Intl.DateTimeFormatPart[], type: string) => {
      const part = parts.find(p => p.type === type);
      return part ? parseInt(part.value, 10) : 0;
    };

    const hourUtc = getVal(utcParts, "hour");
    const hourTz = getVal(tzParts, "hour");

    const utcTime = Date.UTC(
      getVal(utcParts, "year"),
      getVal(utcParts, "month") - 1,
      getVal(utcParts, "day"),
      hourUtc === 24 ? 0 : hourUtc,
      getVal(utcParts, "minute"),
      getVal(utcParts, "second")
    );

    const tzTime = Date.UTC(
      getVal(tzParts, "year"),
      getVal(tzParts, "month") - 1,
      getVal(tzParts, "day"),
      hourTz === 24 ? 0 : hourTz,
      getVal(tzParts, "minute"),
      getVal(tzParts, "second")
    );

    return (tzTime - utcTime) / 60000;
  }

  getPreviews(utcDate: Date, timezone: string) {
    const localStr = this.convertToLocal(utcDate, timezone);
    return {
      timezone,
      utcPreview: utcDate.toISOString(),
      localPreview: localStr.replace("T", " "),
    };
  }
}
