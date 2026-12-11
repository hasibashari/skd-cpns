import { useState } from 'react';
import { BookOpen, Clock, SlidersHorizontal } from 'lucide-react';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
import { EmptyState } from '../../../shared/components/EmptyState';
import { subjectFullName } from '../../../shared/constants/subjects';
import type { SubjectCode } from '../../../shared/types/domain';
import type { PackageItem, TopicSummary } from '../../packages';
import { usePracticeFilter } from '../hooks/usePracticeFilter';

interface PracticeSectionProps {
  packages: PackageItem[];
  topics: TopicSummary[];
  initialSubject?: 'ALL' | SubjectCode;
  onSelectPackage: (pkg: PackageItem) => void;
  onSelectTopic: (topic: TopicSummary) => void;
}

export function PracticeSection({
  packages,
  topics,
  initialSubject = 'ALL',
  onSelectPackage,
  onSelectTopic,
}: PracticeSectionProps) {
  const {
    selectedSubject,
    selectedTopic,
    setSelectedTopic,
    handleSubjectChange,
    practicePackages,
    topicOptionsForDropdown,
    filteredTopics,
  } = usePracticeFilter(packages, topics, initialSubject);

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  return (
    <div className="space-y-8">
      {/* Subtest Tabs + Filter controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter subtes latihan"
          className="flex items-center gap-1.5 p-1 bg-surface border border-border rounded-xl overflow-x-auto no-scrollbar"
        >
          {(['ALL', 'TWK', 'TIU', 'TKP'] as const).map((subj) => {
            const active = selectedSubject === subj;
            return (
              <button
                key={subj}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSubjectChange(subj)}
                className={`min-h-[40px] px-4 py-2 text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-brand-600 text-white'
                    : 'text-ink-600 hover:text-ink-900 hover:bg-canvas'
                }`}
              >
                {subj === 'ALL' ? 'Semua Subtes' : subj}
              </button>
            );
          })}
        </div>

        {/* Desktop topic select */}
        <div className="hidden md:flex items-center gap-3">
          <label
            htmlFor="topic-filter-desktop"
            className="text-sm font-medium text-ink-600 whitespace-nowrap"
          >
            Submateri
          </label>
          <select
            id="topic-filter-desktop"
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="min-h-[44px] min-w-[240px] px-3.5 py-2 text-sm bg-surface border border-border rounded-xl text-ink-900"
          >
            <option value="ALL">Semua Submateri</option>
            {topicOptionsForDropdown.map((t) => (
              <option key={`${t.subject}-${t.topic}`} value={t.topic}>
                {t.subject} — {t.topic} ({t.questionCount} soal)
              </option>
            ))}
          </select>
        </div>

        {/* Mobile bottom sheet trigger */}
        <div className="md:hidden">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            onClick={() => setFilterSheetOpen(true)}
            className="justify-between"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <SlidersHorizontal className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {selectedTopic === 'ALL'
                  ? 'Filter Submateri: Semua'
                  : `Submateri: ${selectedTopic}`}
              </span>
            </span>
            <span className="text-xs font-mono tabular-nums text-ink-600 shrink-0">
              {filteredTopics.length}
            </span>
          </Button>
        </div>
      </div>

      {/* Full Subtest Practice Packages */}
      {selectedTopic === 'ALL' && practicePackages.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-ink-900">Paket Latihan Per Subtes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {practicePackages.map((pkg) => (
              <Card key={pkg.id} interactive className="flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600 font-mono tabular-nums">
                    <span className="font-bold text-brand-700">{pkg.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.questionCount} soal</span>
                    <span aria-hidden="true">·</span>
                    <span>Tanpa batas waktu</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-ink-900">{pkg.title}</h3>
                  <p className="text-sm text-ink-600 leading-relaxed">{pkg.description}</p>
                </div>

                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => onSelectPackage(pkg)}
                  className="text-brand-700 border-brand-100 bg-brand-50 hover:bg-brand-100"
                >
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Mulai Latihan Subtes</span>
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Specific Subtopic Grid */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-bold text-ink-900">Latihan Spesifik per Submateri</h2>
          <span className="text-xs text-ink-600 font-mono tabular-nums whitespace-nowrap">
            {filteredTopics.length} submateri
          </span>
        </div>

        {filteredTopics.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title="Submateri tidak ditemukan"
            description="Tidak ada submateri yang cocok dengan filter yang dipilih."
            action={
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  handleSubjectChange('ALL');
                  setSelectedTopic('ALL');
                }}
              >
                Tampilkan Semua Submateri
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTopics.map((item) => (
              <Card
                key={`${item.subject}-${item.topic}`}
                interactive
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600">
                    <span className="font-bold text-brand-700 font-mono">{item.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.questionCount} soal</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      Untimed
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink-900">{item.topic}</h3>
                  <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
                    {subjectFullName(item.subject)} — pembahasan terperinci setiap soal.
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => onSelectTopic(item)}
                >
                  Pilih Submateri
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Mobile Filter Bottom Sheet */}
      <BottomSheet
        open={filterSheetOpen}
        title="Pilih Submateri"
        subtitle={
          selectedSubject === 'ALL'
            ? 'Semua Subtes SKD'
            : `Subtes ${selectedSubject} — ${subjectFullName(selectedSubject)}`
        }
        onClose={() => setFilterSheetOpen(false)}
      >
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setSelectedTopic('ALL');
              setFilterSheetOpen(false);
            }}
            className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-medium flex items-center justify-between cursor-pointer ${
              selectedTopic === 'ALL'
                ? 'border-brand-600 bg-brand-50 text-brand-700 font-semibold'
                : 'border-border bg-surface text-ink-900 hover:bg-canvas'
            }`}
          >
            <span>Semua Submateri</span>
            <span className="text-xs font-mono tabular-nums text-ink-600">
              {topicOptionsForDropdown.length}
            </span>
          </button>

          {topicOptionsForDropdown.map((t) => {
            const active = selectedTopic === t.topic;
            return (
              <button
                key={`${t.subject}-${t.topic}`}
                type="button"
                onClick={() => {
                  setSelectedTopic(t.topic);
                  setFilterSheetOpen(false);
                }}
                className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm flex items-center justify-between gap-3 cursor-pointer ${
                  active
                    ? 'border-brand-600 bg-brand-50 text-brand-700 font-semibold'
                    : 'border-border bg-surface text-ink-900 hover:bg-canvas'
                }`}
              >
                <span className="truncate">
                  <span className="font-mono font-bold mr-1.5">{t.subject}</span>
                  {t.topic}
                </span>
                <span className="text-xs font-mono tabular-nums text-ink-600 shrink-0">
                  {t.questionCount} soal
                </span>
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </div>
  );
}
