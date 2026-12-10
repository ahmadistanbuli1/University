import {
  ClipboardList,
  FileBadge,
  FileCheck,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  Newspaper,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { DashboardShell, type NavItem } from './DashboardShell.js';

const navItems: NavItem[] = [
  { to: '/affairs', labelKey: 'affairs.dashboard', icon: LayoutDashboard, end: true },
  { to: '/affairs/students', labelKey: 'affairs.students', icon: Users },
  { to: '/affairs/tuition', labelKey: 'affairs.tuition', icon: Wallet },
  { to: '/affairs/annual-promotion', labelKey: 'affairs.annualPromotion', icon: TrendingUp },
  { to: '/affairs/password-resets', labelKey: 'affairs.passwordResets', icon: KeyRound },
  { to: '/affairs/transcripts', labelKey: 'affairs.transcripts', icon: FileBadge },
  { to: '/affairs/clearances', labelKey: 'affairs.clearances', icon: FileCheck },
  { to: '/affairs/news', labelKey: 'affairs.news', icon: Megaphone },
  { to: '/affairs/mynews', labelKey: 'affairs.myNews', icon: Newspaper },
  { to: '/affairs/activity', labelKey: 'affairs.activity', icon: ClipboardList },
];

export function AffairsLayout() {
  return <DashboardShell titleKey="affairsTitle" navItems={navItems} />;
}
