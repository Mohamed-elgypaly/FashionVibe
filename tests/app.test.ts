import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app';

describe('FashionVibe API & RBAC Security', () => {
  it('returns healthy status', async () => {
    const app = buildApp('test-secret-key-for-vitest-32bytes');
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'healthy', service: 'FashionVibe' });
    await app.close();
  });

  it('rejects unauthenticated catalog writes with 401', async () => {
    const app = buildApp('test-secret-key-for-vitest-32bytes');
    const res = await app.inject({
      method: 'POST',
      url: '/api/catalog',
      payload: { sku: 'FV-TEE-02', title: 'Cotton Tee', category: 'tops', priceCents: 2400 },
    });
    expect(res.statusCode).toBe(401);
    await app.close();
  });

  it('enforces fail-closed RBAC (403 for non-admin, 201 for admin)', async () => {
    const app = buildApp('test-secret-key-for-vitest-32bytes');
    await app.ready();

    const userToken = app.jwt.sign({ sub: 'u1', email: 'buyer@example.com', role: 'user' });
    const forbidden = await app.inject({
      method: 'POST',
      url: '/api/catalog',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { sku: 'FV-TEE-02', title: 'Cotton Tee', category: 'tops', priceCents: 2400 },
    });
    expect(forbidden.statusCode).toBe(403);

    // Ensure handler did not execute after 403
    const listBefore = await app.inject({ method: 'GET', url: '/api/catalog' });
    expect(listBefore.json()).toHaveLength(1);

    const adminToken = app.jwt.sign({ sub: 'a1', email: 'admin@example.com', role: 'admin' });
    const created = await app.inject({
      method: 'POST',
      url: '/api/catalog',
      headers: { authorization: `Bearer ${adminToken}` },
      payload: { sku: 'FV-TEE-02', title: 'Cotton Tee', category: 'tops', priceCents: 2400 },
    });
    expect(created.statusCode).toBe(201);
    expect(created.json().sku).toBe('FV-TEE-02');
    await app.close();
  });
});
