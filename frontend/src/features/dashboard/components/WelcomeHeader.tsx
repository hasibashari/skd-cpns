import type { AuthUser } from '../../auth';

interface WelcomeHeaderProps {
  authMode: 'GUEST' | 'USER';
  user: AuthUser | null;
}

export function WelcomeHeader({ authMode, user }: WelcomeHeaderProps) {
  return (
    <section className="space-y-1.5">
      <p className="text-xs sm:text-sm font-medium text-ink-600">
        {authMode === 'USER' && user
          ? `Jalur Umum SKD CPNS 2026 — Masuk sebagai ${user.name}`
          : 'Jalur Umum SKD CPNS 2026 — Akses langsung tanpa pendaftaran'}
      </p>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
        {authMode === 'USER' && user
          ? `Selamat datang kembali, ${user.name.split(' ')[0]}`
          : 'Persiapan Ujian CAT SKD CPNS 2026'}
      </h1>
    </section>
  );
}
