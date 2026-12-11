import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { buttonClasses } from '../../../shared/components/Button';
import type { SessionSummary } from '../../../shared/types/domain';
import { formatDateTimeId } from '../../../shared/utils/formatters';
import { SessionStatusLabel } from './SessionStatusLabel';

interface HistoryTableProps {
  sessions: SessionSummary[];
  onRequestDelete: (session: SessionSummary) => void;
}

export function HistoryTable({ sessions, onRequestDelete }: HistoryTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block rounded-lg border border-outline bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline bg-canvas text-[12px] leading-[16px] font-medium text-on-surface-variant">
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">Sesi</th>
                <th className="py-3 px-3 text-right">TWK</th>
                <th className="py-3 px-3 text-right">TIU</th>
                <th className="py-3 px-3 text-right">TKP</th>
                <th className="py-3 px-3 text-right">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-[14px] leading-[20px]">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-canvas/60 transition-colors duration-100 ease-out">
                  <td className="py-3.5 px-4 font-mono text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                    {formatDateTimeId(s.finishedAt || s.startedAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-on-surface">{s.title}</p>
                    <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                      {s.answeredCount}/{s.totalQuestions} terjawab
                    </p>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-on-surface">
                    {s.questionDistribution.TWK > 0 ? s.scoreTwk : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-on-surface">
                    {s.questionDistribution.TIU > 0 ? s.scoreTiu : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-on-surface">
                    {s.questionDistribution.TKP > 0 ? s.scoreTkp : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-on-surface">
                    {s.status === 'FINISHED' ? s.totalScore : '—'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <SessionStatusLabel session={s} />
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-3">
                      {s.status === 'FINISHED' ? (
                        <Link
                          to={`/hasil/${s.id}`}
                          className="text-[14px] font-semibold text-primary hover:underline"
                        >
                          Hasil &amp; Pembahasan
                        </Link>
                      ) : (
                        <Link
                          to={`/ujian/${s.id}`}
                          className={buttonClasses({ variant: 'primary', size: 'sm' })}
                        >
                          Lanjutkan
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => onRequestDelete(s)}
                        aria-label={`Hapus riwayat ${s.title}`}
                        title="Hapus riwayat"
                        className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg text-on-surface-variant hover:text-error hover:bg-error-tint transition-colors duration-100 ease-out cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden flex flex-col gap-3">
        {sessions.map((s) => (
          <article
            key={s.id}
            className="rounded-lg border border-outline bg-surface p-4 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                  {formatDateTimeId(s.finishedAt || s.startedAt)}
                </p>
                <h2 className="mt-0.5 text-[15px] leading-[22px] font-semibold text-on-surface">
                  {s.title}
                </h2>
              </div>
              <SessionStatusLabel session={s} />
            </div>

            <div className="grid grid-cols-4 gap-2 rounded-lg bg-canvas p-2.5 font-mono text-[12px] tabular-nums">
              <div>
                <span className="text-on-surface-variant block">TWK</span>
                <strong className="text-[14px] text-on-surface">
                  {s.questionDistribution.TWK > 0 ? s.scoreTwk : '—'}
                </strong>
              </div>
              <div>
                <span className="text-on-surface-variant block">TIU</span>
                <strong className="text-[14px] text-on-surface">
                  {s.questionDistribution.TIU > 0 ? s.scoreTiu : '—'}
                </strong>
              </div>
              <div>
                <span className="text-on-surface-variant block">TKP</span>
                <strong className="text-[14px] text-on-surface">
                  {s.questionDistribution.TKP > 0 ? s.scoreTkp : '—'}
                </strong>
              </div>
              <div>
                <span className="text-on-surface-variant block">Total</span>
                <strong className="text-[14px] text-on-surface">
                  {s.status === 'FINISHED' ? s.totalScore : '—'}
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {s.status === 'FINISHED' ? (
                <Link
                  to={`/hasil/${s.id}`}
                  className={buttonClasses({
                    variant: 'secondary',
                    size: 'md',
                    className: 'flex-1 text-primary hover:bg-primary-tint hover:border-primary',
                  })}
                >
                  Hasil &amp; Pembahasan
                </Link>
              ) : (
                <Link
                  to={`/ujian/${s.id}`}
                  className={buttonClasses({ variant: 'primary', size: 'md', className: 'flex-1' })}
                >
                  Lanjutkan
                </Link>
              )}
              <button
                type="button"
                onClick={() => onRequestDelete(s)}
                aria-label={`Hapus riwayat ${s.title}`}
                title="Hapus riwayat"
                className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-lg border border-outline bg-surface text-on-surface-variant hover:text-error hover:border-error hover:bg-error-tint transition-colors duration-100 ease-out cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
