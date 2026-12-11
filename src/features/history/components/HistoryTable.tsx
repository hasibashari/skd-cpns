import { Link } from 'react-router-dom';
import { Card } from '../../../shared/components/Card';
import type { SessionSummary } from '../../../shared/types/domain';
import { formatDateTimeId } from '../../../shared/utils/formatters';
import { SessionStatusLabel } from './SessionStatusLabel';

export function HistoryTable({ sessions }: { sessions: SessionSummary[] }) {
  return (
    <>
      {/* Desktop Table */}
      <Card padded={false} className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-canvas text-xs font-semibold text-ink-600">
                <th className="py-3.5 px-5">Tanggal</th>
                <th className="py-3.5 px-5">Paket / Mode</th>
                <th className="py-3.5 px-4 text-right">TWK</th>
                <th className="py-3.5 px-4 text-right">TIU</th>
                <th className="py-3.5 px-4 text-right">TKP</th>
                <th className="py-3.5 px-4 text-right">Total</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-canvas/70 transition-colors">
                  <td className="py-4 px-5 text-xs text-ink-600 font-mono tabular-nums whitespace-nowrap">
                    {formatDateTimeId(s.finishedAt || s.startedAt)}
                  </td>
                  <td className="py-4 px-5">
                    <p className="font-semibold text-ink-900">{s.title}</p>
                    <p className="text-xs text-ink-600">
                      {s.mode === 'SIMULATION' ? 'Simulasi CAT' : 'Latihan'} · {s.answeredCount}/
                      {s.totalQuestions} terjawab
                    </p>
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-ink-900">
                    {s.questionDistribution.TWK > 0 ? s.scoreTwk : '—'}
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-ink-900">
                    {s.questionDistribution.TIU > 0 ? s.scoreTiu : '—'}
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-ink-900">
                    {s.questionDistribution.TKP > 0 ? s.scoreTkp : '—'}
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums font-bold text-ink-900">
                    {s.status === 'FINISHED' ? s.totalScore : '—'}
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <SessionStatusLabel session={s} />
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    {s.status === 'FINISHED' ? (
                      <Link
                        to={`/hasil/${s.id}`}
                        className="min-h-[40px] inline-flex items-center px-3.5 py-2 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-[10px]"
                      >
                        Lihat Pembahasan
                      </Link>
                    ) : (
                      <Link
                        to={`/ujian/${s.id}`}
                        className="min-h-[40px] inline-flex items-center px-3.5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[10px]"
                      >
                        Lanjutkan
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile List Cards */}
      <div className="md:hidden space-y-3">
        {sessions.map((s) => (
          <Card key={s.id} className="p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-ink-600 font-mono tabular-nums">
                  {formatDateTimeId(s.finishedAt || s.startedAt)}
                </p>
                <h2 className="mt-0.5 text-sm font-bold text-ink-900">{s.title}</h2>
              </div>
              <SessionStatusLabel session={s} />
            </div>

            <div className="grid grid-cols-4 gap-2 text-xs font-mono tabular-nums bg-canvas border border-border/70 p-3 rounded-xl">
              <div>
                <span className="text-ink-600 block">TWK</span>
                <strong className="text-ink-900 text-sm">
                  {s.questionDistribution.TWK > 0 ? s.scoreTwk : '—'}
                </strong>
              </div>
              <div>
                <span className="text-ink-600 block">TIU</span>
                <strong className="text-ink-900 text-sm">
                  {s.questionDistribution.TIU > 0 ? s.scoreTiu : '—'}
                </strong>
              </div>
              <div>
                <span className="text-ink-600 block">TKP</span>
                <strong className="text-ink-900 text-sm">
                  {s.questionDistribution.TKP > 0 ? s.scoreTkp : '—'}
                </strong>
              </div>
              <div>
                <span className="text-ink-600 block">Total</span>
                <strong className="text-ink-900 text-sm">
                  {s.status === 'FINISHED' ? s.totalScore : '—'}
                </strong>
              </div>
            </div>

            {s.status === 'FINISHED' ? (
              <Link
                to={`/hasil/${s.id}`}
                className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-xl"
              >
                Lihat Pembahasan
              </Link>
            ) : (
              <Link
                to={`/ujian/${s.id}`}
                className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl"
              >
                Lanjutkan Ujian
              </Link>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
