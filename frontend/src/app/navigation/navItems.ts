import { FilePenLine, History, Home, Timer, User, type LucideIcon } from 'lucide-react';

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
    icon: FilePenLine,
    match: (pathname, search) =>
      pathname.startsWith('/latihan') || (pathname === '/' && search === '?mode=latihan'),
  },
  {
    id: 'simulasi',
    label: 'Simulasi',
    to: '/simulasi',
    icon: Timer,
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
