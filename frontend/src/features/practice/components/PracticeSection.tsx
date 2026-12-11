import { ArrowRight, BookOpen } from 'lucide-react';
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
  onSelectPackage,
  onSelectTopic,
}: PracticeSectionProps) {
  const hasAnyResults = filteredTopics.length > 0 || practicePackages.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Segmented Pill Tab Bar */}
      <div className="overflow-x-auto no-scrollbar">
        <div
          role="tablist"
          aria-label="Filter subtes"
          className="inline-flex items-center gap-1 rounded-full border border-outline bg-surface p-1"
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
                className={`rounded-full px-4 py-1.5 text-[13px] leading-[18px] font-medium whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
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
        <div className="flex flex-col gap-6">
          {/* 2-Column Grid of Topic Cards (3 elements only: tag+count, title, right arrow) */}
          {filteredTopics.length > 0 && (
            <section
              aria-label="Daftar topik latihan"
              className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 items-stretch"
            >
              {filteredTopics.map((item) => (
                <button
                  key={`${item.subject}-${item.topic}`}
                  type="button"
                  onClick={() => onSelectTopic(item)}
                  className="h-full text-left rounded-xl border border-outline bg-surface p-4 md:p-6 flex items-center justify-between gap-4 transition-colors duration-100 ease-out hover:border-primary hover:bg-primary-tint cursor-pointer"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                      {item.subject} · {item.questionCount} Soal
                    </span>
                    <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                      {item.topic}
                    </h2>
                  </div>
                  <ArrowRight
                    className="w-[18px] h-[18px] text-on-surface-variant shrink-0"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </section>
          )}

          {/* Full Subtest Practice Row */}
          {practicePackages.length > 0 && (
            <section aria-label="Latihan subtes penuh" className="flex flex-col gap-2">
              <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                Latihan Subtes Penuh
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 items-stretch">
                {practicePackages.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className="h-full text-left rounded-xl border border-outline bg-surface p-4 flex items-center justify-between gap-3 transition-colors duration-100 ease-out hover:border-primary hover:bg-primary-tint cursor-pointer"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                        {pkg.subject} · {pkg.questionCount} Soal
                      </span>
                      <span className="text-[15px] leading-[22px] font-semibold text-on-surface truncate">
                        {pkg.title}
                      </span>
                    </div>
                    <ArrowRight
                      className="w-[18px] h-[18px] text-on-surface-variant shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
