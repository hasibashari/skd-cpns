import { BookOpenCheck } from 'lucide-react';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';

interface AboutAppSheetProps {
  open: boolean;
  onClose: () => void;
}

const APP_METADATA = [
  { label: 'Nama Aplikasi', value: 'CAT SKD CPNS 2026', mono: false },
  { label: 'Versi Aplikasi', value: '1.0.0', mono: true },
  { label: 'Format Simulasi', value: 'Jalur Umum (110 Soal, 100 Menit)', mono: false },
  { label: 'Pengembang', value: 'Tim Pengembang CAT SKD', mono: false },
  { label: 'Hak Cipta', value: '© 2026 CAT SKD CPNS', mono: false },
] as const;

export function AboutAppSheet({ open, onClose }: AboutAppSheetProps) {
  return (
    <BottomSheet
      open={open}
      title="Tentang Aplikasi"
      subtitle="Informasi umum, versi, dan ketentuan penggunaan"
      onClose={onClose}
      desktopMaxWidthClass="sm:max-w-lg"
      footer={
        <div className="flex justify-end">
          <Button variant="primary" size="md" onClick={onClose} className="w-full sm:w-auto">
            Tutup
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* App Identity Header */}
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className="w-11 h-11 rounded-lg bg-exam-navy text-white flex items-center justify-center shrink-0"
          >
            <BookOpenCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[16px] leading-[22px] font-bold text-on-surface">
              CAT SKD CPNS 2026
            </h3>
            <p className="mt-1 text-[13px] leading-[19px] text-on-surface-variant">
              Aplikasi simulasi dan latihan mandiri Seleksi Kompetensi Dasar (SKD) CPNS Jalur Umum
              mencakup subtes TWK, TIU, dan TKP dengan penilaian otomatis dan pembahasan lengkap.
            </p>
          </div>
        </div>

        {/* Structured Key-Value Metadata Ledger */}
        <dl className="rounded-lg border border-outline bg-surface divide-y divide-outline">
          {APP_METADATA.map((item) => (
            <div
              key={item.label}
              className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4"
            >
              <dt className="text-[12px] leading-[18px] font-medium text-on-surface-variant">
                {item.label}
              </dt>
              <dd
                className={`text-[13px] leading-[19px] font-semibold text-on-surface ${
                  item.mono ? 'font-mono tabular-nums' : ''
                }`}
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Independent Disclaimer & Privacy Note */}
        <div className="rounded-lg bg-canvas border border-outline p-3.5 space-y-1.5">
          <p className="text-[12px] leading-[17px] font-semibold text-on-surface">
            Catatan &amp; Penafian
          </p>
          <p className="text-[12px] leading-[18px] text-on-surface-variant">
            Aplikasi ini merupakan sarana belajar mandiri dan tidak berafiliasi secara resmi dengan
            Badan Kepegawaian Negara (BKN) maupun instansi pemerintah mana pun. Seluruh hak cipta
            dilindungi.
          </p>
        </div>
      </div>
    </BottomSheet>
  );
}
