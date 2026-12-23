// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import "./../src/json-table-card";
import { JsonTableCard } from "../src/json-table-card";
import type { HomeAssistant, WeekPayload } from "../src/types";

type MqttCallback = (message: unknown) => void;

function createHass(): {
  hass: HomeAssistant;
  subscribeMessage: Mock;
  callWS: Mock;
  unsubscribe: Mock;
} {
  const unsubscribe = vi.fn();
  const subscribeMessage = vi.fn(async () => unsubscribe);
  const callWS = vi.fn(async () => undefined);
  const hass = {
    connection: { subscribeMessage },
    callWS
  } as unknown as HomeAssistant;
  return { hass, subscribeMessage, callWS, unsubscribe };
}

function samplePayload(): WeekPayload {
  return {
    Sun: [],
    Mon: [{ time: "05:00", temperature: 22 }],
    Tue: [],
    Wed: [],
    Thu: [],
    Fri: [{ time: "16:00", temperature: 18 }],
    Sat: []
  };
}

async function flush(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

function subscribeCallback(subscribeMessage: Mock): MqttCallback {
  return subscribeMessage.mock.calls[0][0] as MqttCallback;
}

function queryButton(card: JsonTableCard, selector: string): HTMLButtonElement {
  const button = card.shadowRoot?.querySelector(selector);
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Button not found: ${selector}`);
  }
  return button;
}

function setCardInput(card: JsonTableCard, index: number, value: string): void {
  const input = card.shadowRoot?.querySelectorAll("input")[index];
  if (!(input instanceof HTMLInputElement)) {
    throw new Error(`Input not found: ${index}`);
  }
  input.value = value;
  input.dispatchEvent(new Event("input"));
}

describe("JsonTableCard", () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  it("throws when state_topic or set_topic is missing", () => {
    const card = new JsonTableCard();
    expect(() => card.setConfig({ type: "custom:json-table-card" } as never)).toThrow(
      /state_topic is required/
    );
    expect(() =>
      card.setConfig({ type: "custom:json-table-card", state_topic: "a" } as never)
    ).toThrow(/set_topic is required/);
  });

  it("subscribes to the state topic once hass is available", async () => {
    const { hass, subscribeMessage } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;

    await flush();

    expect(subscribeMessage).toHaveBeenCalledTimes(1);
    expect(subscribeMessage.mock.calls[0][1]).toEqual({
      type: "mqtt/subscribe",
      topic: "t/state"
    });
  });

  it("renders incoming MQTT payloads", async () => {
    const { hass, subscribeMessage } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    subscribeCallback(subscribeMessage)({ payload: JSON.stringify(samplePayload()) });
    await card.updateComplete;

    const shadow = card.shadowRoot!;
    expect(shadow.querySelector(".error")).toBeNull();
    expect(shadow.querySelector<HTMLInputElement>('input[type="time"]')?.value).toBe("05:00");
    expect(shadow.querySelector<HTMLInputElement>('input[type="number"]')?.value).toBe("22");
  });

  it("shows an error and keeps the previous payload for invalid MQTT data", async () => {
    const { hass, subscribeMessage } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    subscribeCallback(subscribeMessage)({ payload: JSON.stringify(samplePayload()) });
    await card.updateComplete;

    subscribeCallback(subscribeMessage)({ payload: "{invalid" });
    await card.updateComplete;

    const shadow = card.shadowRoot!;
    expect(shadow.querySelector(".error")?.textContent).toContain("valid JSON");
    expect(shadow.querySelector<HTMLInputElement>('input[type="time"]')?.value).toBe("05:00");
  });

  it("keeps an active draft when new MQTT data arrives", async () => {
    const { hass, subscribeMessage } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    subscribeCallback(subscribeMessage)({ payload: JSON.stringify(samplePayload()) });
    await card.updateComplete;

    queryButton(card, "button.primary").click();
    await card.updateComplete;

    subscribeCallback(subscribeMessage)({
      payload: JSON.stringify({ ...samplePayload(), Mon: [{ time: "07:00", temperature: 20 }] })
    });
    await card.updateComplete;

    expect(card.shadowRoot!.querySelector<HTMLInputElement>('input[type="time"]')?.value).toBe(
      "05:00"
    );
  });

  it("publishes a validated and sorted payload on save", async () => {
    const { hass, subscribeMessage, callWS } = createHass();
    const card = new JsonTableCard();
    card.setConfig({
      type: "custom:json-table-card",
      state_topic: "t/state",
      set_topic: "t/set",
      retain: true
    });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    subscribeCallback(subscribeMessage)({ payload: JSON.stringify(samplePayload()) });
    await card.updateComplete;

    queryButton(card, "button.primary").click();
    await card.updateComplete;

    setCardInput(card, 0, "09:30");
    setCardInput(card, 1, "20");

    queryButton(card, "button.primary").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalledTimes(1));

    const args = callWS.mock.calls[0][0] as Record<string, unknown>;
    expect(args.type).toBe("mqtt/publish");
    expect(args.topic).toBe("t/set");
    expect(args.retain).toBe(true);
    const published = JSON.parse(args.payload as string);
    expect(published.Mon).toEqual([{ time: "09:30", temperature: 20 }]);
  });

  it("blocks saving when the draft is invalid", async () => {
    const { hass, subscribeMessage, callWS } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    subscribeCallback(subscribeMessage)({ payload: JSON.stringify(samplePayload()) });
    await card.updateComplete;

    queryButton(card, "button.primary").click();
    await card.updateComplete;

    (card.shadowRoot!.querySelector("button.add") as HTMLButtonElement).click();
    await card.updateComplete;

    queryButton(card, "button.primary").click();
    await card.updateComplete;

    expect(callWS).not.toHaveBeenCalled();
    expect(card.shadowRoot!.querySelector(".error")?.textContent).toContain("Invalid time");
  });

  it("wraps the payload in wrapped mode", async () => {
    const { hass, subscribeMessage, callWS } = createHass();
    const card = new JsonTableCard();
    card.setConfig({
      type: "custom:json-table-card",
      state_topic: "t/state",
      set_topic: "t/set",
      payload_format: "wrapped"
    });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    subscribeCallback(subscribeMessage)({ payload: JSON.stringify(samplePayload()) });
    await card.updateComplete;

    queryButton(card, "button.primary").click();
    await card.updateComplete;

    queryButton(card, "button.primary").click();
    await vi.waitFor(() => expect(callWS).toHaveBeenCalledTimes(1));

    const args = callWS.mock.calls[0][0] as Record<string, unknown>;
    const published = JSON.parse(args.payload as string);
    expect(published.action).toBe("set");
    expect(published.payload.Mon).toEqual([{ time: "05:00", temperature: 22 }]);
  });

  it("hides editing controls when editable is false", async () => {
    const { hass } = createHass();
    const card = new JsonTableCard();
    card.setConfig({
      type: "custom:json-table-card",
      state_topic: "t/state",
      set_topic: "t/set",
      editable: false
    });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    expect(card.shadowRoot!.querySelector(".actions")).toBeNull();
  });

  it("unsubscribes when disconnected", async () => {
    const { hass, subscribeMessage, unsubscribe } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    expect(subscribeMessage).toHaveBeenCalledTimes(1);
    container.removeChild(card);

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("unsubscribes a late-resolving subscription after disconnect", async () => {
    let resolveSubscribe!: (unsub: () => void) => void;
    const unsubscribe = vi.fn();
    const subscribeMessage = vi.fn(
      () => new Promise<() => void>((resolve) => (resolveSubscribe = resolve))
    );
    const hass = {
      connection: { subscribeMessage },
      callWS: vi.fn(async () => undefined)
    } as unknown as HomeAssistant;

    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    container.removeChild(card);
    resolveSubscribe(unsubscribe);
    await flush();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("resubscribes when the state topic changes", async () => {
    const { hass, subscribeMessage, unsubscribe } = createHass();
    const card = new JsonTableCard();
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    container.appendChild(card);
    card.hass = hass;
    await flush();

    card.setConfig({
      type: "custom:json-table-card",
      state_topic: "t/state2",
      set_topic: "t/set"
    });
    await flush();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(subscribeMessage).toHaveBeenCalledTimes(2);
    expect(subscribeMessage.mock.calls[1][1]).toEqual({
      type: "mqtt/subscribe",
      topic: "t/state2"
    });
  });
});
