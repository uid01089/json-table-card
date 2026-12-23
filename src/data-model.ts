import { WEEK_DAYS, type TableEntry, type WeekPayload } from "./types";

export interface ValidationResult {
  valid: boolean;
  payload?: WeekPayload;
  errors: string[];
}

export function createEmptyPayload(): WeekPayload {
  return {
    Sun: [],
    Mon: [],
    Tue: [],
    Wed: [],
    Thu: [],
    Fri: [],
    Sat: []
  };
}

export function parsePayload(value: unknown): ValidationResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { valid: false, errors: ["The MQTT message is not a JSON object."] };
  }

  const source = value as Record<string, unknown>;
  const payload = createEmptyPayload();
  const errors: string[] = [];

  for (const day of WEEK_DAYS) {
    const entries = source[day];
    if (entries === undefined) {
      payload[day] = [];
      continue;
    }

    if (!Array.isArray(entries)) {
      errors.push(`${day}: The value must be an array.`);
      continue;
    }

    payload[day] = entries.map((entry, index) => {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
        errors.push(`${day}, entry ${index + 1}: Invalid object.`);
        return { time: "", temperature: Number.NaN };
      }

      const item = entry as Record<string, unknown>;
      const time = typeof item.time === "string" ? item.time : "";
      const temperature =
        typeof item.temperature === "number" ? item.temperature : Number.NaN;

      if (!isValidTime(time)) {
        errors.push(`${day}, entry ${index + 1}: Invalid time.`);
      }
      if (!isValidTemperature(temperature)) {
        errors.push(`${day}, entry ${index + 1}: Invalid temperature.`);
      }

      return { time, temperature };
    });
  }

  const unknownDays = Object.keys(source).filter(
    (day) => !WEEK_DAYS.includes(day as (typeof WEEK_DAYS)[number])
  );
  if (unknownDays.length > 0) {
    errors.push(`Unknown weekdays: ${unknownDays.join(", ")}.`);
  }

  return {
    valid: errors.length === 0,
    payload,
    errors
  };
}

export function parsePayloadText(text: string): ValidationResult {
  try {
    return parsePayload(JSON.parse(text));
  } catch {
    return { valid: false, errors: ["The MQTT message does not contain valid JSON."] };
  }
}

export function isValidTime(time: string): boolean {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return false;
  }
  return true;
}

export function isValidTemperature(temperature: number): boolean {
  return Number.isFinite(temperature);
}

export function validateDraft(payload: WeekPayload): ValidationResult {
  const errors: string[] = [];

  for (const day of WEEK_DAYS) {
    payload[day].forEach((entry, index) => {
      if (!isValidTime(entry.time)) {
        errors.push(`${day}, entry ${index + 1}: Invalid time.`);
      }
      if (!isValidTemperature(entry.temperature)) {
        errors.push(`${day}, entry ${index + 1}: Invalid temperature.`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    payload,
    errors
  };
}

export function sortEntries(entries: TableEntry[]): TableEntry[] {
  return [...entries].sort((left, right) => left.time.localeCompare(right.time));
}

export function sortPayload(payload: WeekPayload): WeekPayload {
  const sorted = createEmptyPayload();
  for (const day of WEEK_DAYS) {
    sorted[day] = sortEntries(payload[day]);
  }
  return sorted;
}

export function clonePayload(payload: WeekPayload): WeekPayload {
  const clone = createEmptyPayload();
  for (const day of WEEK_DAYS) {
    clone[day] = payload[day].map((entry) => ({ ...entry }));
  }
  return clone;
}
