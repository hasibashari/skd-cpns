import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { EmptyState } from '../../../shared/components/EmptyState';
import type { SubjectCode } from '../../../shared/types/domain';
import type { PackageItem, TopicSummary } from '../../packages';
import type { TopicCompletionFilter } from '../hooks/usePracticeFilter';

interface PracticeSectionProps {
  selectedSubject: 'ALL' | SubjectCode;
  onSelectSubject: (subject: 'ALL' | SubjectCode) => void;
  completionFilter: TopicCompletionFilter;
  onResetFilters: () => void;
  practicePackages: PackageItem[];
  filteredTopics: TopicSummary[];
  completedTopics: ReadonlySet<string>;
  completedSubjects: ReadonlySet<SubjectCode>;
  onSelectPackage: (pkg: PackageItem) => void;
  onSelectTopic: (topic: TopicSummary) => void;
}

const SUBJECT_TABS: Array<{ id: 'ALL' | SubjectCode; label: string }> = [
  { id: 'ALL', label: 'Semua' },
  { id: 'TWK', label: 'TWK' },
  { id: 'TIU', label: 'TIU' },
  { id: 'TKP', label: 'TKP' },
];

export function PracticeSection({
  selectedSubject,
  onSelectSubject,
  completionFilter,
  onResetFilters,
  practicePackages,
  filteredTopics,
  completedTopics,
  completedSubjects,
  onSelectPackage,
  onSelectTopic,
}: PracticeSectionProps) {
  const hasAnyResults = filteredTopics.length > 0 || practicePackages.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Architectural Segmented Tab Bar */}
      <div className="overflow-x-auto no-scrollbar">
        <div
          role="tablist"
          aria-label="Filter subtes"
          className="inline-flex items-center gap-1 rounded-lg border border-outline bg-surface p-1"
        >
          {SUBJECT_TABS.map((tab) => {
            const active = selectedSubject === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectSubject(tab.id)}
                className={`min-h-[36px] rounded-md px-4 py-1.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
                  active
                    ? 'bg-practice text-on-practice'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-canvas'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {!hasAnyResults ? (
        <EmptyState
          icon={<BookOpen className="w-5 h-5" />}
          title="Topik tidak ditemukan"
          description={
            completionFilter === 'done'
              ? 'Belum ada topik yang selesai dikerjakan pada filter ini.'
              : 'Tidak ada topik latihan yang sesuai dengan filter yang dipilih.'
          }
          action={
            <Button variant="secondary" size="md" onClick={onResetFilters}>
              Tampilkan Semua Topik
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-7">
          {/* 2-Column Topic Grid with explicit completion indicators */}
          {filteredTopics.length > 0 && (
            <section
              aria-label="Daftar topik latihan"
              className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 items-stretch"
            >
              {filteredTopics.map((item) => {
                const isDone = completedTopics.has(`${item.subject}::${item.topic}`);
                return (
                  <button
                    key={`${item.subject}-${item.topic}`}
                    type="button"
                    onClick={() => onSelectTopic(item)}
                    className="group h-full text-left rounded-lg border border-outline bg-surface p-4 md:p-5 flex flex-col justify-between gap-3 transition-colors duration-100 ease-out hover:border-practice hover:bg-practice-tint/40 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex flex-col gap-1">
                        <span className="font-mono text-[12px] leading-[16px] font-semibold text-practice">
                          {item.subject}
                        </span>
                        <h2 className="text-[16px] leading-[23px] font-semibold text-on-surface">
                          {item.topic}
                        </h2>
                      </div>
                      <ArrowRight
                        className="w-[18px] h-[18px] text-on-surface-variant group-hover:text-practice shrink-0 mt-1 transition-colors duration-100 ease-out"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="pt-2.5 border-t border-outline/70 flex items-center justify-between gap-2 text-[12px] leading-[16px]">
                      <span className="font-mono font-medium text-on-surface-variant tabular-nums">
                        {item.questionCount} soal
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-success whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Selesai</span>
                        </span>
                      ) : (
                        <span className="text-on-surface-variant whitespace-nowrap">
                          Belum dikerjakan
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </section>
          )}

          {/* Full Subtest Practice Row */}
          {practicePackages.length > 0 && (
            <section aria-label="Latihan subtes penuh" className="flex flex-col gap-3">
              <h2 className="text-[17px] leading-[24px] font-semibold text-on-surface">
                Latihan Subtes Penuh
              </h2>
              <div className="rounded-lg border border-outline bg-surface divide-y divide-outline md:divide-y-0 md:divide-x md:grid md:grid-cols-3">
                {practicePackages.map((pkg) => {
                  const isDone = pkg.subject ? completedSubjects.has(pkg.subject) : false;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => onSelectPackage(pkg)}
                      className="group w-full h-full text-left p-4 flex flex-col justify-between gap-3 transition-colors duration-100 ease-out hover:bg-practice-tint/45 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-mono text-[12px] leading-[16px] font-semibold text-practice">
                            {pkg.subject}
                          </span>
                          <span className="text-[15px] leading-[22px] font-semibold text-on-surface">
                            {pkg.title}
                          </span>
                        </div>
                        <ArrowRight
                          className="w-[18px] h-[18px] text-on-surface-variant group-hover:text-practice shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="pt-2.5 border-t border-outline/70 flex items-center justify-between gap-2 text-[12px] leading-[16px]">
                        <span className="font-mono font-medium text-on-surface-variant tabular-nums">
                          {pkg.questionCount} soal
                        </span>
                        {isDone && (
                          <span className="inline-flex items-center gap-1 font-semibold text-success whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Selesai</span>
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
