/**
 * M-23 — מגירת ניווט למובייל (<768px): off-canvas מכיוון תחילת השורה (inline-start),
 * נפתחת ע"י כפתור ההמבורגר. בזמן שהיא פתוחה: נועלת גלילת body, מציגה שכבת הצללה
 * שקופה-למחצה עם backdrop-filter (glass), ונסגרת בלחיצה על השכבה, ב-Escape, ובכל
 * שינוי מסלול. ניהול פוקוס: בפתיחה — הפוקוס עובר לקישור הניווט הראשון; בסגירה —
 * הפוקוס חוזר לכפתור ההמבורגר שפתח אותה.
 *
 * המגירה נשארת מורכבת (mounted) תמיד ומוסתרת/מוצגת ע"י class + transform, כדי
 * שהמעבר (transition) של 200ms אכן ירוץ בפתיחה/סגירה במקום להופיע/להיעלם בפתאומיות.
 * כאשר סגורה מסומנת aria-hidden, ו-visibility:hidden (ב-CSS) מוציא אותה מסדר
 * המעבר ב-Tab בכל הדפדפנים — כך שאינה נגישה למקלדת/קורא מסך בזמן שהיא off-canvas.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '../ds';
import { CloseIcon } from './icons';
import { NavList } from './NavList';

export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  onSignOut: () => void;
  triggerRef: React.RefObject<HTMLButtonElement>;
}

export function MobileDrawer({ open, onClose, onSignOut, triggerRef }: MobileDrawerProps) {
  const location = useLocation();
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const previousPathRef = useRef(location.pathname);
  const wasOpenRef = useRef(open);

  // נעילת גלילת body + פוקוס ראשוני על הקישור הראשון בזמן שהמגירה פתוחה; בסגירה
  // (מכל סיבה — Escape, קליק על השכבה, שינוי מסלול) הפוקוס חוזר להמבורגר.
  useEffect(() => {
    if (open) {
      const { overflow } = document.body.style;
      document.body.style.overflow = 'hidden';
      firstLinkRef.current?.focus();

      return () => {
        document.body.style.overflow = overflow;
      };
    }

    if (wasOpenRef.current) {
      triggerRef.current?.focus();
    }
    return undefined;
  }, [open, triggerRef]);

  useEffect(() => {
    wasOpenRef.current = open;
  }, [open]);

  // סגירה בשינוי מסלול.
  useEffect(() => {
    if (previousPathRef.current !== location.pathname) {
      previousPathRef.current = location.pathname;
      if (open) {
        onClose();
      }
    }
  }, [location.pathname, open, onClose]);

  // סגירה ב-Escape.
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      <div
        className={['shell-drawer-overlay', open ? '' : 'shell-drawer-overlay--closed']
          .filter(Boolean)
          .join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={['shell-drawer', open ? 'shell-drawer--open' : 'shell-drawer--closed']
          .filter(Boolean)
          .join(' ')}
        role="dialog"
        aria-modal="true"
        aria-label="תפריט ניווט"
        aria-hidden={open ? undefined : true}
      >
        <div className="shell-drawer__header">
          <span className="shell-drawer__title">תפריט</span>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="סגירת תפריט">
            <CloseIcon />
          </Button>
        </div>
        <NavList ref={firstLinkRef} onNavigate={onClose} className="shell-drawer__nav" />
        <div className="shell-drawer__footer">
          <Button variant="ghost" onClick={onSignOut} className="shell-signout-btn">
            התנתקות
          </Button>
        </div>
      </div>
    </>
  );
}
