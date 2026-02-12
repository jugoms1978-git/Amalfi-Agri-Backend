import { Test } from '@nestjs/testing';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from '../src/app.module';
import request from 'supertest';

describe('Amalfi MVP (e2e)', () => {
  let app: NestFastifyApplication;
  let token = '';
  let tenantId = '';
  const refs: any = {};

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  it('full flow', async () => {
    const email = `owner${Date.now()}@test.com`;
    const register = await request(app.getHttpServer()).post('/api/v1/auth/register').send({ tenantName: 'Tenant Test', name: 'Owner', email, password: 'secret123' }).expect(201);
    token = register.body.accessToken;
    tenantId = register.body.user.tenantId;

    await request(app.getHttpServer()).post('/api/v1/auth/login').send({ tenantId, email, password: 'secret123' }).expect(201);

    refs.farm = (await request(app.getHttpServer()).post('/api/v1/farms').set('Authorization', `Bearer ${token}`).send({ name: 'Farm A', country: 'BR', region: 'PR' }).expect(201)).body;
    refs.field = (await request(app.getHttpServer()).post(`/api/v1/farms/${refs.farm.id}/fields`).set('Authorization', `Bearer ${token}`).send({ name: 'Talhao 1', areaHa: 20 }).expect(201)).body;
    refs.season = (await request(app.getHttpServer()).post(`/api/v1/farms/${refs.farm.id}/seasons`).set('Authorization', `Bearer ${token}`).send({ name: '2026/27', startDate: '2026-01-01', endDate: '2026-12-31' }).expect(201)).body;
    refs.crop = (await request(app.getHttpServer()).post('/api/v1/crops').set('Authorization', `Bearer ${token}`).send({ name: 'Soja' }).expect(201)).body;
    refs.input = (await request(app.getHttpServer()).post('/api/v1/inputs').set('Authorization', `Bearer ${token}`).send({ type: 'SEED', name: 'Semente X', unit: 'KG' }).expect(201)).body;
    refs.lot = (await request(app.getHttpServer()).post(`/api/v1/farms/${refs.farm.id}/inventory/lots`).set('Authorization', `Bearer ${token}`).send({ inputProductId: refs.input.id, quantity: 100, unit: 'KG', lotCode: 'L1' }).expect(201)).body;

    refs.op = (await request(app.getHttpServer()).post(`/api/v1/farms/${refs.farm.id}/field-ops`).set('Authorization', `Bearer ${token}`).send({ fieldId: refs.field.id, seasonId: refs.season.id, type: 'PLANTING', cropId: refs.crop.id, occurredAt: new Date().toISOString() }).expect(201)).body;

    await request(app.getHttpServer()).post(`/api/v1/field-ops/${refs.op.id}/inputs`).set('Authorization', `Bearer ${token}`).send({ lotId: refs.lot.id, quantity: 10, unit: 'KG', amount: 0 }).expect(201);

    const lots = await request(app.getHttpServer()).get(`/api/v1/farms/${refs.farm.id}/inventory/lots`).set('Authorization', `Bearer ${token}`).expect(200);
    expect(Number(lots.body.find((x:any)=>x.id===refs.lot.id).quantity)).toBe(90);

    await request(app.getHttpServer()).get(`/api/v1/reports/costs/summary?farmId=${refs.farm.id}&seasonId=${refs.season.id}`).set('Authorization', `Bearer ${token}`).expect(200);

    const event = { eventId: 'evt-1', type: 'fieldop.created', entityType: 'FieldOperation', entityId: '11111111-1111-1111-1111-111111111111', occurredAt: new Date().toISOString(), payload: { farmId: refs.farm.id, fieldId: refs.field.id, seasonId: refs.season.id, type: 'SCOUTING', cropId: refs.crop.id, notes: 'sync', occurredAt: new Date().toISOString() } };
    await request(app.getHttpServer()).post('/api/v1/sync/push').set('Authorization', `Bearer ${token}`).send({ deviceId: 'dev1', events: [event] }).expect(201);
    const duplicate = await request(app.getHttpServer()).post('/api/v1/sync/push').set('Authorization', `Bearer ${token}`).send({ deviceId: 'dev1', events: [event] }).expect(201);
    expect(duplicate.body.ack[0].status).toBe('duplicate');
  });
});
