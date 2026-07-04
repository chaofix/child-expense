import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type Theme = 'light' | 'dark';
export type Direction = 'rtl' | 'ltr';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  dir: Direction;
  toggleDir: () => void;
}

const THEME_STORAGE_KEY = 'ds-theme';
const DIR_STORAGE_KEY = 'ds-dir';

const ThemeContext = createContext<ThemeContextValue | null>(null);

// Announcement text in Hebrew for each state, read by aria-live region.
const ANNOUNCEMENTS: Record<'theme-light' | 'theme-dark' | 'dir-rtl' | 'dir-ltr', string> = {
  'theme-dark': 'ערכת נושא כהה הופעלה',
  'theme-light': 'ערכת נושא בהירה הופעלה',
  'dir-rtl': 'כיוון ימין לשמאל',
  'dir-ltr': 'כיוון שמאל לימין',
};

function readStoredTheme(): Theme | null {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : null;
}

function readStoredDir(): Direction | null {
  const stored = window.localStorage.getItem(DIR_STORAGE_KEY);
  return stored === 'rtl' || stored === 'ltr' ? stored : null;
}

function detectPreferredTheme(): Theme {
  if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getInitialTheme(): Theme {
  return readStoredTheme() ?? detectPreferredTheme();
}

function getInitialDir(): Direction {
  return readStoredDir() ?? 'rtl';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [dir, setDir] = useState<Direction>(getInitialDir);
  const [announcement, setAnnouncement] = useState('');
  // Skip announcing on the very first render (initial state is not a "change").
  const isFirstRender = useRef(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', 'he');
    window.localStorage.setItem(DIR_STORAGE_KEY, dir);
  }, [dir]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setAnnouncement(ANNOUNCEMENTS[theme === 'dark' ? 'theme-dark' : 'theme-light']);
  }, [theme]);

  useEffect(() => {
    if (isFirstRender.current) {
      return;
    }
    setAnnouncement(ANNOUNCEMENTS[dir === 'rtl' ? 'dir-rtl' : 'dir-ltr']);
  }, [dir]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleDir = useCallback(() => {
    setDir((current) => (current === 'rtl' ? 'ltr' : 'rtl'));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, toggleTheme, dir, toggleDir }),
    [theme, toggleTheme, dir, toggleDir],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="visually-hidden">
        {announcement}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme חייב לפעול בתוך ThemeProvider.');
  }
  return context;
}
