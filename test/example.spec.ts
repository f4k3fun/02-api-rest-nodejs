import { expect, test, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

beforeAll(async () => {
  await app.ready();
})

afterAll(async () => {
  await app.close()
})

test('o usuário conse criar uma nova transação', async () => {
 const response = await request(app.server).post('/transacitons').send({
      title: 'New transaction',
      amount: 5000,
      type: 'credit'
 })
  
  expect(response).toEqual(404)
  
  
})