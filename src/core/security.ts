import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export const registerSecurity = (fastify: FastifyInstance) => {
  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.send(err);
    }
  });

  fastify.decorate('authorize', (roles: string[]) => {
    return async (request: FastifyRequest, reply: FastifyReply) => {
      const user = request.user as any;
      if (!roles.includes(user.role) && user.role !== 'admin') {
        reply.status(403).send({ message: 'Forbidden: Insufficient permissions' });
      }
    };
  });
};
