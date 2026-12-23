# JSON Table Card

JSON Table Card is a custom Lovelace card for Home Assistant that displays and edits a weekly schedule received through MQTT. The MQTT payload is a JSON object with entries for each day of the week.

## Payload format

The expected payload format is:

```
{
  "Sun": [
    {
      "time": "08:00",
      "temperature": 21
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ],
  "Mon": [
    {
      "time": "05:00",
      "temperature": 22
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ],
  "Tue": [
    {
      "time": "05:00",
      "temperature": 22
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ],
  "Wed": [
    {
      "time": "05:00",
      "temperature": 22
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ],
  "Thu": [
    {
      "time": "05:00",
      "temperature": 22
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ],
  "Fri": [
    {
      "time": "05:00",
      "temperature": 22
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ],
  "Sat": [
    {
      "time": "08:00",
      "temperature": 21
    },
    {
      "time": "16:00",
      "temperature": 18
    }
  ]
}
```
Each weekday contains an array of entries:

- `Sun`, `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`
- `time`: 24-hour time in `HH:MM` format
- `temperature`: finite numeric value

Missing weekdays are interpreted as empty arrays.

## Installation with HACS

1. Open HACS.
2. Open **Frontend**.
3. Open the menu and select **Custom repositories**.
4. Add this repository and select **Dashboard** as the category.
5. Install **JSON Table Card**.
6. Reload Home Assistant or refresh the browser cache.

Add the card as a Lovelace resource:

```yaml
resources:
  - url: /hacsfiles/json-table-card/json-table-card.js
    type: module
```

## Manual installation

```bash
npm install
npm run build
```

Copy `json-table-card.js` to `/config/www/` and add it as a Lovelace resource:

```yaml
resources:
  - url: /local/json-table-card.js
    type: module
```

## Lovelace configuration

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

### Configuration options

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | string | `""` | Card title |
| `state_topic` | string | required | MQTT topic containing the schedule |
| `set_topic` | string | required | MQTT topic used to publish changes |
| `temperature_unit` | string | `°C` | Unit shown in the card |
| `editable` | boolean | `true` | Enables editing controls |
| `confirm_changes` | boolean | `true` | Reserved for explicit save confirmation |
| `sort_entries` | boolean | `true` | Sorts entries by time before saving |
| `payload_format` | string | `payload` | Use `payload` or `wrapped` |
| `retain` | boolean | `false` | Publishes MQTT messages with the retain flag |

With `payload_format: payload`, the complete weekly schedule is published directly. With `payload_format: wrapped`, the payload is wrapped as:

```json
{
  "action": "set",
  "payload": {}
}
```

## MQTT behavior

The card subscribes to `state_topic` and validates incoming JSON before rendering it.

When changes are saved:

1. Time and temperature values are validated.
2. Entries are optionally sorted by time.
3. The complete schedule is published to `set_topic`.
4. The MQTT state remains the authoritative source.

Invalid incoming JSON or invalid local drafts are shown as errors.

## Development

```bash
npm install
npm test
npm run build
```

The build creates `json-table-card.js` in the repository root and `dist/json-table-card.js` for development.

## License

Add your preferred license before publishing this repository as a public HACS repository.

