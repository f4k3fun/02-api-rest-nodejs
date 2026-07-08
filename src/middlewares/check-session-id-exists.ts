import type { FastifyReply, FastifyRequest } from "fastify"
import { getSessionId } from "../utils/session.js"

export async function checkSessionIdExist(request: FastifyRequest, reply:FastifyReply) {
  const sessionId = getSessionId(request)

      if (!sessionId) {
        return reply.status(401).send({
          error: 'Unauthorized'
        })
      }
}
