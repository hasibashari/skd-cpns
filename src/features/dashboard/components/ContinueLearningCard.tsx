import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, PlayCircle, Timer } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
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
    <Card className="p-5 sm:p-7 flex flex-col justify-between gap-6">
      <div className="space-y-3">
        <p className="text-xs font-semibold text-brand-700">
          {activeSession ? 'Sesi Belum Selesai' : 'Lanjutkan Persiapan SKD'}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-ink-900 tracking-tight">
          {activeSession
            ? activeSession.title
            : 'Simulasi CAT 110 Soal Berbasis Waktu Server'}
        </h2>
        <p className="text-sm sm:text-base text-ink-600 leading-relaxed max-w-2xl">
          {activeSession
            ? `Anda telah menjawab ${activeSession.answeredCount} dari ${activeSession.totalQuestions} soal pada sesi ini. Lanjutkan pengerjaan sebelum batas waktu berakhir.`
            : `Latih manajemen waktu dengan format resmi CAT BKN: ${
                primarySimulation?.questionCount ?? 110
              } soal dalam ${durationMinutes} menit mencakup TWK, TIU, dan TKP lengkap dengan pembahasan.`}
        </p>

        {policy && !activeSession && (
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-600 font-mono tabular-nums">
            <span>TWK ≥ {policy.simulation.passingGrade.TWK}</span>
            <span aria-hidden="true">·</span>
            <span>TIU ≥ {policy.simulation.passingGrade.TIU}</span>
            <span aria-hidden="true">·</span>
            <span>TKP ≥ {policy.simulation.passingGrade.TKP}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {activeSession ? (
          <Link
            to={`/ujian/${activeSession.id}`}
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[12px] whitespace-nowrap"
          >
            <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lanjutkan Sesi Ujian</span>
          </Link>
        ) : primarySimulation ? (
          <Button
            variant="primary"
            size="lg"
            onClick={() => onStartSimulation(primarySimulation)}
            className="w-full sm:w-auto"
          >
            <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mulai Simulasi CAT</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : (
          <Link
            to="/simulasi"
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[12px] whitespace-nowrap"
          >
            <Timer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mulai Simulasi CAT</span>
          </Link>
        )}

        <Link
          to="/latihan"
          className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-ink-900 bg-surface border border-border hover:bg-canvas rounded-[12px] whitespace-nowrap"
        >
          <BookOpen className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
          <span>Mulai Latihan</span>
        </Link>
      </div>
    </Card>
  );
}
