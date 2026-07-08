import type { FastifyReply, FastifyRequest } from 'fastify'
import { randomUUID } from 'node:crypto'

export const SESSION_COOKIE_NAME = 'sessionId'

export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export function getSessionId(request: FastifyRequest) {
  return request.cookies[SESSION_COOKIE_NAME]
}

export function setSessionCookie(reply: FastifyReply, sessionId: string) {
  reply.cookie(SESSION_COOKIE_NAME, sessionId, {
    path: '/',
    maxAge: SESSION_COOKIE_MAX_AGE,
  })
}

export function ensureSessionId(request: FastifyRequest, reply: FastifyReply) {
  let sessionId = getSessionId(request)

  if (!sessionId) {
    sessionId = randomUUID()
    setSessionCookie(reply, sessionId)
  }

  return sessionId
}
