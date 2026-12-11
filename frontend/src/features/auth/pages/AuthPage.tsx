import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { ApiClientError } from '../../../shared/services/httpClient';
import { useAuth } from '../hooks/AuthProvider';

export function AuthPage() {
  const { login, register, mode, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    typeof (location.state as { from?: unknown } | null)?.from === 'string'
      ? (location.state as { from: string }).from
      : '/';

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (mode === 'USER' && user) {
    return (
      <main className="mx-auto w-full max-w-md px-4 py-10">
        <div className="rounded-lg border border-outline bg-surface p-6 text-center flex flex-col gap-4">
          <h1 className="text-[20px] leading-[28px] font-semibold text-on-surface">
            Anda sudah masuk
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Akun aktif: <strong className="text-on-surface">{user.name}</strong> ({user.email})
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg bg-primary text-on-primary px-4 py-2 text-[14px] font-semibold hover:bg-primary-hover"
            >
              Ke Beranda
            </Link>
            <Link
              to="/profil"
              className="inline-flex items-center justify-center rounded-lg border border-outline bg-surface text-on-surface px-4 py-2 text-[14px] font-semibold hover:bg-canvas"
            >
              Profil
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Proses autentikasi gagal. Coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <main className="mx-auto w-full max-w-md px-4 py-6 md:py-10 flex flex-col gap-5">
      <div>
        <button
          type="button"
          onClick={handleGoBack}
          className="inline-flex items-center gap-1.5 text-[14px] leading-[20px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Kembali</span>
        </button>
      </div>

      <section className="rounded-lg border border-outline bg-surface p-5 sm:p-6 flex flex-col gap-5">
        {/* Architectural Segmented Switch */}
        <div
          role="tablist"
          aria-label="Pilih masuk atau daftar akun"
          className="grid grid-cols-2 gap-1 rounded-lg border border-outline bg-canvas p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`min-h-[36px] rounded-md py-1.5 text-[13px] leading-[18px] font-semibold transition-colors duration-100 ease-out cursor-pointer ${
              tab === 'login'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`min-h-[36px] rounded-md py-1.5 text-[13px] leading-[18px] font-semibold transition-colors duration-100 ease-out cursor-pointer ${
              tab === 'register'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Daftar
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-on-surface">
            {tab === 'login' ? 'Masuk ke Akun' : 'Buat Akun Baru'}
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            {tab === 'login'
              ? 'Akses riwayat ujian dan pembahasan yang tersimpan.'
              : 'Simpan riwayat simulasi dan perkembangan skor secara permanen.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === 'register' && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-name"
                className="text-[13px] leading-[18px] font-medium text-on-surface"
              >
                Nama Lengkap
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Nadia Pratama"
                className="w-full rounded-lg border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="auth-email"
              className="text-[13px] leading-[18px] font-medium text-on-surface"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              inputMode="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.id"
              className="w-full rounded-lg border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="auth-password"
              className="text-[13px] leading-[18px] font-medium text-on-surface"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={tab === 'register' ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                className="w-full rounded-lg border border-outline bg-surface pl-3.5 pr-11 py-2.5 text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-lg cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && <ErrorAlert message={error} />}

          <Button type="submit" variant="primary" size="md" fullWidth loading={submitting}>
            {submitting ? 'Memproses...' : tab === 'login' ? 'Masuk' : 'Daftar & Masuk'}
          </Button>
        </form>

        <div className="pt-4 border-t border-outline text-center">
          <p className="text-[13px] leading-[18px] text-on-surface-variant">
            Langsung berlatih tanpa akun?{' '}
            <Link to="/" className="font-semibold text-primary hover:underline">
              Lanjutkan Mode Tamu
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
