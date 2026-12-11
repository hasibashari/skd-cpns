import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import { useAuth } from '../hooks/AuthProvider';

export function ProfilePage() {
  const { mode, user, logout } = useAuth();
  const navigate = useNavigate();
  const { fontSize, setFontSize } = useReadingPreference();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 pt-6 md:py-8 flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-canvas">
          Profil
        </h1>
      </header>

      {/* Account / Guest Card */}
      <section className="rounded-xl border border-outline bg-surface p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="w-11 h-11 rounded-lg bg-primary-tint text-on-primary-tint font-semibold text-[16px] flex items-center justify-center shrink-0"
          >
            {mode === 'USER' && user ? (
              user.name.slice(0, 1).toUpperCase()
            ) : (
              <User className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0 flex-1 flex flex-col gap-0.5">
            <span className="text-[12px] leading-[16px] font-medium text-on-primary-tint">
              {mode === 'USER' ? 'Akun Terdaftar' : 'Mode Tamu'}
            </span>
            <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface truncate">
              {mode === 'USER' && user ? user.name : 'Pengguna Tamu'}
            </h2>
            <p className="text-[14px] leading-[20px] text-on-surface-variant">
              {mode === 'USER' && user
                ? user.email
                : 'Riwayat tersimpan di peramban ini. Masuk atau daftar untuk menyimpan riwayat permanen.'}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-outline flex flex-col sm:flex-row sm:items-center gap-3">
          {mode === 'USER' && user ? (
            <Button
              variant="secondary"
              size="md"
              loading={loggingOut}
              onClick={() => void handleLogout()}
              className="w-full sm:w-auto text-error border-error/30 hover:bg-error-tint"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{loggingOut ? 'Keluar...' : 'Keluar dari Akun'}</span>
            </Button>
          ) : (
            <Link
              to="/masuk"
              state={{ from: '/profil' }}
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-primary text-on-primary px-4 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out"
            >
              Masuk atau Daftar
            </Link>
          )}
        </div>
      </section>

      {/* Reading Font Preference Card */}
      <section className="rounded-xl border border-outline bg-surface p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
            Ukuran Teks Soal
          </h2>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Atur ukuran teks di layar ujian CAT dan pembahasan.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Pilih ukuran teks soal"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {(
            [
              { key: 'normal', title: 'Standar', desc: '17 px · Ukuran bawaan layar CAT' },
              { key: 'large', title: 'Besar', desc: '19 px · Lebih lega untuk baca panjang' },
            ] as const
          ).map((opt) => {
            const active = fontSize === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFontSize(opt.key)}
                className={`p-4 rounded-lg border text-left transition-colors duration-100 ease-out cursor-pointer ${
                  active
                    ? 'border-primary bg-primary-tint'
                    : 'border-outline bg-surface hover:border-primary hover:bg-primary-tint'
                }`}
              >
                <p className="text-[14px] leading-[20px] font-semibold text-on-surface">
                  {opt.title}
                </p>
                <p className="mt-0.5 text-[12px] leading-[16px] text-on-surface-variant">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
