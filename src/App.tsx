import { HashRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ds/Toast';
import { DevDs } from './routes/DevDs';
import { ThemeProvider } from './theme/ThemeProvider';

// מסך זמני — סוכני הפיצ'רים יחליפו את זה במסכים האמיתיים.
function HomePlaceholder() {
  return <h1>שלום</h1>;
}

// Shell is intentionally minimal here — the shell agent will restructure
// layout/navigation later. This wiring only establishes the DS providers
// and the dev kitchen-sink route.
function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <a href="#main-content" className="skip-link">
          דלג לתוכן הראשי
        </a>
        <HashRouter>
          <main id="main-content">
            <Routes>
              <Route path="/" element={<HomePlaceholder />} />
              <Route path="/dev/ds" element={<DevDs />} />
            </Routes>
          </main>
        </HashRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
