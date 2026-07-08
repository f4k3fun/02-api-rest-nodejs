import { describe, it, expect, vi } from 'vitest'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { checkSessionIdExist } from '../src/middlewares/check-session-id-exists.js'

function createReply() {
  const reply = {
    status: vi.fn(() => reply),
    send: vi.fn(() => reply),
  }
  return reply as unknown as FastifyReply & {
    status: ReturnType<typeof vi.fn>
    send: ReturnType<typeof vi.fn>
  }
}

function createRequest(cookies: Record<string, string>) {
  return { cookies } as unknown as FastifyRequest
}

describe('checkSessionIdExist middleware', () => {
  it('replies with 401 when no sessionId cookie is present', async () => {
    const request = createRequest({})
    const reply = createReply()

    await checkSessionIdExist(request, reply)

    expect(reply.status).toHaveBeenCalledWith(401)
    expect(reply.send).toHaveBeenCalledWith({ error: 'Unauthorized' })
  })

  it('does not block the request when a sessionId cookie exists', async () => {
    const request = createRequest({ sessionId: 'abc-123' })
    const reply = createReply()

    const result = await checkSessionIdExist(request, reply)

    expect(reply.status).not.toHaveBeenCalled()
    expect(reply.send).not.toHaveBeenCalled()
    expect(result).toBeUndefined()
  })
})
