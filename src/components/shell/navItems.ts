/**
 * M-23 — הגדרת פריטי הניווט המרכזית: מקור אמת יחיד לסרגל הצד (desktop) ולמגירה (mobile).
 */
import type { ComponentType } from 'react';
import { AddIcon, HistoryIcon, HomeIcon, SettingsIcon } from './icons';

export interface NavItem {
  to: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/home', label: 'סקירה', Icon: HomeIcon },
  { to: '/add', label: 'הוספה', Icon: AddIcon },
  { to: '/history', label: 'היסטוריה', Icon: HistoryIcon },
  { to: '/settings', label: 'הגדרות', Icon: SettingsIcon },
];
