import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ElectionEntity } from "./entities";
import { ok, bad, notFound, Index } from './core-utils';
import { Election, User } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // SEO & METADATA
  app.get('/robots.txt', (c) => {
    const robots = [
      'User-agent: *',
      'Allow: /',
      'Allow: /public/',
      'Disallow: /admin/',
      'Disallow: /api/',
      `Sitemap: ${new URL(c.req.url).origin}/sitemap.xml`
    ].join('\n');
    return c.text(robots);
  });
  app.get('/sitemap.xml', async (c) => {
    const origin = new URL(c.req.url).origin;
    const elections = await ElectionEntity.list(c.env);
    const electionList = elections?.items ?? [];
    const urls = [
      `<url><loc>${origin}/</loc><priority>1.0</priority></url>`,
      ...electionList
        .filter(e => e.status === 'active')
        .map(e => `<url><loc>${origin}/public/election/${e.id}</loc><priority>0.8</priority></url>`)
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls.join('\n  ')}
</urlset>`;
    return new Response(xml, {
      headers: { 'Content-Type': 'application/xml' }
    });
  });
  // ELECTIONS
  app.get('/api/elections', async (c) => {
    const page = await ElectionEntity.list(c.env);
    return ok(c, page.items ?? []);
  });
  app.post('/api/elections', async (c) => {
    const data = await c.req.json<Election>();
    if (!data.title) return bad(c, 'Title is required');
    const election = await ElectionEntity.create(c.env, {
      ...data,
      id: crypto.randomUUID(),
      status: 'draft',
      votedUserIds: [],
      results: {},
      createdAt: Date.now()
    });
    return ok(c, election);
  });
  app.put('/api/elections/:id', async (c) => {
    const id = c.req.param('id');
    const data = await c.req.json<Partial<Election>>();
    const election = new ElectionEntity(c.env, id);
    if (!await election.exists()) return notFound(c);
    await election.patch(data);
    return ok(c, await election.getState());
  });
  app.delete('/api/elections/:id', async (c) => {
    const success = await ElectionEntity.delete(c.env, c.req.param('id'));
    return ok(c, { success });
  });
  app.get('/api/elections/:id', async (c) => {
    const election = new ElectionEntity(c.env, c.req.param('id'));
    if (!await election.exists()) return notFound(c);
    return ok(c, await election.getState());
  });
  app.post('/api/elections/:id/vote', async (c) => {
    const { userId, candidateId } = await c.req.json();
    if (!userId || !candidateId) return bad(c, 'userId and candidateId required');
    try {
      const election = new ElectionEntity(c.env, c.req.param('id'));
      const receiptId = await election.castVote(userId, candidateId);
      return ok(c, { receiptId, timestamp: Date.now(), electionId: c.req.param('id') });
    } catch (e: any) {
      return bad(c, e.message);
    }
  });
  // VOTERS
  app.get('/api/voters', async (c) => {
    const page = await UserEntity.list(c.env);
    return ok(c, page.items ?? []);
  });
  app.post('/api/voters', async (c) => {
    const data = await c.req.json<User>();
    if (!data.phone) return bad(c, 'Phone number required');
    const phoneId = data.phone.trim();
    const existing = new UserEntity(c.env, phoneId);
    if (await existing.exists()) return bad(c, 'Phone number already registered');
    const user = await UserEntity.create(c.env, { ...data, id: phoneId, role: 'voter' });
    return ok(c, user);
  });
  app.post('/api/voters/bulk', async (c) => {
    const { voters } = await c.req.json<{ voters: Partial<User>[] }>();
    if (!voters || !Array.isArray(voters)) return bad(c, 'Invalid payload');
    let imported = 0;
    let skipped = 0;
    for (const v of voters) {
      if (!v.phone) { skipped++; continue; }
      const id = v.phone.trim();
      const entity = new UserEntity(c.env, id);
      if (await entity.exists()) {
        skipped++;
      } else {
        await UserEntity.create(c.env, {
          id,
          name: v.name || 'Unknown Voter',
          district: v.district || 'National',
          phone: id,
          role: 'voter'
        });
        imported++;
      }
    }
    return ok(c, { imported, skipped });
  });
  app.post('/api/voters/clear', async (c) => {
    try {
      const idx = new Index<string>(c.env, UserEntity.indexName);
      const ids = await idx.list();
      const count = await UserEntity.deleteMany(c.env, ids);
      return ok(c, { deleted: count });
    } catch (e: any) {
      return bad(c, e.message || 'Failed to clear registry');
    }
  });
  // ADMIN STATS
  app.get('/api/admin/stats', async (c) => {
    const elections = await ElectionEntity.list(c.env);
    const users = await UserEntity.list(c.env);
    const electionList = elections?.items ?? [];
    const userList = users?.items ?? [];
    const totalVotes = electionList.reduce((sum, e) => {
      const voteCount = Array.isArray(e.votedUserIds) ? e.votedUserIds.length : 0;
      return sum + voteCount;
    }, 0);
    const totalVoters = userList.length;
    const turnoutPercentage = totalVoters > 0 ? (totalVotes / totalVoters) * 100 : 0;
    return ok(c, {
      totalVoters,
      totalVotesCast: totalVotes,
      activeElections: electionList.filter(e => e.status === 'active').length,
      turnoutPercentage,
      electionSummaries: electionList
    });
  });
}