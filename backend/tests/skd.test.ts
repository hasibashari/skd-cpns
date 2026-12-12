import 'dotenv/config';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createDatabase, type DatabasePool } from '../src/infrastructure/database/connection.js';
import { seedDatabase } from '../src/infrastructure/database/seeds/seedDatabase.js';
import { SKD_2026_POLICY } from '../src/shared/constants/policy.js';
import { createApiApp } from '../src/app/app.js';
import { createModularRoutes } from '../src/app/routes.js';
import { envConfig } from '../src/app/config/env.js';
import { evaluateSimulationPass } from '../src/modules/results/index.js';

class CookieClient {
  private baseUrl: string;
  private cookies = new Map<string, string>();

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private cookieHeader(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  private captureCookies(res: Response) {
    const setCookies =
      typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    for (const raw of setCookies) {
      const [pair, ...attrs] = raw.split(';');
      const eqIdx = pair.indexOf('=');
      if (eqIdx === -1) continue;
      const name = pair.slice(0, eqIdx).trim();
      const value = pair.slice(eqIdx + 1).trim();
      const maxAgeZero = attrs.some((a) => a.trim().toLowerCase() === 'max-age=0');
      if (maxAgeZero || value === '') {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, value);
      }
    }
  }

  async request(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    headers.set('X-Requested-With', 'XMLHttpRequest');
    const cookieStr = this.cookieHeader();
    if (cookieStr) headers.set('Cookie', cookieStr);
    if (init.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const res = await fetch(`${this.baseUrl}${path}`, { ...init, headers });
    this.captureCookies(res);
    const ct = res.headers.get('content-type') || '';
    const body: any = ct.includes('application/json') ? await res.json() : await res.text();
    return { status: res.status, headers: res.headers, body };
  }
}

describe('SKD CPNS 2026 Modular Backend Unit & Integration Suite', () => {
  const testSchema = `test_skd_${Date.now()}`;
  let db: DatabasePool;
  let server: http.Server;
  let baseUrl = '';

  before(async () => {
    db = await createDatabase({
      connectionString: envConfig.testDatabaseUrl,
      schema: testSchema,
    });
    await seedDatabase(db);
    const app = createApiApp(db, { rateLimitMax: 100 });
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (db) {
      await db.query(`DROP SCHEMA IF EXISTS "${testSchema}" CASCADE`);
      await db.close();
    }
  });

  it('seed is idempotent and contains full 220 SKD 2026 questions with required new subtopics', async () => {
    const firstCount = (await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM questions`)).rows[0].c;
    const firstOptCount = (await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM options`)).rows[0].c;
    const firstPkgCount = (await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM packages`)).rows[0].c;

    await seedDatabase(db);

    const secondCount = (await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM questions`)).rows[0].c;
    const secondOptCount = (await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM options`)).rows[0].c;
    const secondPkgCount = (await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM packages`)).rows[0].c;

    assert.equal(firstCount, 220);
    assert.equal(secondCount, 220);
    assert.equal(firstOptCount, 1100);
    assert.equal(secondOptCount, 1100);
    assert.equal(firstPkgCount, 5);
    assert.equal(firstPkgCount, secondPkgCount);

    const bySubject = (
      await db.query<{ subject: string; c: number }>(
        `SELECT subject, COUNT(*)::int AS c FROM questions GROUP BY subject`
      )
    ).rows;
    const map = Object.fromEntries(bySubject.map((r) => [r.subject, r.c]));
    assert.deepEqual(map, { TWK: 60, TIU: 70, TKP: 90 });

    const requiredTopics = [
      'Empat Konsensus Kebangsaan',
      'Penalaran Induktif',
      'Penalaran Matriks',
      'Adaptasi TIK',
    ];
    for (const topic of requiredTopics) {
      const row = (
        await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM questions WHERE topic = $1`, [
          topic,
        ])
      ).rows[0];
      assert.ok(row.c > 0, `Submateri ${topic} harus tersedia di bank soal`);
    }

    const matrixWithAsset = (
      await db.query<{ asset_path: string }>(
        `SELECT asset_path FROM questions WHERE topic = 'Penalaran Matriks' AND asset_path IS NOT NULL`
      )
    ).rows;
    assert.ok(matrixWithAsset.length >= 2);
  });

  it('passing grade boundary evaluation matches Jalur Umum rules (65 / 80 / 166)', () => {
    assert.equal(SKD_2026_POLICY.simulation.passingGrade.TWK, 65);
    assert.equal(SKD_2026_POLICY.simulation.passingGrade.TIU, 80);
    assert.equal(SKD_2026_POLICY.simulation.passingGrade.TKP, 166);

    assert.equal(evaluateSimulationPass(65, 80, 166), true);
    assert.equal(evaluateSimulationPass(120, 140, 200), true);
    assert.equal(evaluateSimulationPass(64, 80, 166), false);
    assert.equal(evaluateSimulationPass(65, 79, 166), false);
    assert.equal(evaluateSimulationPass(65, 80, 165), false);
  });

  it('guest full CAT lifecycle: zero answer leakage, upsert, reload persistence, idempotent finish, review', async () => {
    const guestA = new CookieClient(baseUrl);
    const guestB = new CookieClient(baseUrl);

    const pkgRes = await guestA.request('/api/packages');
    assert.equal(pkgRes.status, 200);
    const simPkg = pkgRes.body.packages.find((p: any) => p.mode === 'SIMULATION');
    assert.ok(simPkg);
    assert.equal(simPkg.questionCount, 110);

    const startRes = await guestA.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ packageId: simPkg.id }),
    });
    assert.equal(startRes.status, 201);
    const sessionId = startRes.body.session.id as string;

    const activeRes = await guestA.request(`/api/sessions/${sessionId}`);
    assert.equal(activeRes.status, 200);
    assert.equal(activeRes.body.session.questions.length, 110);
    assert.ok(activeRes.body.session.remainingSeconds > 5900);

    const serializedActive = JSON.stringify(activeRes.body.session.questions);
    assert.equal(serializedActive.includes('"score"'), false);
    assert.equal(serializedActive.includes('"explanation"'), false);
    assert.equal(serializedActive.includes('"is_correct"'), false);

    const crossGuestGet = await guestB.request(`/api/sessions/${sessionId}`);
    assert.equal(crossGuestGet.status, 404);

    const prematureReview = await guestA.request(`/api/sessions/${sessionId}/review`);
    assert.equal(prematureReview.status, 409);

    const q1 = activeRes.body.session.questions[0];
    const q2 = activeRes.body.session.questions[1];

    const badOptRes = await guestA.request(`/api/sessions/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ questionId: q1.id, selectedOptionId: q2.options[0].id }),
    });
    assert.equal(badOptRes.status, 400);

    const save1 = await guestA.request(`/api/sessions/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ questionId: q1.id, selectedOptionId: q1.options[1].id }),
    });
    assert.equal(save1.status, 200);

    const save2 = await guestA.request(`/api/sessions/${sessionId}/answers/${q1.id}`, {
      method: 'PUT',
      body: JSON.stringify({ selectedOptionId: q1.options[0].id }),
    });
    assert.equal(save2.status, 200);
    assert.equal(save2.body.answer.optionKey, 'A');

    const reloaded = await guestA.request(`/api/sessions/${sessionId}`);
    assert.equal(reloaded.status, 200);
    assert.equal(reloaded.body.session.answers[q1.id].selectedOptionId, q1.options[0].id);

    const finish1 = await guestA.request(`/api/sessions/${sessionId}/finish`, { method: 'POST' });
    assert.equal(finish1.status, 200);
    assert.equal(finish1.body.session.status, 'FINISHED');
    assert.equal(finish1.body.session.scoreTwk, 5);
    assert.equal(finish1.body.session.totalScore, 5);
    assert.equal(finish1.body.session.isPassed, false);

    const finish2 = await guestA.request(`/api/sessions/${sessionId}/finish`, { method: 'POST' });
    assert.equal(finish2.status, 200);
    assert.equal(finish2.body.session.finishedAt, finish1.body.session.finishedAt);
    assert.equal(finish2.body.session.totalScore, 5);

    const postFinishSave = await guestA.request(`/api/sessions/${sessionId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ questionId: q2.id, selectedOptionId: q2.options[0].id }),
    });
    assert.equal(postFinishSave.status, 409);

    const reviewRes = await guestA.request(`/api/sessions/${sessionId}/review`);
    assert.equal(reviewRes.status, 200);
    assert.equal(reviewRes.body.items.length, 110);
    assert.ok(typeof reviewRes.body.items[0].explanation === 'string');
    assert.equal(typeof reviewRes.body.items[0].options[0].score, 'number');

    const crossReview = await guestB.request(`/api/sessions/${sessionId}/review`);
    assert.equal(crossReview.status, 404);
  });

  it('practice mode by subtopic is untimed and never labeled as simulation pass/fail', async () => {
    const guest = new CookieClient(baseUrl);
    const startRes = await guest.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TIU', topic: 'Penalaran Matriks' }),
    });
    assert.equal(startRes.status, 201);
    assert.equal(startRes.body.session.expiresAt, null);

    const sid = startRes.body.session.id as string;
    const active = await guest.request(`/api/sessions/${sid}`);
    assert.equal(active.body.session.remainingSeconds, null);
    assert.ok(active.body.session.questions.every((q: any) => q.topic === 'Penalaran Matriks'));

    const finished = await guest.request(`/api/sessions/${sid}/finish`, { method: 'POST' });
    assert.equal(finished.status, 200);
    assert.equal(finished.body.session.isPassed, null);
  });

  it('drill mode supports limit, shuffle, stock clamping, validation, and keeps full simulation locked', async () => {
    const guest = new CookieClient(baseUrl);

    // 1. Module drill with limit & shuffle
    const drillStart = await guest.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TIU', limit: 10, shuffle: true }),
    });
    assert.equal(drillStart.status, 201);
    assert.equal(drillStart.body.session.questionCount, 10);
    assert.equal(drillStart.body.session.title, 'Latihan TIU · 10 Soal (Acak)');
    assert.equal(drillStart.body.session.expiresAt, null);

    const drillId = drillStart.body.session.id as string;
    const drillActive = await guest.request(`/api/sessions/${drillId}`);
    assert.equal(drillActive.status, 200);
    assert.equal(drillActive.body.session.questions.length, 10);
    assert.deepEqual(
      drillActive.body.session.questions.map((q: any) => q.number),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    );
    assert.ok(drillActive.body.session.questions.every((q: any) => q.subject === 'TIU'));

    const serializedDrill = JSON.stringify(drillActive.body.session.questions);
    assert.equal(serializedDrill.includes('"score"'), false);
    assert.equal(serializedDrill.includes('"explanation"'), false);

    // Answer first question and finish dynamically
    const firstQ = drillActive.body.session.questions[0];
    const saveDrill = await guest.request(`/api/sessions/${drillId}/answer`, {
      method: 'POST',
      body: JSON.stringify({ questionId: firstQ.id, selectedOptionId: firstQ.options[0].id }),
    });
    assert.equal(saveDrill.status, 200);

    const drillFinished = await guest.request(`/api/sessions/${drillId}/finish`, {
      method: 'POST',
    });
    assert.equal(drillFinished.status, 200);
    assert.equal(drillFinished.body.session.status, 'FINISHED');
    assert.equal(drillFinished.body.session.isPassed, null);
    assert.equal(drillFinished.body.session.totalQuestions, 10);
    assert.equal(drillFinished.body.session.questionDistribution.TIU, 10);

    // 2. Topic drill clamps limit safely when limit exceeds available stock
    const topicRow = (
      await db.query<{ c: number }>(
        `SELECT COUNT(*)::int AS c FROM questions WHERE subject = 'TIU' AND topic = 'Penalaran Matriks'`
      )
    ).rows[0];
    const clampedStart = await guest.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'TIU',
        topic: 'Penalaran Matriks',
        limit: 999,
        shuffle: false,
      }),
    });
    assert.equal(clampedStart.status, 201);
    assert.equal(clampedStart.body.session.questionCount, topicRow.c);
    assert.equal(clampedStart.body.session.title, 'Latihan TIU — Penalaran Matriks');

    // 3. Invalid limits rejected with 400 INVALID_LIMIT
    for (const badLimit of [0, -3, 2.5, 'abc']) {
      const badRes = await guest.request('/api/sessions/start', {
        method: 'POST',
        body: JSON.stringify({ subject: 'TWK', limit: badLimit }),
      });
      assert.equal(badRes.status, 400);
      assert.equal(badRes.body.error?.code, 'INVALID_LIMIT');
    }

    // 4. Multi-topic selection with limit & shuffle
    const multiTopics = ['Penalaran Induktif', 'Penalaran Matriks'];
    const multiStock = (
      await db.query<{ c: number }>(
        `SELECT COUNT(*)::int AS c FROM questions WHERE subject = 'TIU' AND topic IN ('Penalaran Induktif', 'Penalaran Matriks')`
      )
    ).rows[0].c;
    const multiLimit = Math.min(4, multiStock);

    const multiStart = await guest.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({
        subject: 'TIU',
        topics: multiTopics,
        limit: multiLimit,
        shuffle: true,
      }),
    });
    assert.equal(multiStart.status, 201);
    assert.equal(multiStart.body.session.questionCount, multiLimit);
    assert.equal(multiStart.body.session.title, `Latihan TIU (2 Topik) · ${multiLimit} Soal (Acak)`);

    const multiActive = await guest.request(`/api/sessions/${multiStart.body.session.id}`);
    assert.equal(multiActive.status, 200);
    assert.equal(multiActive.body.session.topicFilter, 'Penalaran Induktif, Penalaran Matriks');
    assert.ok(
      multiActive.body.session.questions.every(
        (q: any) => q.subject === 'TIU' && multiTopics.includes(q.topic)
      )
    );

    // 5. Invalid topics payloads rejected with 400 INVALID_TOPICS
    for (const badTopics of [[], 'Penalaran Matriks', [''], [123]]) {
      const badTopicRes = await guest.request('/api/sessions/start', {
        method: 'POST',
        body: JSON.stringify({ subject: 'TIU', topics: badTopics }),
      });
      assert.equal(badTopicRes.status, 400);
      assert.equal(badTopicRes.body.error?.code, 'INVALID_TOPICS');
    }

    // 6. Full simulation package ignores limit/shuffle/topics and remains locked to 110 questions
    const simPkg = (
      await db.query<{ id: number }>(`SELECT id FROM packages WHERE mode = 'SIMULATION' LIMIT 1`)
    ).rows[0];
    const simStart = await guest.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ packageId: simPkg.id, limit: 5, shuffle: true }),
    });
    assert.equal(simStart.status, 201);
    assert.equal(simStart.body.session.questionCount, 110);
    assert.ok(simStart.body.session.expiresAt !== null);
  });

  it('rejects answers after server deadline expires and auto-finalizes session', async () => {
    const { services } = createModularRoutes(db, { assetsDir: envConfig.questionAssetsDir });
    const owner: { userId: number | null; guestTokenHash: string | null } = {
      userId: null,
      guestTokenHash: 'expired-test-hash-0001',
    };
    const simPkg = (
      await db.query<{ id: number }>(`SELECT id FROM packages WHERE mode = 'SIMULATION' LIMIT 1`)
    ).rows[0];

    const startTime = Date.UTC(2026, 5, 1, 8, 0, 0);
    const started = await services.sessionsService.startSession(
      owner,
      { packageId: simPkg.id },
      startTime
    );
    const firstQ = (
      await db.query<{ question_id: number }>(
        `SELECT question_id FROM session_questions WHERE session_id = $1 AND question_number = 1`,
        [started.id]
      )
    ).rows[0];
    const firstOpt = (
      await db.query<{ id: number }>(
        `SELECT id FROM options WHERE question_id = $1 LIMIT 1`,
        [firstQ.question_id]
      )
    ).rows[0];

    const afterExpiry = startTime + 101 * 60 * 1000;
    const onExpired = async (o: typeof owner, sid: string, now: number) => {
      await services.resultsService.finishSession(o, sid, now);
    };

    await assert.rejects(
      () =>
        services.answersService.saveAnswer(
          owner,
          started.id,
          firstQ.question_id,
          firstOpt.id,
          onExpired,
          afterExpiry
        ),
      (err: any) => err.status === 409 && err.code === 'SESSION_EXPIRED'
    );

    const summary = await services.resultsService.finishSession(owner, started.id, afterExpiry);
    assert.equal(summary.status, 'FINISHED');
  });

  it('account auth isolates history and logout preserves existing guest history', async () => {
    const client = new CookieClient(baseUrl);

    const guestStart = await client.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TKP', topic: 'Adaptasi TIK' }),
    });
    assert.equal(guestStart.status, 201);
    await client.request(`/api/sessions/${guestStart.body.session.id}/finish`, { method: 'POST' });

    const guestHist1 = await client.request('/api/sessions');
    assert.equal(guestHist1.body.sessions.length, 1);

    const reg = await client.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Budi Santoso',
        email: 'budi.cpns2026@contoh.id',
        password: 'PasswordKuat2026!',
      }),
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.mode, 'USER');

    const userHistEmpty = await client.request('/api/sessions');
    assert.equal(userHistEmpty.body.sessions.length, 0);

    const userStart = await client.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TWK', topic: 'Empat Konsensus Kebangsaan' }),
    });
    await client.request(`/api/sessions/${userStart.body.session.id}/finish`, { method: 'POST' });

    const userHistAfter = await client.request('/api/sessions');
    assert.equal(userHistAfter.body.sessions.length, 1);

    const logoutRes = await client.request('/api/auth/logout', { method: 'POST' });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.mode, 'GUEST');

    const guestHistAfterLogout = await client.request('/api/sessions');
    assert.equal(guestHistAfterLogout.body.sessions.length, 1);
    assert.equal(guestHistAfterLogout.body.sessions[0].id, guestStart.body.session.id);

    const badLogin = await client.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'budi.cpns2026@contoh.id', password: 'SalahPassword!' }),
    });
    assert.equal(badLogin.status, 401);
  });

  it('serves static SVG figural assets safely and blocks path traversal', async () => {
    const client = new CookieClient(baseUrl);
    const okSvg = await client.request('/images/questions/tiu-matriks-01.svg');
    assert.equal(okSvg.status, 200);
    assert.ok(okSvg.headers.get('content-type')?.includes('image/svg+xml'));
    assert.ok(okSvg.headers.get('content-security-policy')?.includes('sandbox'));

    const traversal = await client.request('/images/questions/..%2F..%2Fpackage.json');
    assert.ok(traversal.status === 400 || traversal.status === 404);
  });

  it('supports deleting single history item and clearing all history with ownership isolation', async () => {
    const clientA = new CookieClient(baseUrl);
    const clientB = new CookieClient(baseUrl);

    const s1 = await clientA.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TWK', limit: 2 }),
    });
    const s2 = await clientA.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TIU', limit: 2 }),
    });
    const sOther = await clientB.request('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ subject: 'TKP', limit: 2 }),
    });
    assert.equal(s1.status, 201);
    assert.equal(s2.status, 201);
    assert.equal(sOther.status, 201);

    // Client B cannot delete Client A's session
    const forbiddenDel = await clientB.request(`/api/sessions/${s1.body.session.id}`, {
      method: 'DELETE',
    });
    assert.equal(forbiddenDel.status, 404);

    // Client A deletes one session
    const delOne = await clientA.request(`/api/sessions/${s1.body.session.id}`, {
      method: 'DELETE',
    });
    assert.equal(delOne.status, 200);
    assert.equal(delOne.body.deleted, true);

    const listAfterOne = await clientA.request('/api/sessions');
    assert.equal(listAfterOne.body.sessions.length, 1);
    assert.equal(listAfterOne.body.sessions[0].id, s2.body.session.id);

    // Client A clears all remaining sessions
    const delAll = await clientA.request('/api/sessions', { method: 'DELETE' });
    assert.equal(delAll.status, 200);
    assert.equal(delAll.body.deletedCount, 1);

    const listAfterClear = await clientA.request('/api/sessions');
    assert.equal(listAfterClear.body.sessions.length, 0);

    // Client B's session remains untouched
    const listB = await clientB.request('/api/sessions');
    assert.equal(listB.body.sessions.length, 1);
  });
});
