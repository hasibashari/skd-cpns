import type Database from 'better-sqlite3';
import { SKD_2026_POLICY } from '../../shared/constants/policy.js';
import type { SessionOwner } from '../../shared/types/identity.js';
import type { AnswersService } from '../answers/index.js';
import type { SessionRecord, SessionsService } from '../sessions/index.js';
import { computeTotalScore, evaluateSimulationPass } from './results.scoring.js';

export function createResultsService(
  db: Database.Database,
  deps: {
    sessionsService: SessionsService;
    answersService: AnswersService;
  }
) {
  function formatSessionSummary(row: SessionRecord) {
    const { totalQuestions, distribution } = deps.sessionsService.getQuestionDistribution(row.id);
    const answeredCount = deps.answersService.countAnswered(row.id);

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

  return {
    formatSessionSummary,

    finishSession(owner: SessionOwner, sessionId: string, nowMs: number = Date.now()) {
      deps.sessionsService.verifyOwnership(owner, sessionId);

      const tx = db.transaction(() => {
        const fresh = deps.sessionsService.findById(sessionId)!;

        // Idempotent: return persisted final score if already finished
        if (fresh.status === 'FINISHED') {
          return formatSessionSummary(fresh);
        }

        const scores = deps.answersService.calculateSubtestScores(sessionId);
        const totalScore = computeTotalScore(scores.TWK, scores.TIU, scores.TKP);
        const isPassed =
          fresh.mode === 'SIMULATION'
            ? evaluateSimulationPass(scores.TWK, scores.TIU, scores.TKP)
              ? 1
              : 0
            : null;

        deps.sessionsService.markFinished({
          sessionId,
          finishedAt: new Date(nowMs).toISOString(),
          scoreTwk: scores.TWK,
          scoreTiu: scores.TIU,
          scoreTkp: scores.TKP,
          totalScore,
          isPassed,
        });

        const updated = deps.sessionsService.findById(sessionId)!;
        return formatSessionSummary(updated);
      });

      return tx();
    },
  };
}

export type ResultsService = ReturnType<typeof createResultsService>;
