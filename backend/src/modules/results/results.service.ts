import type { DatabasePool, QueryExecutor } from '../../infrastructure/database/connection.js';
import { SKD_2026_POLICY } from '../../shared/constants/policy.js';
import type { SessionOwner } from '../../shared/types/identity.js';
import type { AnswersService } from '../answers/index.js';
import type { SessionRecord, SessionsService } from '../sessions/index.js';
import { computeTotalScore, evaluateSimulationPass } from './results.scoring.js';

export function createResultsService(
  db: DatabasePool,
  deps: {
    sessionsService: SessionsService;
    answersService: AnswersService;
  }
) {
  function buildSessionSummary(
    row: SessionRecord,
    totalQuestions: number,
    distribution: Record<'TWK' | 'TIU' | 'TKP', number>,
    answeredCount: number
  ) {
    return {
      id: row.id,
      title: row.title,
      mode: row.mode,
      subjectFilter: row.subject_filter,
      topicFilter: row.topic_filter,
      status: row.status,
      startedAt: row.started_at,
      expiresAt: row.expires_at,
      finishedAt: row.finished_at,
      scoreTwk: row.score_twk,
      scoreTiu: row.score_tiu,
      scoreTkp: row.score_tkp,
      totalScore: row.total_score,
      isPassed: row.is_passed === null ? null : Boolean(row.is_passed),
      policyVersion: row.policy_version,
      totalQuestions,
      answeredCount,
      questionDistribution: distribution,
      passingGrade:
        row.mode === 'SIMULATION' ? SKD_2026_POLICY.simulation.passingGrade : null,
    };
  }

  async function formatSessionSummary(row: SessionRecord, executor?: QueryExecutor) {
    const [{ totalQuestions, distribution }, answeredCount] = await Promise.all([
      deps.sessionsService.getQuestionDistribution(row.id, executor),
      deps.answersService.countAnswered(row.id, executor),
    ]);
    return buildSessionSummary(row, totalQuestions, distribution, answeredCount);
  }

  async function formatSessionSummariesBatch(rows: SessionRecord[]) {
    if (rows.length === 0) return [];
    const sessionIds = rows.map((r) => r.id);
    const [distMap, answeredMap] = await Promise.all([
      deps.sessionsService.getQuestionDistributionsBatch(sessionIds),
      deps.answersService.countAnsweredBatch(sessionIds),
    ]);

    return rows.map((row) => {
      const dist = distMap.get(row.id) ?? {
        totalQuestions: 0,
        distribution: { TWK: 0, TIU: 0, TKP: 0 },
      };
      const answeredCount = answeredMap.get(row.id) ?? 0;
      return buildSessionSummary(row, dist.totalQuestions, dist.distribution, answeredCount);
    });
  }

  return {
    formatSessionSummary,
    formatSessionSummariesBatch,

    async finishSession(owner: SessionOwner, sessionId: string, nowMs: number = Date.now()) {
      await deps.sessionsService.verifyOwnership(owner, sessionId);

      return db.withTransaction(async (client) => {
        const fresh = (await deps.sessionsService.findById(sessionId, client, true))!;

        // Idempotent: return persisted final score if already finished
        if (fresh.status === 'FINISHED') {
          return formatSessionSummary(fresh, client);
        }

        const scores = await deps.answersService.calculateSubtestScores(sessionId, client);
        const totalScore = computeTotalScore(scores.TWK, scores.TIU, scores.TKP);
        const isPassed =
          fresh.mode === 'SIMULATION'
            ? evaluateSimulationPass(scores.TWK, scores.TIU, scores.TKP)
              ? 1
              : 0
            : null;

        await deps.sessionsService.markFinished(
          {
            sessionId,
            finishedAt: new Date(nowMs).toISOString(),
            scoreTwk: scores.TWK,
            scoreTiu: scores.TIU,
            scoreTkp: scores.TKP,
            totalScore,
            isPassed,
          },
          client
        );

        const updated = (await deps.sessionsService.findById(sessionId, client))!;
        return formatSessionSummary(updated, client);
      });
    },
  };
}

export type ResultsService = ReturnType<typeof createResultsService>;
