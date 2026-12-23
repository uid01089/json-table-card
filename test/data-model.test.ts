import { describe, expect, it } from "vitest";
import {
  clonePayload,
  createEmptyPayload,
  isValidTime,
  parsePayload,
  parsePayloadText,
  sortEntries,
  sortPayload,
  validateDraft
} from "../src/data-model";

describe("JSON Table Card data model", () => {
  it("creates all weekdays", () => {
    expect(Object.keys(createEmptyPayload())).toHaveLength(7);
  });

  it("parses a valid payload", () => {
    const result = parsePayload({
      Sun: [{ time: "08:00", temperature: 21 }]
    });

    expect(result.valid).toBe(true);
    expect(result.payload?.Sun).toEqual([{ time: "08:00", temperature: 21 }]);
  });

  it("rejects invalid JSON", () => {
    expect(parsePayloadText("{").valid).toBe(false);
  });

  it("rejects invalid time and temperature", () => {
    const result = validateDraft({
      ...createEmptyPayload(),
      Mon: [{ time: "24:00", temperature: Number.NaN }]
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(2);
  });

  it("sorts entries by time without mutating the source", () => {
    const payload = {
      ...createEmptyPayload(),
      Mon: [
        { time: "16:00", temperature: 18 },
        { time: "05:00", temperature: 22 }
      ]
    };

    const sorted = sortPayload(payload);

    expect(sorted.Mon.map((entry) => entry.time)).toEqual(["05:00", "16:00"]);
    expect(payload.Mon[0].time).toBe("16:00");
  });

  it("clones nested entries", () => {
    const payload = {
      ...createEmptyPayload(),
      Tue: [{ time: "05:00", temperature: 22 }]
    };
    const clone = clonePayload(payload);

    clone.Tue[0].temperature = 20;

    expect(payload.Tue[0].temperature).toBe(22);
  });

  it("rejects non-object payloads", () => {
    expect(parsePayload(null).valid).toBe(false);
    expect(parsePayload([]).valid).toBe(false);
    expect(parsePayload("text").valid).toBe(false);
    expect(parsePayload(42).valid).toBe(false);
  });

  it("treats missing weekdays as empty arrays", () => {
    const result = parsePayload({ Mon: [{ time: "05:00", temperature: 22 }] });

    expect(result.valid).toBe(true);
    expect(result.payload?.Mon).toHaveLength(1);
    expect(result.payload?.Sun).toEqual([]);
    expect(Object.keys(result.payload ?? {})).toHaveLength(7);
  });

  it("rejects weekdays that are not arrays", () => {
    const result = parsePayload({ Mon: "05:00" });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Mon: The value must be an array.");
  });

  it("rejects entries that are not objects", () => {
    const result = parsePayload({ Mon: ["05:00"] });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Mon, entry 1: Invalid object.");
  });

  it("rejects unknown weekdays", () => {
    const result = parsePayload({ Monday: [] });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Unknown weekdays: Monday.");
  });

  it("rejects invalid time and temperature in incoming payloads", () => {
    const result = parsePayload({
      Mon: [{ time: "24:00", temperature: Infinity }]
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual([
      "Mon, entry 1: Invalid time.",
      "Mon, entry 1: Invalid temperature."
    ]);
  });

  it("coerces missing time and temperature fields to invalid entries", () => {
    const result = parsePayload({ Mon: [{}] });

    expect(result.valid).toBe(false);
    expect(result.payload?.Mon).toEqual([{ time: "", temperature: Number.NaN }]);
  });

  it("parses valid JSON text", () => {
    const result = parsePayloadText('{"Mon":[{"time":"05:00","temperature":22}]}');

    expect(result.valid).toBe(true);
    expect(result.payload?.Mon).toEqual([{ time: "05:00", temperature: 22 }]);
  });

  it("accepts boundary times and rejects malformed times", () => {
    expect(isValidTime("00:00")).toBe(true);
    expect(isValidTime("23:59")).toBe(true);
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("7:00")).toBe(false);
    expect(isValidTime("08:60")).toBe(false);
    expect(isValidTime("")).toBe(false);
    expect(isValidTime("8:00 ")).toBe(false);
  });

  it("validates a correct draft", () => {
    const result = validateDraft({
      ...createEmptyPayload(),
      Fri: [{ time: "18:30", temperature: 19.5 }]
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("sorts stably when times are equal", () => {
    const sorted = sortEntries([
      { time: "08:00", temperature: 1 },
      { time: "08:00", temperature: 2 },
      { time: "07:00", temperature: 3 }
    ]);

    expect(sorted).toEqual([
      { time: "07:00", temperature: 3 },
      { time: "08:00", temperature: 1 },
      { time: "08:00", temperature: 2 }
    ]);
  });
});
