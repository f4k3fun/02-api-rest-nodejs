import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { knexx, TRANSACTIONS_TABLE } from '../database.js';
import { checkSessionIdExist } from '../middlewares/check-session-id-exists.js';
import { ensureSessionId, getSessionId } from '../utils/session.js';

export async function transactionsRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: [checkSessionIdExist]
  }, async (request, reply) => {

    const sessionId = getSessionId(request)

    const transactions = await knexx(TRANSACTIONS_TABLE).where('session_id', sessionId).select()

    return {
      transactions
    }
  })

  app.get('/:id', {
    preHandler: [checkSessionIdExist]
  }, async (request) => {
    const getTransacitonsParamsSchema = z.object({
      id: z.string().uuid(),
    })
    const sessionId = getSessionId(request)

    const { id } = getTransacitonsParamsSchema.parse(request.params)

    const transaction = await knexx(TRANSACTIONS_TABLE).where({id: id, session_id: sessionId}).first()


    return {transaction}
  })

  app.get('/summary', {
    preHandler: [checkSessionIdExist]
  }, async (request) => {
    const sessionId = getSessionId(request)
    const summary = await knexx(TRANSACTIONS_TABLE).where('session_id', sessionId).sum('amount', {as: 'amount'}).first()

    return { summary }
  })


  app.post('/', async (request, reply) => {

    const createTransactionBodySchema = z.object({
      title: z.string(),
      amount: z.number(),
      type: z.enum(['credit', 'debit']),
    })

    const { title, amount, type } = createTransactionBodySchema.parse(request.body)

    const sessionId = ensureSessionId(request, reply)

    await knexx(TRANSACTIONS_TABLE).insert({
      id: randomUUID(),
      title,
      amount: type === 'credit' ? amount : amount * -1,
      session_id: sessionId
    })


    return reply.status(201).send()
  })
}
