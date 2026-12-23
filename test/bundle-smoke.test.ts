// @vitest-environment happy-dom
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import "../dist/json-table-card.js";

const hasBundle = existsSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "dist", "json-table-card.js")
);

describe.skipIf(!hasBundle)("built bundle smoke test", () => {
  it("registers and renders the custom element", async () => {
    const card = document.createElement("json-table-card");
    expect(card).toBeInstanceOf(customElements.get("json-table-card")!);
    card.setConfig({ type: "custom:json-table-card", state_topic: "t/state", set_topic: "t/set" });
    const callWS = vi.fn(async () => undefined);
    card.hass = {
      connection: { subscribeMessage: vi.fn(async () => vi.fn()) },
      callWS
    } as never;
    document.body.appendChild(card);
    await new Promise((r) => setTimeout(r, 0));
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector("ha-card")).not.toBeNull();
    expect(card.shadowRoot?.textContent).toContain("Loading MQTT data");
    card.remove();
  });
});
