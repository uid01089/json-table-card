import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import {
  clonePayload,
  createEmptyPayload,
  parsePayloadText,
  sortPayload,
  validateDraft
} from "./data-model";
import {
  WEEK_DAYS,
  type JsonTableCardConfig,
  type HomeAssistant,
  type TableEntry,
  type WeekDay,
  type WeekPayload
} from "./types";

declare global {
  interface HTMLElementTagNameMap {
    "json-table-card": JsonTableCard;
  }
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description: string;
    }>;
  }
}

export class JsonTableCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _payload: { state: true },
    _draft: { state: true },
    _status: { state: true },
    _error: { state: true },
    _editing: { state: true }
  };

  declare hass?: HomeAssistant;
  declare private _config?: JsonTableCardConfig;
  declare private _payload: WeekPayload;
  declare private _draft: WeekPayload;
  declare private _status: "loading" | "ready" | "editing" | "saving" | "error" | "unavailable";
  declare private _error: string;
  declare private _editing: boolean;
  private _unsubscribe?: () => void;
  private _subscribedTopic = "";
  private _subscriptionGeneration = 0;

  constructor() {
    super();
    this._payload = createEmptyPayload();
    this._draft = createEmptyPayload();
    this._status = "loading";
    this._error = "";
    this._editing = false;
  }

  setConfig(config: JsonTableCardConfig): void {
    if (!config.state_topic) {
      throw new Error("json-table-card: state_topic is required.");
    }
    if (!config.set_topic) {
      throw new Error("json-table-card: set_topic is required.");
    }

    this._config = {
      editable: true,
      confirm_changes: true,
      sort_entries: true,
      temperature_unit: "°C",
      payload_format: "payload",
      ...config
    };
  }

  getCardSize(): number {
    return 5;
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    if (changedProperties.has("hass") && this.hass && this._config) {
      void this._ensureSubscription();
    }
  }

  protected updated(changedProperties: PropertyValues): void {
    if (changedProperties.has("_config")) {
      void this._ensureSubscription();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    this._subscribedTopic = "";
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hass && this._config) {
      void this._ensureSubscription();
    }
  }

  private async _ensureSubscription(): Promise<void> {
    if (!this.hass || !this._config?.state_topic) {
      return;
    }

    if (this._subscribedTopic === this._config.state_topic) {
      return;
    }

    this._unsubscribe?.();
    this._unsubscribe = undefined;
    this._subscribedTopic = this._config.state_topic;
    const generation = ++this._subscriptionGeneration;

    try {
      this._unsubscribe = await this.hass.connection.subscribeMessage(
        (message) => this._handleMqttMessage(message),
        { type: "mqtt/subscribe", topic: this._config.state_topic }
      );

      if (generation !== this._subscriptionGeneration || !this.isConnected) {
        this._unsubscribe?.();
        this._unsubscribe = undefined;
      }
    } catch (error) {
      this._subscribedTopic = "";
      this._status = "error";
      this._error = `Could not create the MQTT subscription: ${this._formatError(error)}`;
    }
  }

  private _handleMqttMessage(message: unknown): void {
    if (typeof message !== "object" || message === null) {
      return;
    }

    const mqttMessage = message as { payload?: unknown };
    let payloadText: string;

    if (typeof mqttMessage.payload === "string") {
      payloadText = mqttMessage.payload;
    } else if (mqttMessage.payload !== undefined) {
      payloadText = JSON.stringify(mqttMessage.payload);
    } else {
      payloadText = JSON.stringify(message);
    }

    const result = parsePayloadText(payloadText);
    if (!result.valid || !result.payload) {
      this._status = "error";
      this._error = result.errors.join(" ");
      return;
    }

    this._payload = clonePayload(result.payload);
    this._error = "";

    if (!this._editing) {
      this._draft = clonePayload(result.payload);
      this._status = "ready";
    } else {
      this._status = "editing";
    }
  }

  private _startEditing(): void {
    if (this._config?.editable === false) {
      return;
    }
    this._draft = clonePayload(this._payload);
    this._editing = true;
    this._status = "editing";
    this._error = "";
  }

  private _cancelEditing(): void {
    this._draft = clonePayload(this._payload);
    this._editing = false;
    this._status = "ready";
    this._error = "";
  }

  private _updateEntry(day: WeekDay, index: number, field: "time" | "temperature", value: string): void {
    const draft = clonePayload(this._draft);
    const entry = draft[day][index];
    if (field === "time") {
      entry.time = value;
    } else {
      entry.temperature = value === "" ? Number.NaN : Number(value);
    }
    this._draft = draft;
    this._status = "editing";
  }

  private _addEntry(day: WeekDay): void {
    const draft = clonePayload(this._draft);
    draft[day].push({ time: "", temperature: Number.NaN });
    this._draft = draft;
    this._editing = true;
    this._status = "editing";
  }

  private _removeEntry(day: WeekDay, index: number): void {
    const draft = clonePayload(this._draft);
    draft[day].splice(index, 1);
    this._draft = draft;
    this._editing = true;
    this._status = "editing";
  }

  private async _save(): Promise<void> {
    if (!this._config) {
      return;
    }
    if (!this.hass) {
      this._status = "error";
      this._error = "Home Assistant is unavailable.";
      return;
    }

    const validation = validateDraft(this._draft);
    if (!validation.valid) {
      this._status = "error";
      this._error = validation.errors.join(" ");
      return;
    }

    let payload = clonePayload(validation.payload ?? this._draft);
    if (this._config.sort_entries) {
      payload = sortPayload(payload);
    }

    const mqttPayload =
      this._config.payload_format === "wrapped"
        ? { action: "set", payload }
        : payload;

    this._status = "saving";
    this._error = "";

    try {
      await this.hass?.callWS({
        type: "mqtt/publish",
        topic: this._config.set_topic,
        payload: JSON.stringify(mqttPayload),
        retain: this._config.retain === true,
        qos: 0
      });
      this._payload = payload;
      this._draft = clonePayload(payload);
      this._editing = false;
      this._status = "ready";
    } catch (error) {
      this._status = "error";
      this._error = `MQTT publication failed: ${this._formatError(error)}`;
    }
  }

  private _formatError(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }

  private _renderEntry(day: WeekDay, entry: TableEntry, index: number) {
    const timeValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time);
    const temperatureValid = Number.isFinite(entry.temperature);
    const unit = this._config?.temperature_unit ?? "°C";

    return html`
      <div class="entry">
        <label>
          <span>Time</span>
          <input
            type="time"
            .value=${entry.time}
            ?disabled=${this._editing === false}
            class=${timeValid ? "" : "invalid"}
            @input=${(event: Event) =>
              this._updateEntry(
                day,
                index,
                "time",
                (event.target as HTMLInputElement).value
              )}
          />
        </label>
        <label>
          <span>Temperature (${unit})</span>
          <input
            type="number"
            step="0.1"
            .value=${temperatureValid ? String(entry.temperature) : ""}
            ?disabled=${this._editing === false}
            class=${temperatureValid ? "" : "invalid"}
            @input=${(event: Event) =>
              this._updateEntry(
                day,
                index,
                "temperature",
                (event.target as HTMLInputElement).value
              )}
          />
        </label>
        ${this._editing
          ? html`
              <button
                class="icon-button remove"
                type="button"
                title="Remove entry"
                aria-label="Remove entry for ${day}"
                @click=${() => this._removeEntry(day, index)}
              >
                Remove
              </button>
            `
          : nothing}
      </div>
    `;
  }

  protected render() {
    if (!this._config) {
      return nothing;
    }

    const editable = this._config.editable !== false;
    const title = this._config.title;
    const unit = this._config.temperature_unit ?? "°C";

    return html`
      <ha-card>
        ${title ? html`<div class="header"><h2>${title}</h2></div>` : nothing}
        <div class="content">
          ${this._error
            ? html`<div class="error" role="alert">${this._error}</div>`
            : nothing}

          ${this._status === "loading"
            ? html`<p>Loading MQTT data…</p>`
            : html`
                <div class="table" role="table" aria-label="Weekly schedule">
                  ${WEEK_DAYS.map(
                    (day) => html`
                      <section class="day" role="group" aria-label="${day}">
                        <h3>${day}</h3>
                        ${(this._editing ? this._draft : this._payload)[day].map(
                          (entry, index) => this._renderEntry(day, entry, index)
                        )}
                        ${this._editing
                          ? html`
                              <button
                                class="add"
                                type="button"
                                @click=${() => this._addEntry(day)}
                              >
                                + Entry
                              </button>
                            `
                          : nothing}
                      </section>
                    `
                  )}
                </div>
              `}

          ${editable
            ? html`
                <div class="actions">
                  ${this._editing
                    ? html`
                        <button type="button" class="secondary" @click=${this._cancelEditing}>
                          Cancel
                        </button>
                        <button
                          type="button"
                          class="primary"
                          ?disabled=${this._status === "saving"}
                          @click=${this._save}
                        >
                          ${this._status === "saving" ? "Saving…" : "Save"}
                        </button>
                      `
                    : html`
                        <button type="button" class="primary" @click=${this._startEditing}>
                          Edit
                        </button>
                      `}
                </div>
              `
            : nothing}
        </div>
      </ha-card>
    `;
  }

  static styles = css`
    :host {
      display: block;
      --json-table-border: var(--divider-color);
      --json-table-accent: var(--primary-color);
    }

    ha-card {
      overflow: hidden;
    }

    .header {
      padding: 16px 16px 0;
    }

    h2,
    h3 {
      margin: 0;
    }

    h2 {
      font-size: 20px;
    }

    h3 {
      padding: 8px;
      border-bottom: 1px solid var(--json-table-border);
      text-align: center;
      font-size: 14px;
    }

    .content {
      padding: 16px;
    }

    .table {
      display: grid;
      grid-template-columns: repeat(7, minmax(118px, 1fr));
      border: 1px solid var(--json-table-border);
      border-radius: var(--ha-card-border-radius, 12px);
      overflow-x: auto;
    }

    .day {
      min-width: 118px;
      border-right: 1px solid var(--json-table-border);
    }

    .day:last-child {
      border-right: none;
    }

    .entry {
      display: grid;
      gap: 6px;
      padding: 8px;
      border-bottom: 1px solid var(--json-table-border);
    }

    label {
      display: grid;
      gap: 4px;
      font-size: 12px;
    }

    input {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      border: 1px solid var(--json-table-border);
      border-radius: 6px;
      background: var(--card-background-color, var(--primary-background-color));
      color: var(--primary-text-color);
      font: inherit;
      padding: 7px;
    }

    input.invalid {
      border-color: var(--error-color);
    }

    input:disabled {
      border-color: transparent;
      padding-inline: 0;
      background: transparent;
      color: var(--primary-text-color);
    }

    button {
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font: inherit;
      padding: 8px 12px;
    }

    button:disabled {
      cursor: wait;
      opacity: 0.65;
    }

    .add,
    .remove {
      width: 100%;
      background: transparent;
      color: var(--json-table-accent);
    }

    .remove {
      color: var(--error-color);
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 16px;
    }

    .primary {
      background: var(--json-table-accent);
      color: var(--text-primary-color, white);
    }

    .secondary {
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
    }

    .error {
      margin-bottom: 12px;
      padding: 10px 12px;
      border-left: 3px solid var(--error-color);
      background: rgba(var(--rgb-error-color, 219, 68, 55), 0.1);
      color: var(--error-color);
    }

    @media (max-width: 600px) {
      .table {
        grid-template-columns: 1fr;
        overflow: visible;
      }

      .day {
        border-right: none;
        border-bottom: 1px solid var(--json-table-border);
      }

      .day:last-child {
        border-bottom: none;
      }
    }
  `;
}

customElements.define("json-table-card", JsonTableCard);

window.customCards = window.customCards ?? [];
window.customCards.push({
  type: "json-table-card",
  name: "JSON Table Card",
  description: "Editable weekly table for MQTT payloads"
});
