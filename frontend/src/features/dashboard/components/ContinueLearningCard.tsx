import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, PlayCircle, Timer } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import type { PolicyConfig, SessionSummary } from '../../../shared/types/domain';
import type { PackageItem } from '../../packages';

interface ContinueLearningCardProps {
  activeSession: SessionSummary | null;
  primarySimulation: PackageItem | null;
  policy: PolicyConfig | null;
  onStartSimulation: (pkg: PackageItem) => void;
}

export function ContinueLearningCard({
  activeSession,
  primarySimulation,
  policy,
  onStartSimulation,
}: ContinueLearningCardProps) {
  const durationMinutes = primarySimulation?.durationSeconds
    ? Math.round(primarySimulation.durationSeconds / 60)
    : 100;

  return (
    <section className="bg-brand-900 text-white border border-brand-900 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
      <div className="space-y-3">
        <p className="text-xs font-semibold text-brand-100">
          {activeSession ? 'Sesi Sedang Berlangsung' : 'Lanjutkan Persiapan SKD'}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {activeSession
            ? activeSession.title
            : 'Simulasi CAT 110 Soal Berbasis Waktu Server'}
        </h2>
        <p className="text-sm sm:text-base text-brand-100/90 leading-relaxed max-w-2xl">
          {activeSession
            ? `Anda telah menjawab ${activeSession.answeredCount} dari ${activeSession.totalQuestions} soal pada sesi ini. Lanjutkan pengerjaan sebelum batas waktu berakhir.`
            : `Latih manajemen waktu dengan format resmi CAT BKN: ${
                primarySimulation?.questionCount ?? 110
              } soal dalam ${durationMinutes} menit mencakup TWK, TIU, dan TKP lengkap dengan pembahasan.`}
        </p>

        {policy && !activeSession && (
          <dl className="pt-2 grid grid-cols-3 gap-3 max-w-md border-t border-white/15">
            <div>
              <dt className="text-[11px] text-brand-100/80">Ambang TWK</dt>
              <dd className="font-mono tabular-nums text-sm font-bold text-white">
                ≥ {policy.simulation.passingGrade.TWK}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-brand-100/80">Ambang TIU</dt>
              <dd className="font-mono tabular-nums text-sm font-bold text-white">
                ≥ {policy.simulation.passingGrade.TIU}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-brand-100/80">Ambang TKP</dt>
              <dd className="font-mono tabular-nums text-sm font-bold text-white">
                ≥ {policy.simulation.passingGrade.TKP}
              </dd>
            </div>
          </dl>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {activeSession ? (
          <Link
            to={`/ujian/${activeSession.id}`}
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-brand-900 bg-white hover:bg-brand-50 rounded-[12px] whitespace-nowrap"
          >
            <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lanjutkan Sesi Ujian</span>
          </Link>
        ) : primarySimulation ? (
          <Button
            variant="secondary"
            size="lg"
            onClick={() => onStartSimulation(primarySimulation)}
            className="w-full sm:w-auto !bg-white !text-brand-900 !border-white hover:!bg-brand-50"
          >
            <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mulai Simulasi CAT</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : (
          <Link
            to="/simulasi"
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-brand-900 bg-white hover:bg-brand-50 rounded-[12px] whitespace-nowrap"
          >
            <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mulai Simulasi CAT</span>
          </Link>
        )}

        <Link
          to="/latihan"
          className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white bg-white/10 border border-white/25 hover:bg-white/20 rounded-[12px] whitespace-nowrap"
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Mulai Latihan</span>
        </Link>
      </div>
    </section>
  );
}
