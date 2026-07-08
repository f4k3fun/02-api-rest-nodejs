import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { knexx } from '../database.js';
import { randomUUID } from 'node:crypto';
import { checkSessionIdExist } from '../middlewares/check-session-id-exists.js';
import { env } from '../env/index.js';

export async function transactionsRoutes(app: FastifyInstance) {
  app.get('/', {
    preHandler: [checkSessionIdExist]
  }, async (request, reply) => {
     
    const sessionId = request.cookies.sessionId
    
    const transactions = await knexx('transactions').where('session_id', sessionId).select()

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
    const sessionId = request.cookies.sessionId

    const { id } = getTransacitonsParamsSchema.parse(request.params)

    const transaction = await knexx('transactions').where({id: id, session_id: sessionId}).first()


    return {transaction}
  })

  app.get('/summary', {
    preHandler: [checkSessionIdExist]
  }, async (request) => {
    const { sessionId } = request.cookies
    const summary = await knexx('transactions').where('session_id', sessionId).sum('amount', {as: 'amount'}).first()

    return { summary }
  })


  app.post('/', async (request, reply) => {
    
    const createTransactionBodySchema = z.object({
      title: z.string(),
      amount: z.number(),
      type: z.enum(['credit', 'debit']),
    })

    const { title, amount, type } = createTransactionBodySchema.parse(request.body)

    let sessionId = request.cookies.sessionId

    if (!sessionId) {
      sessionId = randomUUID()
  
      reply.cookie('sessionId', sessionId, {
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        httpOnly: true,
        sameSite: 'lax',
        secure: env.NODE_ENV === 'production',
      })
    } 

    await knexx('transactions').insert({
      id: randomUUID(),
      title,
      amount: type === 'credit' ? amount : amount * -1,
      session_id: sessionId
    })
    

    return reply.status(201).send()
  })
}