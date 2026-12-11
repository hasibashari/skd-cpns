import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck, Type, User } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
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
    <main className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <section>
        <p className="text-xs sm:text-sm font-medium text-ink-600">
          Status Akses & Preferensi Belajar
        </p>
        <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
          Profil
        </h1>
      </section>

      {/* Account / Guest Status Card */}
      <Card className="p-5 sm:p-7 space-y-5">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 font-bold text-lg flex items-center justify-center shrink-0"
          >
            {mode === 'USER' && user ? (
              user.name.slice(0, 1).toUpperCase()
            ) : (
              <User className="w-6 h-6" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-semibold text-brand-700">
              {mode === 'USER' ? 'Akun Terdaftar' : 'Mode Tamu Aktif'}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-ink-900 truncate">
              {mode === 'USER' && user ? user.name : 'Pengguna Tamu'}
            </h2>
            <p className="text-sm text-ink-600 truncate">
              {mode === 'USER' && user
                ? user.email
                : 'Anda dapat langsung mengikuti simulasi CAT dan latihan tanpa mendaftar.'}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-border flex items-start gap-2.5 text-xs sm:text-sm text-ink-600">
          <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {mode === 'USER'
              ? 'Sesi autentikasi disimpan aman menggunakan cookie HttpOnly. Riwayat ujian Anda terisolasi khusus pada akun ini.'
              : 'Riwayat mode tamu tersimpan pada peramban ini. Daftar akun opsional bila ingin mengakses riwayat secara permanen.'}
          </span>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
          {mode === 'USER' && user ? (
            <Button
              variant="secondary"
              size="md"
              loading={loggingOut}
              onClick={() => void handleLogout()}
              className="w-full sm:w-auto text-danger border-danger/30 hover:bg-danger-soft/50"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{loggingOut ? 'Sedang Keluar...' : 'Keluar dari Akun'}</span>
            </Button>
          ) : (
            <Link
              to="/masuk"
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[12px] whitespace-nowrap"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Masuk atau Daftar Akun</span>
            </Link>
          )}
        </div>
      </Card>

      {/* Basic Reading Preference Card */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Type className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-ink-900">Ukuran Teks Soal</h2>
            <p className="mt-1 text-sm text-ink-600">
              Sesuaikan kenyamanan baca teks soal dan pembahasan di layar CAT.
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Pilih ukuran teks soal"
          className="grid grid-cols-2 gap-3"
        >
          {(
            [
              { key: 'normal', title: 'Standar', desc: 'Ukuran bawaan (16 px)' },
              { key: 'large', title: 'Besar', desc: 'Lebih lega untuk baca panjang (17–18 px)' },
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
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-brand-600 bg-brand-50/75 text-ink-900'
                    : 'border-border bg-surface text-ink-900 hover:bg-canvas'
                }`}
              >
                <p className="text-sm font-bold">{opt.title}</p>
                <p className="mt-0.5 text-xs text-ink-600">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </Card>
    </main>
  );
}
