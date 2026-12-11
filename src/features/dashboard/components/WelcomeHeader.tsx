import { Link } from 'react-router-dom';
import type { AuthUser } from '../../auth';

interface WelcomeHeaderProps {
  authMode: 'GUEST' | 'USER';
  user: AuthUser | null;
}

export function WelcomeHeader({ authMode, user }: WelcomeHeaderProps) {
  return (
    <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div>
        <p className="text-xs sm:text-sm font-medium text-ink-600">
          Jalur Umum SKD CPNS 2026 ·{' '}
          {authMode === 'USER' && user
            ? `Masuk sebagai ${user.name}`
            : 'Mode Tamu — langsung berlatih tanpa daftar'}
        </p>
        <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
          {authMode === 'USER' && user
            ? `Selamat datang kembali, ${user.name.split(' ')[0]}`
            : 'Siapkan Diri Menghadapi CAT SKD 2026'}
        </h1>
      </div>

      {authMode === 'GUEST' && (
        <Link
          to="/masuk"
          className="self-start sm:self-auto text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline whitespace-nowrap"
        >
          Simpan progres dengan akun
        </Link>
      )}
    </section>
  );
}
