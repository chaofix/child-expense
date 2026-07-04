/**
 * M-23 — מעטפת האפליקציה: כותרת דביקה, סרגל צד ב-desktop (≥768px), מגירת מובייל
 * (<768px), אזור תוכן ראשי (Outlet של react-router), ופוטר. גם ה-LinkedProviderModal
 * מוצג פעם אחת כאן ברמה הגלובלית — הוא מציג את עצמו לפי newlyLinkedProvider.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { LinkedProviderModal } from '../../auth/LinkedProviderModal';
import { useTheme } from '../../theme/ThemeProvider';
import { Button } from '../ds';
import { DirectionIcon, LogoutIcon, MenuIcon, MoonIcon, SunIcon } from './icons';
import { MobileDrawer } from './MobileDrawer';
import { NavList } from './NavList';

const SCROLL_SHRINK_THRESHOLD = 8;

export function AppShell() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme, toggleDir } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // כיווץ הכותרת הדביקה אחרי גלילה של יותר מ-8px.
  useEffect(() => {
    function handleScroll() {
      setShrunk(window.scrollY > SCROLL_SHRINK_THRESHOLD);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="shell-grid">
      <a href="#main-content" className="skip-link">
        דלג לתוכן הראשי
      </a>

      <header className={['shell-header', shrunk ? 'shell-header--shrunk' : ''].filter(Boolean).join(' ')}>
        <div className="shell-header__inner">
          <div className="shell-header__start">
            <Button
              ref={hamburgerRef}
              variant="ghost"
              size="icon"
              className="shell-hamburger"
              onClick={() => setDrawerOpen(true)}
              aria-label="תפריט"
              aria-expanded={drawerOpen}
              aria-controls="shell-mobile-drawer"
            >
              <MenuIcon />
            </Button>
            <Link to="/home" className="shell-title">
              הכסף שלי
            </Link>
          </div>
          <div className="shell-header__end">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleDir} aria-label="החלפת כיוון">
              <DirectionIcon />
            </Button>
          </div>
        </div>
      </header>

      <aside className="shell-sidebar">
        <NavList className="shell-sidebar__nav" />
        <div className="shell-sidebar__footer">
          <Button variant="ghost" onClick={() => void signOut()} className="shell-signout-btn">
            <LogoutIcon />
            <span>התנתקות</span>
          </Button>
        </div>
      </aside>

      <div id="shell-mobile-drawer">
        <MobileDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onSignOut={() => void signOut()}
          triggerRef={hamburgerRef}
        />
      </div>

      <main id="main-content" className="shell-main">
        <div className="shell-content">
          <Outlet />
        </div>
      </main>

      <footer className="shell-footer">
        <span>הכסף שלי · כל הזכויות שמורות 2026</span>
        <Link to="/privacy">מדיניות פרטיות</Link>
        {user ? <span className="shell-status-pill">מחובר</span> : null}
      </footer>

      <LinkedProviderModal />
    </div>
  );
}
