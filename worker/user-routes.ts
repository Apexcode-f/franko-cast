import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ElectionEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // ELECTIONS
  app.get('/api/elections', async (c) => {
    await ElectionEntity.ensureSeed(c.env);
    const page = await ElectionEntity.list(c.env);
    return ok(c, page.items);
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
  // ADMIN
  app.get('/api/admin/stats', async (c) => {
    await ElectionEntity.ensureSeed(c.env);
    await UserEntity.ensureSeed(c.env);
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
}