import { BookOpen, ClipboardList, History, Home, User, type LucideIcon } from 'lucide-react';

export interface NavItem {
  id: 'beranda' | 'latihan' | 'simulasi' | 'riwayat' | 'profil';
  label: string;
  to: string;
  icon: LucideIcon;
  match: (pathname: string, search: string) => boolean;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    id: 'beranda',
    label: 'Beranda',
    to: '/',
    icon: Home,
    match: (pathname, search) =>
      pathname === '/' && search !== '?mode=latihan' && search !== '?mode=simulasi',
  },
  {
    id: 'latihan',
    label: 'Latihan',
    to: '/latihan',
    icon: BookOpen,
    match: (pathname, search) =>
      pathname.startsWith('/latihan') || (pathname === '/' && search === '?mode=latihan'),
  },
  {
    id: 'simulasi',
    label: 'Simulasi',
    to: '/simulasi',
    icon: ClipboardList,
    match: (pathname, search) =>
      pathname.startsWith('/simulasi') || (pathname === '/' && search === '?mode=simulasi'),
  },
  {
    id: 'riwayat',
    label: 'Riwayat',
    to: '/riwayat',
    icon: History,
    match: (pathname) =>
      pathname.startsWith('/riwayat') ||
      pathname.startsWith('/hasil/') ||
      pathname.startsWith('/pembahasan/'),
  },
  {
    id: 'profil',
    label: 'Profil',
    to: '/profil',
    icon: User,
    match: (pathname) => pathname.startsWith('/profil') || pathname.startsWith('/masuk'),
  },
];

export function resolvePageTitle(pathname: string): string {
  if (pathname === '/') return 'Beranda';
  if (pathname.startsWith('/latihan')) return 'Latihan Subtes & Submateri';
  if (pathname.startsWith('/simulasi')) return 'Simulasi CAT Penuh';
  if (pathname.startsWith('/riwayat')) return 'Riwayat Ujian';
  if (pathname.startsWith('/hasil/') || pathname.startsWith('/pembahasan/')) {
    return 'Hasil & Pembahasan';
  }
  if (pathname.startsWith('/profil')) return 'Profil & Preferensi';
  if (pathname.startsWith('/masuk')) return 'Masuk & Daftar Akun';
  return 'CAT SKD 2026';
}
