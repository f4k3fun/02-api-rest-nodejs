import fastify from 'fastify'
import { ZodError } from 'zod'
import { transactionsRoutes } from './routes/transactions.js'
import { env } from './env/index.js'
import cookie from '@fastify/cookie'

export const app = fastify({
  logger: env.NODE_ENV !== 'test',
})

app.register(cookie)
// GET, POST,  PUT, PATCH, DELETE

app.register(transactionsRoutes, {
  prefix: 'transactions',
})

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: 'Validation error',
      issues: error.format(),
    })
  }

  request.log.error(error)

  return reply.status(500).send({
    error: 'Internal server error',
  })
})
