import { execSync } from 'node:child_process'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '../src/app.js'

describe('transactions routes', () => {
  beforeAll(async () => {
    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  beforeEach(() => {
    execSync('npm run knex -- migrate:rollback --all')
    execSync('npm run knex -- migrate:latest')
  })

  it('creates a new transaction and sets a sessionId cookie', async () => {
    const response = await request(app.server).post('/transactions').send({
      title: 'New transaction',
      amount: 5000,
      type: 'credit',
    })

    expect(response.statusCode).toEqual(201)
    expect(response.get('Set-Cookie')?.[0]).toContain('sessionId=')
  })

  it('rejects invalid transaction payloads', async () => {
    const response = await request(app.server).post('/transactions').send({
      title: 'Invalid',
      amount: 'not-a-number',
      type: 'credit',
    })

    expect(response.statusCode).toEqual(500)
  })

  it('lists transactions belonging to the session', async () => {
    const createResponse = await request(app.server)
      .post('/transactions')
      .send({
        title: 'New transaction',
        amount: 5000,
        type: 'credit',
      })

    const cookies = createResponse.get('Set-Cookie') ?? []

    const listResponse = await request(app.server)
      .get('/transactions')
      .set('Cookie', cookies)

    expect(listResponse.statusCode).toEqual(200)
    expect(listResponse.body.transactions).toEqual([
      expect.objectContaining({
        title: 'New transaction',
        amount: 5000,
      }),
    ])
  })

  it('returns 401 when listing transactions without a session', async () => {
    const response = await request(app.server).get('/transactions')

    expect(response.statusCode).toEqual(401)
    expect(response.body).toEqual({ error: 'Unauthorized' })
  })

  it('gets a specific transaction by id', async () => {
    const createResponse = await request(app.server)
      .post('/transactions')
      .send({
        title: 'New transaction',
        amount: 5000,
        type: 'credit',
      })

    const cookies = createResponse.get('Set-Cookie') ?? []

    const listResponse = await request(app.server)
      .get('/transactions')
      .set('Cookie', cookies)

    const transactionId = listResponse.body.transactions[0].id

    const getResponse = await request(app.server)
      .get(`/transactions/${transactionId}`)
      .set('Cookie', cookies)

    expect(getResponse.statusCode).toEqual(200)
    expect(getResponse.body.transaction).toEqual(
      expect.objectContaining({
        id: transactionId,
        title: 'New transaction',
        amount: 5000,
      }),
    )
  })

  it('summarizes debit and credit transactions for the session', async () => {
    const createResponse = await request(app.server)
      .post('/transactions')
      .send({
        title: 'Credit transaction',
        amount: 5000,
        type: 'credit',
      })

    const cookies = createResponse.get('Set-Cookie') ?? []

    await request(app.server)
      .post('/transactions')
      .set('Cookie', cookies)
      .send({
        title: 'Debit transaction',
        amount: 2000,
        type: 'debit',
      })

    const summaryResponse = await request(app.server)
      .get('/transactions/summary')
      .set('Cookie', cookies)

    expect(summaryResponse.statusCode).toEqual(200)
    expect(summaryResponse.body.summary).toEqual({ amount: 3000 })
  })
})
