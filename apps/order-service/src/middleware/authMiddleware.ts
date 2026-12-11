import { getAuth } from "@clerk/fastify";
import { FastifyReply, FastifyRequest } from "fastify";
import type { CustomJwtSessionClaims } from "@repo/types";

declare module "fastify" {
  interface FastifyRequest {
    userId?: string;
  }
}

export const shouldBeUser = async (
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const auth = getAuth(request);

  if (!auth.userId) {
    reply.code(401).send({
      message: "Unauthorized: User is not logged in or token is invalid.",
    });
    return;
  }

  request.userId = auth.userId;
};

export const shouldBeAdmin = async (
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const auth = getAuth(request);

  if (!auth.userId) {
    return reply.status(401).send({
      message: "You are not logged in!",
    });
  }

  const claims = auth.sessionClaims as CustomJwtSessionClaims;

  if (claims.metadata?.role !== "admin") {
    return reply.status(403).send({
      message: "You are not authorized!",
    });
  }

  request.userId = auth.userId;
};
