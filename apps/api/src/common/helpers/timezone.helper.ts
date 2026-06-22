export class TimezoneHelper {
  /**
   * Convert local time and timezone into UTC Date
   */
  static convertToUtc(dateTimeStr: string, timezone: string): Date {
    const localDate = new Date(dateTimeStr);
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: false
    });
    
    const parts = formatter.formatToParts(localDate);
    const partMap = new Map(parts.map(p => [p.type, p.value]));
    
    const formattedStr = `${partMap.get("year")}-${partMap.get("month")}-${partMap.get("day")} ${partMap.get("hour")}:${partMap.get("minute")}:${partMap.get("second")}`;
    const diff = localDate.getTime() - new Date(formattedStr).getTime();
    return new Date(localDate.getTime() + diff);
  }

  /**
   * Get current offset string (e.g. +07:00, -05:00) for a given timezone
   */
  static getTimezoneOffsetString(timezone: string, date: Date = new Date()): string {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "longOffset"
    });
    const parts = formatter.formatToParts(date);
    const offsetPart = parts.find(p => p.type === "timeZoneName");
    return offsetPart ? offsetPart.value : "UTC";
  }
}
