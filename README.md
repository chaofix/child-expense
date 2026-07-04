# הכסף שלי — Kids Money Manager

אפליקציית ניהול כספים לילדים ובני נוער עובדים (שמרטפות, שיעורים פרטיים, עבודות מזדמנות). האפליקציה מאפשרת רישום מהיר של הכנסות והוצאות וצפייה בסיכומים יומיים, שבועיים וחודשיים — בממשק בעברית, RTL מלא, מותאם לנייד.

## מחסנית טכנולוגית

- **Vite** — כלי בנייה.
- **React + TypeScript** (strict) — ממשק המשתמש.
- **react-router-dom** (HashRouter) — ניתוב, תואם לאירוח סטטי ב-GitHub Pages.
- **Supabase** — אימות, מסד נתונים (Postgres) ו-Row Level Security.
- **GitHub Pages** — אירוח סטטי, עם פריסה אוטומטית דרך GitHub Actions.

## הרצה מקומית

1. התקנת תלויות:
   ```bash
   npm install
   ```
2. יצירת קובץ סביבה מקומי מתוך הדוגמה, ומילוי הערכים מפרויקט ה-Supabase:
   ```bash
   cp .env.example .env
   ```
3. הרצת שרת הפיתוח:
   ```bash
   npm run dev
   ```

## פקודות זמינות

| פקודה | תיאור |
|---|---|
| `npm run dev` | שרת פיתוח עם רענון חי |
| `npm run build` | בדיקת טיפוסים ובנייה לתיקיית `dist` |
| `npm run preview` | הרצה מקומית של תוצר הבנייה |
| `npm run typecheck` | בדיקת טיפוסים בלבד (ללא בנייה) |
| `npm run lint` | בדיקת איכות קוד עם ESLint |

## פריסה (Deploy)

הפריסה אוטומטית: כל push לענף `main` מפעיל workflow ב-GitHub Actions שבונה את הפרויקט ומפרסם אותו ל-GitHub Pages. משתני הסביבה (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) מוזרקים בזמן הבנייה מתוך Secrets של המאגר — אין צורך (ואסור) להזין אותם ידנית או להעלות קובץ `.env` למאגר.
