export const STORE_TIME_ZONE = 'Asia/Bangkok';

const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: STORE_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getBangkokDateKey(date: Date) {
  const parts = dateKeyFormatter.formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function addDaysToDateKey(dateKey: string, amount: number) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function getBangkokDayStart(dateKey: string) {
  return new Date(`${dateKey}T00:00:00+07:00`);
}

export function getBangkokWeekRange(reference = new Date()) {
  const todayKey = getBangkokDateKey(reference);
  const weekday = new Date(`${todayKey}T00:00:00.000Z`).getUTCDay();
  const daysSinceMonday = weekday === 0 ? 6 : weekday - 1;
  const mondayKey = addDaysToDateKey(todayKey, -daysSinceMonday);
  const nextMondayKey = addDaysToDateKey(mondayKey, 7);

  return {
    mondayKey,
    nextMondayKey,
    start: getBangkokDayStart(mondayKey),
    end: getBangkokDayStart(nextMondayKey),
  };
}

export function normalizeReportMonth(value?: string | string[]) {
  const requested = Array.isArray(value) ? value[0] : value;
  if (requested && /^\d{4}-(0[1-9]|1[0-2])$/.test(requested)) {
    return requested;
  }
  return getBangkokDateKey(new Date()).slice(0, 7);
}

export function getBangkokMonthRange(month: string) {
  const [year, monthNumber] = month.split('-').map(Number);
  const nextMonthDate = new Date(Date.UTC(year, monthNumber, 1));
  const nextMonth = nextMonthDate.toISOString().slice(0, 7);
  const startKey = `${month}-01`;
  const endKey = `${nextMonth}-01`;

  return {
    startKey,
    endKey,
    start: getBangkokDayStart(startKey),
    end: getBangkokDayStart(endKey),
  };
}

export function shiftMonth(month: string, amount: number) {
  const [year, monthNumber] = month.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, monthNumber - 1 + amount, 1));
  return shifted.toISOString().slice(0, 7);
}

export function enumerateDateKeys(startKey: string, endKey: string) {
  const dates: string[] = [];
  for (let current = startKey; current < endKey; current = addDaysToDateKey(current, 1)) {
    dates.push(current);
  }
  return dates;
}

export function formatThaiDateKey(dateKey: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('th-TH', {
    timeZone: STORE_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(`${dateKey}T12:00:00+07:00`));
}

