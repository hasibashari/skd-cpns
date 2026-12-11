import { useEffect, useMemo, useState } from 'react';
import type { OptionKey, SubjectCode } from '../../../shared/types/domain';
import type { ActiveQuestion } from '../types/exam.types';

interface NavigationGridProps {
  questions: ActiveQuestion[];
  answers: Record<number, { selectedOptionId: number | null; optionKey: OptionKey | null }>;
  flaggedIds: Record<number, boolean>;
  currentIndex: number;
  answeredCount: number;
  onSelectQuestion: (index: number) => void;
  onOpenFinishModal?: () => void;
  showHeader?: boolean;
}

interface ModuleGroup {
  subject: SubjectCode;
  items: Array<{ question: ActiveQuestion; globalIndex: number }>;
  answeredCount: number;
}

export function NavigationGrid({
  questions,
  answers,
  flaggedIds,
  currentIndex,
  answeredCount,
  onSelectQuestion,
  onOpenFinishModal,
  showHeader = true,
}: NavigationGridProps) {
  const currentSubject = questions[currentIndex]?.subject ?? questions[0]?.subject ?? 'TWK';
  const [selectedSubject, setSelectedSubject] = useState<SubjectCode>(currentSubject);

  useEffect(() => {
    setSelectedSubject(currentSubject);
  }, [currentSubject]);

  const moduleGroups = useMemo<ModuleGroup[]>(() => {
    const order: SubjectCode[] = [];
    const bySubject = new Map<
      SubjectCode,
      Array<{ question: ActiveQuestion; globalIndex: number }>
    >();

    questions.forEach((question, globalIndex) => {
      if (!bySubject.has(question.subject)) {
        order.push(question.subject);
        bySubject.set(question.subject, []);
      }
      bySubject.get(question.subject)!.push({
        question,
        globalIndex,
      });
    });

    return order.map((subject) => {
      const items = bySubject.get(subject)!;
      const modAnswered = items.filter((item) => Boolean(answers[item.question.id]?.selectedOptionId)).length;
      return {
        subject,
        items,
        answeredCount: modAnswered,
      };
    });
  }, [questions, answers]);

  const isMultiModule = moduleGroups.length > 1;
  const activeGroup =
    moduleGroups.find((g) => g.subject === selectedSubject) ?? moduleGroups[0];

  return (
    <div className="flex flex-col gap-4">
      {showHeader && (
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
            Navigasi Soal
          </h2>
          <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
            {answeredCount} / {questions.length}
          </span>
        </div>
      )}

      {isMultiModule && (
        <div
          role="tablist"
          aria-label="Pilih modul ujian"
          className="grid grid-cols-3 gap-1 rounded-lg border border-outline bg-canvas p-1"
        >
          {moduleGroups.map((group) => {
            const active = group.subject === activeGroup?.subject;
            return (
              <button
                key={group.subject}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedSubject(group.subject)}
                className={`rounded-md px-2 py-1.5 text-center transition-colors duration-100 ease-out cursor-pointer ${
                  active
                    ? 'bg-surface text-primary shadow-xs border border-outline/60'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="block text-[12px] leading-[16px] font-semibold">
                  {group.subject}
                </span>
                <span className="block font-mono text-[11px] leading-[14px] tabular-nums opacity-85">
                  {group.answeredCount}/{group.items.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-5 gap-2 max-h-[55vh] lg:max-h-[calc(100vh-340px)] overflow-y-auto pr-0.5">
        {activeGroup?.items.map(({ question: q, globalIndex }) => {
          const savedAns = answers[q.id];
          const isAnswered = Boolean(savedAns?.selectedOptionId);
          const isFlagged = Boolean(flaggedIds[q.id]);
          const isActive = globalIndex === currentIndex;

          const tileClass = isActive
            ? 'border-2 border-primary bg-primary-tint text-on-primary-tint font-semibold'
            : isFlagged
              ? 'border border-warning bg-warning-tint text-on-warning-tint'
              : isAnswered
                ? 'border border-success bg-success-tint text-on-success-tint'
                : 'border border-outline bg-surface text-on-surface-variant hover:border-primary';

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectQuestion(globalIndex)}
              aria-label={`${q.subject} Soal ${q.number}, ${
                isAnswered ? `dijawab ${savedAns?.optionKey}` : 'kosong'
              }${isFlagged ? ', ragu-ragu' : ''}${isActive ? ', sedang aktif' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              className={`h-10 rounded-lg font-mono text-[12px] leading-[16px] font-medium tabular-nums flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer ${tileClass}`}
            >
              {q.number}
            </button>
          );
        })}
      </div>

      {/* 3-Item Calm CAT Legend */}
      <div className="flex items-center justify-between pt-3 border-t border-outline">
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block w-3 h-3 rounded-[4px] bg-success-tint border border-success shrink-0"
            aria-hidden="true"
          />
          <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
            Dijawab
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block w-3 h-3 rounded-[4px] bg-warning-tint border border-warning shrink-0"
            aria-hidden="true"
          />
          <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
            Ragu
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="inline-block w-3 h-3 rounded-[4px] bg-surface border border-outline shrink-0"
            aria-hidden="true"
          />
          <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
            Kosong
          </span>
        </div>
      </div>

      {onOpenFinishModal && (
        <button
          type="button"
          onClick={onOpenFinishModal}
          className="w-full inline-flex items-center justify-center rounded-lg border border-outline bg-surface text-on-surface px-4 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer"
        >
          Selesai Ujian
        </button>
      )}
    </div>
  );
}
