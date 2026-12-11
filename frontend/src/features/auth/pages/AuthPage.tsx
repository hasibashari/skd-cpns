import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { ApiClientError } from '../../../shared/services/httpClient';
import { useAuth } from '../hooks/AuthProvider';

export function AuthPage() {
  const { login, register, mode, user } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (mode === 'USER' && user) {
    return (
      <main className="max-w-md mx-auto px-4 py-10">
        <Card className="p-6 text-center space-y-4">
          <h1 className="text-xl font-bold text-ink-900">Anda sudah masuk</h1>
          <p className="text-sm text-ink-600">
            Akun aktif: <span className="font-semibold text-ink-900">{user.name}</span> (
            {user.email})
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center px-4 py-2.5 text-sm font-semibold text-white bg-brand-600 rounded-xl hover:bg-brand-700"
            >
              Ke Beranda
            </Link>
            <Link
              to="/profil"
              className="min-h-[44px] inline-flex items-center px-4 py-2.5 text-sm font-semibold text-ink-900 border border-border rounded-xl hover:bg-canvas"
            >
              Lihat Profil
            </Link>
          </div>
        </Card>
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
      navigate('/riwayat');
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
    <main className="max-w-md mx-auto px-4 py-6 sm:py-10 space-y-4">
      <button
        type="button"
        onClick={handleGoBack}
        className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali</span>
      </button>

      <Card className="p-5 sm:p-7">
        <div
          role="tablist"
          aria-label="Pilih masuk atau daftar akun"
          className="grid grid-cols-2 p-1 bg-canvas border border-border rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`min-h-[40px] py-2 text-sm font-semibold rounded-[10px] transition-colors cursor-pointer ${
              tab === 'login' ? 'bg-surface text-ink-900 shadow-xs' : 'text-ink-600'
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
            className={`min-h-[40px] py-2 text-sm font-semibold rounded-[10px] transition-colors cursor-pointer ${
              tab === 'register' ? 'bg-surface text-ink-900 shadow-xs' : 'text-ink-600'
            }`}
          >
            Daftar Akun
          </button>
        </div>

        <h1 className="mt-6 text-2xl font-bold text-ink-900">
          {tab === 'login' ? 'Masuk ke Akun Anda' : 'Buat Akun Opsional'}
        </h1>
        <p className="mt-1.5 text-sm text-ink-600 leading-relaxed">
          {tab === 'login'
            ? 'Akses riwayat simulasi dan pembahasan yang tersimpan pada akun Anda.'
            : 'Simpan riwayat hasil ujian secara permanen dan pantau perkembangan skor Anda.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {tab === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-semibold text-ink-900">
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
                className="mt-1.5 w-full min-h-[46px] px-3.5 py-2.5 text-sm sm:text-base bg-surface border border-border rounded-xl text-ink-900 placeholder:text-ink-400"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold text-ink-900">
              Alamat Email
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
              className="mt-1.5 w-full min-h-[46px] px-3.5 py-2.5 text-sm sm:text-base bg-surface border border-border rounded-xl text-ink-900 placeholder:text-ink-400"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-semibold text-ink-900">
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={tab === 'register' ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                className="w-full min-h-[46px] pl-3.5 pr-12 py-2.5 text-sm sm:text-base bg-surface border border-border rounded-xl text-ink-900 placeholder:text-ink-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-ink-600 hover:text-ink-900 rounded-lg cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {tab === 'register' && (
              <p className="mt-1.5 text-xs text-ink-600">
                Gunakan minimal 8 karakter untuk menjaga keamanan akun Anda.
              </p>
            )}
          </div>

          {error && <ErrorAlert message={error} />}

          <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
            {submitting
              ? 'Memproses...'
              : tab === 'login'
              ? 'Masuk'
              : 'Daftar & Masuk'}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-border text-center">
          <p className="text-xs sm:text-sm text-ink-600">
            Ingin langsung berlatih tanpa membuat akun?{' '}
            <Link to="/" className="font-semibold text-brand-600 hover:underline">
              Lanjutkan dengan Mode Tamu
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}
