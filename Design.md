# Design: JSON Table Card

## 1. Goal

JSON Table Card is an editable Lovelace custom card for Home Assistant. It displays a JSON MQTT payload as a weekly table and sends edits back as an MQTT payload.

## 2. Data model

The payload contains the seven weekdays:

```json
{
  "Sun": [],
  "Mon": [],
  "Tue": [],
  "Wed": [],
  "Thu": [],
  "Fri": [],
  "Sat": []
}
```

Each entry has this structure:

```json
{
  "time": "08:00",
  "temperature": 21
}
```

Rules:

- Weekday names are `Sun`, `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, and `Sat`.
- `time` uses the 24-hour format `HH:MM`.
- `temperature` is a finite number.
- A weekday can contain zero or more entries.
- Entry order is preserved by default and can optionally be sorted by time.
- Invalid incoming or draft entries are marked and are not published.

## 3. MQTT interface

| Purpose | Example topic |
|---|---|
| Receive data | `homeassistant/json-table/state` |
| Publish changes | `homeassistant/json-table/set` |

Both topics are configurable in the Lovelace card configuration.

### Incoming data

The card subscribes to `state_topic` through the Home Assistant MQTT connection. It then:

1. Parses the JSON.
2. Validates weekdays and entries.
3. Applies the valid payload to the table model.
4. Keeps the current valid payload when incoming JSON is invalid.

### Publishing

The card publishes the complete schedule after validation. In payload mode:

```json
{
  "Sun": [
    {
      "time": "08:00",
      "temperature": 21
    }
  ]
}
```

In wrapped mode:

```json
{
  "action": "set",
  "payload": {
    "Sun": [
      {
        "time": "08:00",
        "temperature": 21
      }
    ]
  }
}
```

## 4. Lovelace configuration

```yaml
type: custom:json-table-card
title: Weekly Schedule
state_topic: homeassistant/json-table/state
set_topic: homeassistant/json-table/set
temperature_unit: "°C"
editable: true
confirm_changes: true
sort_entries: true
payload_format: payload
retain: false
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | string | `""` | Card title |
| `state_topic` | string | required | MQTT state topic |
| `set_topic` | string | required | MQTT publishing topic |
| `temperature_unit` | string | `°C` | Display unit |
| `editable` | boolean | `true` | Enables editing |
| `confirm_changes` | boolean | `true` | Reserved for explicit save confirmation |
| `sort_entries` | boolean | `true` | Sorts entries before saving |
| `payload_format` | `payload` or `wrapped` | `payload` | Output format |
| `retain` | boolean | `false` | Uses the MQTT retain flag |

## 5. UI and interactions

Desktop:

- One column per weekday
- Time and temperature fields
- Add and remove controls
- Edit, save, and cancel actions

Mobile:

- The table switches to vertical weekday sections below 600 px.

Editing flow:

1. The user starts editing.
2. Changes remain in a local draft.
3. Invalid fields are marked.
4. Save validates the complete draft.
5. Successful validation publishes the payload.
6. Publish failures keep the draft and show an error.

## 6. Architecture

The card is implemented as a Lit-based Lovelace custom element.

Components:

- `JsonTableCard`: Lovelace element and configuration
- `MqttDataSource`: Subscription and publishing abstraction
- `TableDataModel`: Parsing, validation, sorting, and cloning
- `JsonTableStyles`: Responsive card styles

Publishing flow:

```text
Input
  -> local draft
  -> validation
  -> serialization
  -> MQTT publish
  -> MQTT state update
  -> table rendering
```

## 7. Validation

Before publishing:

- Every entry must belong to a known weekday.
- `time` must match `HH:MM`.
- `temperature` must be finite.
- The complete payload must be serializable.

Native inputs are used where possible:

- Time: `<input type="time">`
- Temperature: `<input type="number" step="0.1">`

## 8. States

- `loading`: MQTT data is loading
- `ready`: The table is ready
- `editing`: A local draft exists
- `saving`: A payload is being published
- `error`: MQTT or validation failed
- `unavailable`: No MQTT data is available

## 9. Reliability and security

- MQTT topics come only from card configuration.
- Inputs are rendered as data, never as HTML.
- External updates do not silently overwrite an active unsaved draft.
- The MQTT state remains the authoritative source.
- The `retain` option is passed to Home Assistant's MQTT publish API.

## 10. Out of scope

The initial implementation does not include:

- User roles or permissions
- Multiple temperature profiles
- Calendar dates or calendar weeks
- Visual Lovelace editor configuration
- Encryption beyond the Home Assistant and MQTT setup
