import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Info, LogOut, User } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import { AboutAppSheet } from '../components/AboutAppSheet';
import { useAuth } from '../hooks/AuthProvider';

export function ProfilePage() {
  const { mode, user, logout } = useAuth();
  const navigate = useNavigate();
  const { fontSize, setFontSize } = useReadingPreference();
  const [loggingOut, setLoggingOut] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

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
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 py-6 md:py-8 flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-outline">
        <h1 className="text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-canvas">
          Profil
        </h1>
      </header>

      {/* Account / Guest Card */}
      <section className="rounded-lg border border-outline bg-surface p-5 sm:p-6 flex flex-col gap-5">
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
            <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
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

      {/* Reading Font Preference (Native Radio Group) */}
      <section className="rounded-lg border border-outline bg-surface p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
            Ukuran Teks Soal
          </h2>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Atur ukuran teks di layar ujian CAT dan pembahasan.
          </p>
        </div>

        <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-0 p-0 m-0">
          <legend className="sr-only">Pilih ukuran teks soal</legend>
          {(
            [
              { key: 'normal', title: 'Standar (17 px)', desc: 'Ukuran bawaan layar ujian CAT' },
              { key: 'large', title: 'Besar (19 px)', desc: 'Lebih lega untuk bacaan panjang' },
            ] as const
          ).map((opt) => {
            const active = fontSize === opt.key;
            return (
              <label
                key={opt.key}
                className={`p-4 rounded-lg border text-left flex items-start justify-between gap-3 transition-colors duration-100 ease-out cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary has-[:focus-visible]:outline-offset-2 ${
                  active
                    ? 'border-primary bg-primary-tint'
                    : 'border-outline bg-surface hover:border-primary/60 hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="reading-font-size"
                  value={opt.key}
                  checked={active}
                  onChange={() => setFontSize(opt.key)}
                  className="sr-only"
                />
                <div>
                  <span className="block text-[14px] leading-[20px] font-semibold text-on-surface">
                    {opt.title}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-[16px] text-on-surface-variant">
                    {opt.desc}
                  </span>
                </div>
                {active && (
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" strokeWidth={2.5} aria-hidden="true" />
                )}
              </label>
            );
          })}
        </fieldset>
      </section>

      {/* About App Menu Section */}
      <section aria-label="Informasi aplikasi" className="rounded-lg border border-outline bg-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-lg bg-primary-tint text-on-primary-tint flex items-center justify-center shrink-0"
            >
              <Info className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0">
              <span className="block text-[15px] leading-[21px] font-semibold text-on-surface">
                Tentang Aplikasi
              </span>
              <span className="block text-[12px] leading-[16px] text-on-surface-variant truncate">
                Versi 1.0.0, pengembang, dan hak cipta
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline font-mono text-[12px] leading-[16px] text-on-surface-variant tabular-nums">
              v1.0.0
            </span>
            <ChevronRight className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          </div>
        </button>
      </section>

      <AboutAppSheet open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </main>
  );
}
