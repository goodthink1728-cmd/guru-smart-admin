import { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: string | number;
  badgeVariant?: 'primary' | 'warning' | 'info' | 'neutral';
  isExternal?: boolean;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}
