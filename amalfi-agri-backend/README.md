# Amalfi Agri Backend (MVP v1)

## Setup local
```bash
docker compose up -d
cp .env.example .env
npm i
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

## Testes
```bash
npm test
```

## Regras de estoque (ADJUST)
- `IN`: soma quantidade no lote.
- `OUT`: subtrai quantidade (não permite negativo).
- `ADJUST`: define o saldo do lote para o valor enviado em `quantity`.

## Sync offline
- `POST /sync/push` recebe lote de eventos `{ eventId, type, entityType, entityId, payload, occurredAt }`.
- Idempotência por `(tenantId, eventId)`.
- `POST /sync/pull` retorna EventLog após `since`.

## Exemplos curl
```bash
curl -X POST http://localhost:3000/api/v1/auth/register -H 'Content-Type: application/json' -d '{"tenantName":"Org","name":"Owner","email":"owner@x.com","password":"secret123"}'
curl http://localhost:3000/api/v1/health
```

## Integrações
Se `WEATHER_API_KEY`, `FX_API_KEY` ou `MAPS_API_KEY` não forem definidas, o backend usa providers mock e registra aviso no log.
