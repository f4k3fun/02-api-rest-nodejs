import fastify from 'fastify';
import { knexx } from './database.js';
import { transactionsRoutes } from './routes/transactions.js';
import cookie from '@fastify/cookie'

export const app = fastify();

app.register(cookie)
// GET, POST,  PUT, PATCH, DELETE

app.register(transactionsRoutes, {
  prefix: 'transactions'
})
