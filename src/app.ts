import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import { z } from 'zod';
import { registerSecurity } from './core/security';

export interface CatalogItem {
  id: string;
  sku: string;
  title: string;
  category: string;
  priceCents: number;
  inStock: boolean;
}

const createCatalogItemSchema = z.object({
  sku: z.string().regex(/^[A-Z0-9_-]{3,40}$/),
  title: z.string().min(2).max(120),
  category: z.string().min(2).max(60),
  priceCents: z.number().int().nonnegative(),
  inStock: z.boolean().default(true),
});

export function buildApp(jwtSecret = process.env.JWT_SECRET || 'dev-only-fashionvibe-secret-key-32b'): FastifyInstance {
  const app = Fastify({ logger: false });

  app.register(helmet);
  app.register(cors, { origin: true });
  app.register(jwt, { secret: jwtSecret });
  registerSecurity(app);

  const catalog = new Map<string, CatalogItem>([
    [
      'FV-JKT-001',
      {
        id: '1',
        sku: 'FV-JKT-001',
        title: 'Classic Linen Overshirt',
        category: 'outerwear',
        priceCents: 6500,
        inStock: true,
      },
    ],
  ]);

  app.get('/api/health', async () => ({
    status: 'healthy',
    service: 'FashionVibe',
  }));

  app.get('/api/catalog', async () => Array.from(catalog.values()));

  app.post(
    '/api/catalog',
    { preHandler: [app.authenticate, app.authorize(['admin'])] },
    async (request, reply) => {
      const parsed = createCatalogItemSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({
          message: 'Invalid catalog payload',
          issues: parsed.error.issues,
        });
      }
      if (catalog.has(parsed.data.sku)) {
        return reply.code(409).send({ message: 'SKU already exists' });
      }
      const created: CatalogItem = {
        id: String(catalog.size + 1),
        ...parsed.data,
      };
      catalog.set(created.sku, created);
      return reply.code(201).send(created);
    }
  );

  return app;
}
