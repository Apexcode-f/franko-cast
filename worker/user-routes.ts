import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ElectionEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
import { Election, User } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // ELECTIONS
  app.get('/api/elections', async (c) => {
    const page = await ElectionEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/elections', async (c) => {
    const data = await c.req.json<Election>();
    if (!data.title) return bad(c, 'Title is required');
    const id = crypto.randomUUID();
    const election = await ElectionEntity.create(c.env, {
      ...data,
      id,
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
    if (data.status === 'active') {
      const state = await election.getState();
      if (state.candidates.length < 1) return bad(c, 'Cannot start election without candidates');
    }
    await election.patch(data);
    return ok(c, await election.getState());
  });
  app.delete('/api/elections/:id', async (c) => {
    const id = c.req.param('id');
    const success = await ElectionEntity.delete(c.env, id);
    return ok(c, { success });
  });
  app.get('/api/elections/:id', async (c) => {
    const election = new ElectionEntity(c.env, c.req.param('id'));
    if (!await election.exists()) return notFound(c);
    return ok(c, await election.getState());
  });
  app.post('/api/elections/:id/vote', async (c) => {
    const { userId, candidateId } = await c.req.json();
    if (!userId || !candidateId) return bad(c, 'userId (phone) and candidateId required');
    try {
      const election = new ElectionEntity(c.env, c.req.param('id'));
      const state = await election.getState();
      if (state.status !== 'active') return bad(c, 'Election is not open for voting');
      if (state.votedUserIds.includes(userId)) return bad(c, 'You have already voted from this device/number');
      const receiptId = await election.castVote(userId, candidateId);
      return ok(c, { receiptId, timestamp: Date.now(), electionId: c.req.param('id') });
    } catch (e: any) {
      return bad(c, e.message);
    }
  });
  // VOTERS
  app.get('/api/voters', async (c) => {
    const page = await UserEntity.list(c.env);
    return ok(c, page.items);
  });
  app.post('/api/voters', async (c) => {
    const data = await c.req.json<User>();
    if (!data.phone) return bad(c, 'Phone number is required for verification');
    const phoneId = data.phone.trim();
    const existingVoter = new UserEntity(c.env, phoneId);
    if (await existingVoter.exists()) {
      return bad(c, 'This phone number is already registered in the electoral roll');
    }
    const user = await UserEntity.create(c.env, {
      ...data,
      id: phoneId,
      role: 'voter'
    });
    return ok(c, user);
  });
  // ADMIN STATS
  app.get('/api/admin/stats', async (c) => {
    const elections = await ElectionEntity.list(c.env);
    const users = await UserEntity.list(c.env);
    const totalVotes = elections.items.reduce((sum, e) => sum + e.votedUserIds.length, 0);
    const activeElections = elections.items.filter(e => e.status === 'active').length;
    return ok(c, {
      totalVoters: users.items.length,
      totalVotesCast: totalVotes,
      activeElections,
      turnoutPercentage: users.items.length > 0 ? (totalVotes / users.items.length) * 100 : 0,
      electionSummaries: elections.items
    });
  });
  // SEO: ROBOTS.TXT
  app.get('/robots.txt', (c) => {
    const body = [
      'User-agent: *',
      'Allow: /',
      'Allow: /voter/',
      'Allow: /public/',
      'Disallow: /admin/',
      '',
      `Sitemap: ${new URL(c.req.url).origin}/sitemap.xml`
    ].join('\n');
    return c.text(body);
  });
  // SEO: SITEMAP.XML
  app.get('/sitemap.xml', async (c) => {
    const origin = new URL(c.req.url).origin;
    const elections = await ElectionEntity.list(c.env);
    const activeElections = elections.items.filter(e => e.status === 'active');
    const urls = [
      { loc: origin, priority: '1.0' },
      { loc: `${origin}/voter`, priority: '0.8' },
      ...activeElections.map(e => ({
        loc: `${origin}/public/election/${e.id}`,
        priority: '0.9'
      }))
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <priority>${u.priority}</priority>
    <changefreq>daily</changefreq>
  </url>`).join('\n')}
</urlset>`;
    return c.body(xml, 200, { 'Content-Type': 'application/xml' });
  });
}