import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, FileText, ShieldCheck, Shuffle } from 'lucide-react';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import type { PolicyConfig, SubjectCode } from '../../../shared/types/domain';
import {
  DEFAULT_PRACTICE_SHUFFLE,
  PRACTICE_ORDER_OPTIONS,
} from '../../../shared/utils/practiceProgress';
import type { TopicSummary } from '../../packages';

export interface QuickPracticeStartPayload {
  subject: SubjectCode;
  topics: string[] | null;
  limit: number | null;
  shuffle: boolean;
}

interface QuickPracticeModalProps {
  subject: SubjectCode | null;
  topics: TopicSummary[];
  practicedTopics: ReadonlySet<string>;
  policy: PolicyConfig | null;
  starting: boolean;
  error: string | null;
  onClose: () => void;
  onStart: (payload: QuickPracticeStartPayload) => void;
}

const SUBJECT_FULL_NAMES: Record<SubjectCode, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensi Umum',
  TKP: 'Tes Karakteristik Pribadi',
};

const DEFAULT_OFFICIAL_MAX: Record<SubjectCode, number> = {
  TWK: 30,
  TIU: 35,
  TKP: 45,
};

function buildCountPresets(effectiveMax: number): Array<number | null> {
  if (effectiveMax <= 1) return effectiveMax === 1 ? [null] : [];
  const candidates = effectiveMax <= 5 ? [3] : [5, 10, 15, 20, 30];
  const valid = candidates.filter((n) => n < effectiveMax);
  return [...valid, null];
}

