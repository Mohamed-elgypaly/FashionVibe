import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export interface AuthenticatedUser {
  sub: string;
  email: string;
  role: 'user' | 'admin';
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    authorize: (roles: string[]) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export const registerSecurity = (fastify: FastifyInstance) => {
  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({ message: 'Unauthorized: Invalid or missing token' });
    }
  });

  fastify.decorate('authorize', (roles: string[]) => {
    return async (request: FastifyRequest, reply: FastifyReply) => {
      const user = request.user as AuthenticatedUser | undefined;
      if (!user || typeof user.role !== 'string') {
        return reply.code(401).send({ message: 'Unauthorized: Authentication required' });
      }
      if (!roles.includes(user.role) && user.role !== 'admin') {
        return reply.code(403).send({ message: 'Forbidden: Insufficient permissions' });
      }
    };
  });
};
