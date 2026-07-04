/**
 * M-40 — גבול שגיאות ברמת האפליקציה: תופס שגיאות רינדור שלא נתפסו בתוך ה-tree
 * שמתחתיו (React Error Boundary, שחייב class component — אין הוק מקביל) ומציג
 * מסך שגיאה ידידותי בעברית במקום מסך לבן. השגיאה המקורית מודפסת ל-console.error
 * לצורך דיבוג — לעולם לא "נבלעת" בשקט.
 *
 * ממוקם ב-App.tsx בתוך ה-providers (Theme/Toast/Auth) כך שה-DS וה-theme עדיין
 * פעילים כאשר מסך השגיאה מוצג. גבול אחד ברמה העליונה מספיק — אין צורך בגבולות
 * נוספים לכל מסך.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button, Card } from './ds';

export interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, errorInfo.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="error-boundary-page">
        <div className="error-boundary-page__wrap">
          <Card padding="lg">
            <h1 className="error-boundary-page__title">משהו השתבש</h1>
            <p className="error-boundary-page__detail">נסו לרענן את הדף</p>
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="error-boundary-page__btn"
              onClick={this.handleReload}
            >
              רענון
            </Button>
          </Card>
        </div>
      </div>
    );
  }
}
