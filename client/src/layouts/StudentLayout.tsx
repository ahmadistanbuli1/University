import {
  BookOpen,
  Bookmark,
  ClipboardList,
  FileBadge,
  FileCheck,
  KeyRound,
  LayoutDashboard,
  Library,
  Newspaper,
  Percent,
  Scale,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { DashboardShell, type NavItem } from './DashboardShell.js';

const navItems: NavItem[] = [
  { to: '/student', labelKey: 'student.dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/courses', labelKey: 'student.courses', icon: BookOpen },
  { to: '/student/study-plan', labelKey: 'student.studyPlan', icon: ClipboardList },
  { to: '/student/grades', labelKey: 'student.grades', icon: TrendingUp },
  { to: '/student/appeals', labelKey: 'student.appeals', icon: Scale },
  { to: '/student/transcripts', labelKey: 'student.transcripts', icon: FileBadge },
  { to: '/student/clearances', labelKey: 'student.clearances', icon: FileCheck },
  { to: '/student/tuition', labelKey: 'student.tuition', icon: Wallet },
  { to: '/student/discounts', labelKey: 'student.discounts', icon: Percent },
  { to: '/student/library', labelKey: 'student.library', icon: Library },
  { to: '/student/favorites', labelKey: 'student.favorites', icon: Bookmark },
  { to: '/student/news', labelKey: 'student.news', icon: Newspaper },
  { to: '/student/security', labelKey: 'student.security', icon: KeyRound },
];

export function StudentLayout() {
  return <DashboardShell titleKey="studentTitle" navItems={navItems} showFaqChat />;
}
