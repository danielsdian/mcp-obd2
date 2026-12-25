# Formato de dados

## Envio (`POST /v1/ingest`)

Cabeçalhos: `Authorization: Bearer <token do aparelho>`, `Content-Type: application/json`, `Content-Encoding: gzip` (opcional).

```json
{
  "schema": 1,
  "session": {
    "id": "0b8a3c1e-6f2d-4a57-9d1c-2f7b5e9a4c10",
    "started_at": "2027-01-10T12:00:00Z",
    "ended_at": null,
    "adapter": "vgate-icar-pro-ble4",
    "protocol": "A6",
    "supported_pids": ["05", "0C", "0D"]
  },
  "seq": 1,
  "samples": [
    { "ts": "2027-01-10T12:00:01.000Z", "pid": "0C", "value": 850 },
    { "ts": "2027-01-10T12:00:01.200Z", "pid": "05", "value": 72 }
  ],
  "dtcs": [
    { "ts": "2027-01-10T12:00:00Z", "kind": "stored", "code": "P0300" }
  ]
}
```

Exemplo fictício.

## Regras

- O aparelho é identificado pelo token, nunca por um campo do corpo.
- `(session.id, seq)` é a chave do lote: reenviar não duplica.
- Horários em UTC (ISO 8601).
- `pid` é o código hexadecimal do Mode 01. A tensão do adaptador usa `ATRV`.
- Respostas: `200` com `{"accepted": n, "duplicate": false}`; `401` token inválido; `413` lote grande demais; `422` formato inválido.

## Banco

O esquema proposto está em [`server/db/schema.sql`](../server/db/schema.sql). A retenção das amostras brutas é configurável; os resumos por viagem podem ser mantidos por mais tempo.
