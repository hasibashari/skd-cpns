import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { subjectFullName } from '../../../shared/constants/subjects';
import type { PolicyConfig, SubjectCode } from '../../../shared/types/domain';
import type { TopicSummary } from '../../packages';

interface SubtestCardsGridProps {
  topics: TopicSummary[];
  policy: PolicyConfig | null;
}

const SUBTEST_META: Record<
  SubjectCode,
  { focus: string; accentText: string; accentBg: string }
> = {
  TWK: {
    focus: 'Nasionalisme, Integritas, Bela Negara, Pilar Negara, Bahasa Negara',
    accentText: 'text-brand-700',
    accentBg: 'bg-brand-50',
  },
  TIU: {
    focus: 'Verbal, Numerik, Penalaran Logis, Analitis, Matriks & Figural',
    accentText: 'text-info',
    accentBg: 'bg-info-soft',
  },
  TKP: {
    focus: 'Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, Anti Radikalisme',
    accentText: 'text-success',
    accentBg: 'bg-success-soft',
  },
};

export function SubtestCardsGrid({ topics, policy }: SubtestCardsGridProps) {
  const subjects: SubjectCode[] = ['TWK', 'TIU', 'TKP'];

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-ink-900">
            Latihan Berdasarkan Subtes
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Pilih subtes SKD untuk berlatih per submateri tanpa batas waktu.
          </p>
        </div>
        <Link
          to="/latihan"
          className="text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline whitespace-nowrap shrink-0"
        >
          Lihat Semua
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {subjects.map((code) => {
          const subjectTopics = topics.filter((t) => t.subject === code);
          const totalQuestions = subjectTopics.reduce((sum, t) => sum + t.questionCount, 0);
          const meta = SUBTEST_META[code];
          const passingGrade = policy?.simulation.passingGrade[code] ?? null;

          return (
            <Link
              key={code}
              to={`/latihan?subtest=${code}`}
              className="group block focus-visible:rounded-2xl"
            >
              <Card
                interactive
                className="h-full flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${meta.accentBg} ${meta.accentText}`}
                    >
                      {code}
                    </span>
                    <span className="text-xs text-ink-600 font-mono tabular-nums">
                      {totalQuestions} soal · {subjectTopics.length} materi
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-ink-900 group-hover:text-brand-700 transition-colors">
                      {subjectFullName(code)}
                    </h3>
                    <p className="mt-1.5 text-sm text-ink-600 leading-relaxed">
                      {meta.focus}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="text-ink-600 font-mono tabular-nums">
                    {passingGrade !== null ? `Ambang PG ≥ ${passingGrade}` : 'Tanpa batas waktu'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform">
                    <span>Pilih</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