export function QuickPracticeModal({
  subject,
  topics,
  practicedTopics,
  policy,
  starting,
  error,
  onClose,
  onStart,
}: QuickPracticeModalProps) {
  const subjectTopics = useMemo(
    () => (subject ? topics.filter((t) => t.subject === subject) : []),
    [subject, topics]
  );

  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedLimit, setSelectedLimit] = useState<number | null>(null);
  const [shuffle, setShuffle] = useState<boolean>(DEFAULT_PRACTICE_SHUFFLE);

  useEffect(() => {
    if (!subject) return;
    setSelectedTopics(subjectTopics.map((t) => t.topic));
    setSelectedLimit(null);
    setShuffle(DEFAULT_PRACTICE_SHUFFLE);
  }, [subject, subjectTopics]);

  const officialMax = subject
    ? (policy?.simulation.distribution[subject] ?? DEFAULT_OFFICIAL_MAX[subject])
    : 0;

  const selectedTopicSet = useMemo(() => new Set(selectedTopics), [selectedTopics]);

  const selectedStockCount = useMemo(
    () =>
      subjectTopics.reduce(
        (sum, item) => (selectedTopicSet.has(item.topic) ? sum + item.questionCount : sum),
        0
      ),
    [subjectTopics, selectedTopicSet]
  );

  // Rule: min(official SKD subtest cap, selected stock)
  const effectiveMax = Math.min(officialMax, selectedStockCount);

  useEffect(() => {
    if (selectedLimit !== null && selectedLimit >= effectiveMax) {
      setSelectedLimit(null);
    }
  }, [selectedLimit, effectiveMax]);

  const countPresets = useMemo(() => buildCountPresets(effectiveMax), [effectiveMax]);

  const effectiveCount =
    effectiveMax === 0
      ? 0
      : selectedLimit !== null
        ? Math.min(selectedLimit, effectiveMax)
        : effectiveMax;

  const allSelected =
    subjectTopics.length > 0 && selectedTopics.length === subjectTopics.length;

  const toggleAllTopics = () => {
    if (allSelected) {
      setSelectedTopics([]);
    } else {
      setSelectedTopics(subjectTopics.map((t) => t.topic));
    }
  };

  const toggleTopic = (topicName: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName) ? prev.filter((t) => t !== topicName) : [...prev, topicName]
    );
  };

  const handleConfirm = () => {
    if (!subject || selectedTopics.length === 0 || effectiveCount === 0) return;
    onStart({
      subject,
      topics: allSelected ? null : selectedTopics,
      limit: selectedLimit,
      shuffle,
    });
  };

  return (
    <BottomSheet
      open={Boolean(subject)}
      title={subject ? `Latihan Cepat ${subject}` : ''}
      subtitle={subject ? `${SUBJECT_FULL_NAMES[subject]} — Tanpa Timer` : undefined}
      onClose={onClose}
      closeDisabled={starting}
      desktopMaxWidthClass="sm:max-w-xl"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={starting}
            className="w-full sm:w-auto"
          >
            Batal
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={starting}
            disabled={starting || selectedTopics.length === 0 || effectiveCount === 0}
            onClick={handleConfirm}
            className="w-full sm:w-auto bg-practice hover:bg-practice-hover"
          >
            {starting
              ? 'Menyiapkan...'
              : effectiveCount > 0
                ? `Mulai Latihan (${effectiveCount} Soal)`
                : 'Mulai Latihan'}
          </Button>
        </div>
      }
    >
      {subject && (
        <div className="space-y-4">
          {/* Live Summary Strip */}
          <div className="grid grid-cols-2 gap-4 py-3 border-y border-outline">
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-practice shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-on-surface-variant">Sesi Latihan</p>
                <p className="text-[14px] font-mono font-semibold text-on-surface tabular-nums">
                  {effectiveCount} soal{' '}
                  {effectiveCount > 0 && (
                    <span className="font-sans font-normal text-[12px] text-on-surface-variant">
                      ({shuffle ? 'acak' : 'urut'})
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-practice shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-on-surface-variant">Batas Maksimal</p>
                <p className="text-[14px] font-mono font-semibold text-on-surface tabular-nums">
                  {effectiveMax} soal
                </p>
                <p className="text-[11px] leading-[15px] text-on-surface-variant">
                  {selectedStockCount === 0
                    ? `Standar SKD maks ${officialMax} soal`
                    : selectedStockCount > officialMax
                      ? `Dibatasi standar SKD (dari ${selectedStockCount} stok)`
                      : `Sesuai stok terpilih (maks SKD ${officialMax})`}
                </p>
              </div>
            </div>
          </div>

          {/* Step 1: Multi-Topic Checklist */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                  Pilih Topik
                </span>
                <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                  {selectedTopics.length}/{subjectTopics.length} topik
                </span>
              </div>

              <button
                type="button"
                onClick={toggleAllTopics}
                disabled={starting || subjectTopics.length === 0}
                className="text-[12px] leading-[16px] font-semibold text-practice hover:underline cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {allSelected ? 'Kosongkan' : 'Semua Topik'}
              </button>
            </div>

            <fieldset
              className="max-h-[232px] overflow-y-auto rounded-lg border border-outline bg-surface divide-y divide-outline m-0 p-0"
              aria-label={`Daftar topik ${subject}`}
            >
              {subjectTopics.map((item) => {
                const checked = selectedTopicSet.has(item.topic);
                const practiced = practicedTopics.has(item.topic);
                return (
                  <label
                    key={item.topic}
                    className={`w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors duration-100 ease-out cursor-pointer has-[:disabled]:opacity-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-practice has-[:focus-visible]:-outline-offset-2 ${
                      checked ? 'bg-practice-tint/60 hover:bg-practice-tint' : 'hover:bg-canvas'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={starting}
                      onChange={() => toggleTopic(item.topic)}
                      className="sr-only"
                    />
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 inline-flex items-center justify-center w-[18px] h-[18px] rounded-[5px] border shrink-0 transition-colors duration-100 ease-out ${
                          checked
                            ? 'border-practice bg-practice text-on-practice'
                            : 'border-outline bg-surface text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={2.75} />
                      </span>

                      <div className="min-w-0">
                        <span className="block text-[14px] leading-[20px] font-medium text-on-surface">
                          {item.topic}
                        </span>
                        {practiced && (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium text-success">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Selesai dikerjakan</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums shrink-0">
                      {item.questionCount} soal
                    </span>
                  </label>
                );
              })}
            </fieldset>

            {selectedTopics.length === 0 && (
              <p className="text-[12px] leading-[16px] font-medium text-error">
                Pilih minimal 1 topik untuk memulai latihan.
              </p>
            )}
          </div>

          {/* Step 2: Question Limit & Ordering (Native Radios) */}
          <div className="space-y-4 rounded-lg border border-outline bg-canvas p-4">
            {countPresets.length > 0 && (
              <fieldset className="space-y-2 border-0 p-0 m-0">
                <div className="flex items-center justify-between gap-2">
                  <legend className="text-[13px] leading-[18px] font-semibold text-on-surface">
                    Jumlah Soal
                  </legend>
                  <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                    Maks {effectiveMax} soal
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {countPresets.map((opt) => {
                    const active = selectedLimit === opt;
                    const maxLabel =
                      selectedStockCount > officialMax
                        ? `Maks (${effectiveMax})`
                        : `Semua (${effectiveMax})`;
                    const label = opt === null ? maxLabel : `${opt} Soal`;
                    return (
                      <label
                        key={opt === null ? 'max' : opt}
                        className={`inline-flex items-center justify-center min-h-[40px] px-3.5 py-1.5 rounded-lg border text-[13px] leading-[18px] font-medium font-mono tabular-nums whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer has-[:disabled]:opacity-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-practice has-[:focus-visible]:outline-offset-2 ${
                          active
                            ? 'border-practice bg-practice text-on-practice'
                            : 'border-outline bg-surface text-on-surface hover:border-on-surface-variant/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="quick-practice-limit"
                          value={opt === null ? 'max' : String(opt)}
                          checked={active}
                          disabled={starting}
                          onChange={() => setSelectedLimit(opt)}
                          className="sr-only"
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <fieldset className="space-y-2 border-0 p-0 m-0">
              <legend className="flex items-center gap-1.5 text-[13px] leading-[18px] font-semibold text-on-surface">
                <Shuffle className="w-3.5 h-3.5 text-practice shrink-0" aria-hidden="true" />
                <span>Urutan Soal</span>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {PRACTICE_ORDER_OPTIONS.map((item) => {
                  const active = shuffle === item.value;
                  return (
                    <label
                      key={String(item.value)}
                      className={`min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors duration-100 ease-out cursor-pointer has-[:disabled]:opacity-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-practice has-[:focus-visible]:outline-offset-2 ${
                        active
                          ? 'border-practice bg-practice-tint text-on-surface'
                          : 'border-outline bg-surface text-on-surface hover:border-on-surface-variant/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="quick-practice-order"
                        value={String(item.value)}
                        checked={active}
                        disabled={starting}
                        onChange={() => setShuffle(item.value)}
                        className="sr-only"
                      />
                      <span className="block text-[13px] leading-[18px] font-semibold">
                        {item.label}
                      </span>
                      <span className="block text-[11px] leading-[15px] text-on-surface-variant">
                        {item.desc}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {error && <ErrorAlert message={error} />}
        </div>
      )}
    </BottomSheet>
  );
}
