import crypto from 'crypto';
import type Database from 'better-sqlite3';
import { SKD_2026_POLICY, type OptionKey, type SubjectCode } from '../../shared/constants/policy.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { SessionOwner } from '../../shared/types/identity.js';
import type { PackagesService } from '../packages/index.js';
import type { PracticeService } from '../practice/index.js';
import { createSessionsRepository, type SessionRecord } from './sessions.repository.js';

export type SavedAnswersLookup = (
  sessionId: string
) => Record<number, { selectedOptionId: number | null; optionKey: OptionKey | null }>;

export type ExpireSessionCallback = (
  owner: SessionOwner,
  sessionId: string,
  nowMs: number
) => void;

export function createSessionsService(
  db: Database.Database,
  deps: {
    packagesService: PackagesService;
    practiceService: PracticeService;
  }
) {
  const repo = createSessionsRepository(db);

  function verifyOwnership(owner: SessionOwner, sessionId: string): SessionRecord {
    const session = repo.findById(sessionId);
    if (!session) {
      throw new AppError(404, 'SESSION_NOT_FOUND', 'Sesi ujian tidak ditemukan.');
    }

    const isOwnedByUser = owner.userId !== null && session.user_id === owner.userId;
    const isOwnedByGuest =
      owner.userId === null &&
      owner.guestTokenHash !== null &&
      session.user_id === null &&
      session.guest_token_hash === owner.guestTokenHash;

    // Return 404 consistently to prevent leaking existence of other users' sessions
    if (!isOwnedByUser && !isOwnedByGuest) {
      throw new AppError(404, 'SESSION_NOT_FOUND', 'Sesi ujian tidak ditemukan.');
    }

    return session;
  }

  return {
    db,

    verifyOwnership,

    findById(sessionId: string) {
      return repo.findById(sessionId);
    },

    hasQuestion(sessionId: string, questionId: number): boolean {
      return repo.hasQuestion(sessionId, questionId);
    },

    getQuestionDistribution(sessionId: string) {
      return repo.getQuestionDistribution(sessionId);
    },

    markFinished(input: {
      sessionId: string;
      finishedAt: string;
      scoreTwk: number;
      scoreTiu: number;
      scoreTkp: number;
      totalScore: number;
      isPassed: number | null;
    }) {
      repo.markFinished(input);
    },

    listOwnedSessions(owner: SessionOwner): SessionRecord[] {
      if (owner.userId !== null) {
        return repo.findByUserId(owner.userId);
      }
      if (owner.guestTokenHash) {
        return repo.findByGuestTokenHash(owner.guestTokenHash);
      }
      return [];
    },

    startSession(
      owner: SessionOwner,
      input: {
        packageId?: number;
        packageSlug?: string;
        subject?: SubjectCode;
        topic?: string | null;
        topics?: string[] | null;
        limit?: number | null;
        shuffle?: boolean;
      },
      nowMs: number = Date.now()
    ) {
      if (owner.userId === null && !owner.guestTokenHash) {
        throw new AppError(401, 'IDENTITY_REQUIRED', 'Identitas sesi tidak tersedia.');
      }

      let resolved =
        input.packageId !== undefined || input.packageSlug !== undefined
          ? deps.packagesService.resolvePackageQuestionSet({
              packageId: input.packageId,
              packageSlug: input.packageSlug,
            })
          : input.subject
          ? deps.practiceService.resolvePracticeQuestionSet({
              subject: input.subject,
              topic: input.topic,
              topics: input.topics,
              limit: input.limit,
              shuffle: input.shuffle,
            })
          : null;

      // Allow Drill customization (topics/limit/shuffle) when starting a PRACTICE package directly
      if (
        resolved &&
        resolved.mode === 'PRACTICE' &&
        resolved.subjectFilter &&
        (input.topics !== undefined || input.limit !== undefined || input.shuffle !== undefined)
      ) {
        resolved = deps.practiceService.resolvePracticeQuestionSet({
          subject: resolved.subjectFilter,
          topic: resolved.topicFilter,
          topics: input.topics,
          limit: input.limit,
          shuffle: input.shuffle,
        });
      }

      if (!resolved) {
        throw new AppError(
          400,
          'INVALID_START_PARAMS',
          'Pilih paket atau subtes untuk memulai ujian.'
        );
      }

      const sessionId = crypto.randomUUID();
      const startedAt = new Date(nowMs).toISOString();
      const expiresAt =
        resolved.durationSeconds !== null
          ? new Date(nowMs + resolved.durationSeconds * 1000).toISOString()
          : null;

      repo.createSessionWithSnapshot({
        id: sessionId,
        userId: owner.userId,
        guestTokenHash: owner.userId === null ? owner.guestTokenHash : null,
        packageId: resolved.packageId,
        title: resolved.title,
        mode: resolved.mode,
        subjectFilter: resolved.subjectFilter,
        topicFilter: resolved.topicFilter,
        startedAt,
        expiresAt,
        policyVersion: SKD_2026_POLICY.version,
        questionIds: resolved.questionIds,
      });

      return {
        id: sessionId,
        title: resolved.title,
        mode: resolved.mode,
        status: 'IN_PROGRESS' as const,
        startedAt,
        expiresAt,
        questionCount: resolved.questionIds.length,
        policyVersion: SKD_2026_POLICY.version,
      };
    },

    getActiveSession(
      owner: SessionOwner,
      sessionId: string,
      callbacks: {
        getSavedAnswers: SavedAnswersLookup;
        onExpired?: ExpireSessionCallback;
      },
      nowMs: number = Date.now()
    ) {
      let session = verifyOwnership(owner, sessionId);

      if (
        session.status === 'IN_PROGRESS' &&
        session.expires_at !== null &&
        nowMs >= Date.parse(session.expires_at)
      ) {
        callbacks.onExpired?.(owner, sessionId, nowMs);
        session = verifyOwnership(owner, sessionId);
      }

      const remainingSeconds =
        session.status === 'IN_PROGRESS' && session.expires_at !== null
          ? Math.max(0, Math.ceil((Date.parse(session.expires_at) - nowMs) / 1000))
          : null;

      const questionRows = repo.findActiveQuestions(sessionId);
      const optionRows = repo.findActiveOptions(sessionId);

      const optionsByQ = new Map<
        number,
        { id: number; optionKey: OptionKey; content: string }[]
      >();
      for (const opt of optionRows) {
        const arr = optionsByQ.get(opt.question_id) || [];
        arr.push({
          id: opt.id,
          optionKey: opt.option_key,
          content: opt.content,
        });
        optionsByQ.set(opt.question_id, arr);
      }

      const answers = callbacks.getSavedAnswers(sessionId);

      return {
        id: session.id,
        title: session.title,
        mode: session.mode,
        subjectFilter: session.subject_filter,
        topicFilter: session.topic_filter,
        status: session.status,
        startedAt: session.started_at,
        expiresAt: session.expires_at,
        finishedAt: session.finished_at,
        serverNow: new Date(nowMs).toISOString(),
        remainingSeconds,
        policyVersion: session.policy_version,
        questions: questionRows.map((q) => ({
          number: q.question_number,
          id: q.id,
          subject: q.subject,
          topic: q.topic,
          content: q.content,
          assetPath: q.asset_path,
          options: optionsByQ.get(q.id) || [],
        })),
        answers,
      };
    },
  };
}

export type SessionsService = ReturnType<typeof createSessionsService>;
