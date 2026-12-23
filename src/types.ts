export const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

export interface TableEntry {
  time: string;
  temperature: number;
}

export type WeekPayload = Record<WeekDay, TableEntry[]>;

export interface JsonTableCardConfig {
  type: string;
  title?: string;
  state_topic?: string;
  set_topic?: string;
  temperature_unit?: string;
  editable?: boolean;
  confirm_changes?: boolean;
  sort_entries?: boolean;
  payload_format?: "payload" | "wrapped";
  retain?: boolean;
}

export interface HassConnection {
  subscribeMessage: (
    callback: (message: unknown) => void,
    params: Record<string, unknown>
  ) => Promise<() => void>;
}

export interface HomeAssistant {
  connection: HassConnection;
  callWS: (params: Record<string, unknown>) => Promise<unknown>;
}
