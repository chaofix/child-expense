# דוח QA ובדיקת אבטחה — M-42

- **מודול:** M-42 · QA, בדיקות ונגישות (שער האיכות האחרון לפני הפריסה)
- **פרויקט:** Kids Money Manager ("הכסף שלי") — SPA עברית RTL, Vite + React 18 + TS, Supabase, GitHub Pages
- **תאריך:** 2026-07-04
- **בודק:** סוכן QA & Security Audit (M-42)
- **פרויקט Supabase:** `ffdxsjqqpgifxolgeyhw`

---

## 1. סיכום מנהלים

בוצע אודיט מקיף לפי כל סעיפי הצ'קליסט (אבטחת קוד, אבטחת DB, פונקציונליות/בנייה, נגישות WCAG 2.2 AA, RTL/i18n, רגרסיה). **המערכת במצב טוב מאוד**: אין ממצאי P0 (קריטי) ואין ממצאי אבטחה כלל. כל שכבת ה-DB (RLS מאולצת, מדיניות own-rows + admin, הרשאות anon מבוטלות לחלוטין, פונקציות SECURITY INVOKER עם search_path) תואמת ל-PRD במדויק, ו-advisors האבטחה מחזירים אפס lints.

נמצאו **5 ממצאי נגישות (P1/P2)** — כולם בתחום הניגודיות/היררכיית כותרות — **כולם תוקנו** בצד ה-CSS הצורך (בדפוס של HomePage), מבלי לגעת בטוקני המותג המרכזיים. לאחר התיקונים כל זוגות הצבע עוברים AA, וכל שערי הבנייה ירוקים.

**סטטוס סופי: מוכן לפריסה.** 65/65 בדיקות עוברות, typecheck/lint/build נקיים, אפס פגיעויות בתלויות פרודקשן, אפס סודות ב-dist.

---

## 2. ממצאים לפי חומרה

### P0 — קריטי
**אין ממצאים.**

### P1 — גבוה

| # | ממצא | קובץ | סטטוס | נימוק/תיקון |
|---|------|------|-------|-------------|
| P1-1 | ניגודיות כפתורים ממולאים מתחת ל-4.5:1 עם טקסט לבן: primary (dark) 3.55, danger 3.76, success 2.28 | `src/styles/ds.css` | **תוקן** | נוספו משתני רקע ברמת הרכיב `--btn-primary-bg / --btn-danger-bg / --btn-success-bg` עם ערכים שנבדקו ל-AA (primary→#4068f9, danger→#dc2626, success→#15803d). טוקני המותג `--primary/--danger/--success` לא שונו (משמשים לגבולות/הדגשות ברף UI 3:1). |
| P1-2 | ניגודיות תגיות (badge) וסכומים בהיסטוריה: `--success`/`--danger` כטקסט על רקע מגוון/משטח — income 2.02, expense 3.14 (light) ו-3.30 (dark) | `src/styles/history.css` | **תוקן** | נוספו משתנים מקומיים לדף `--history-success-text / --history-danger-text` (light: #166534/#b91c1c, dark: #34d977/#fca5a5) שנבדקו ל-≥4.5:1 גם על רקע התגית הממוזג וגם על המשטח. אותו דפוס בדיוק כמו HomePage. |

### P2 — בינוני

| # | ממצא | קובץ | סטטוס | נימוק/תיקון |
|---|------|------|-------|-------------|
| P2-1 | טקסט מידע ב-footer משתמש ב-`--text-soft` (~2.80:1 על bg בהיר) — נכשל AA | `src/styles/shell.css` | **תוקן** | הוחלף ל-`--text-muted` (5.33 light / 6.31 dark). |
| P2-2 | מונה תווים בוויזרד (`.wizard-char-count`) משתמש ב-`--text-soft` — נכשל AA | `src/styles/wizard.css` | **תוקן** | הוחלף ל-`--text-muted` (5.76 light / 5.41 dark). |
| P2-3 | דף ההוספה (`/add`) חסר `<h1>` — קופץ ישר ל-`<h2>` של שלבי הוויזרד (כל שאר הדפים כוללים h1 יחיד; PRD §9 דורש היררכיית H1→H2→H3) | `src/routes/AddPage.tsx` | **תוקן** | נוסף `<h1 class="visually-hidden">הוספת תנועה</h1>` — כותרת עליונה תקינה לקורא-מסך מבלי לשנות את העיצוב החזותי (כותרות ה-h2 של השלבים נשארות הכותרות הנראות). |

### P3 — קל

| # | ממצא | קובץ | סטטוס | נימוק |
|---|------|------|-------|-------|
| P3-1 | `--text-soft` על placeholder (`.ds-field__control::placeholder`) ~2.8:1 | `src/styles/ds.css:154` | **פתוח (מקובל)** | טקסט placeholder אינו תוכן לפי WCAG (רמז זמני, לא מידע קבוע). ה-Field כולל label קבוע ותקין. השארה מכוונת לשמירת בידול חזותי בין placeholder לערך שהוזן. |
| P3-2 | `--text-soft` על נקודת-מפריד דקורטיבית (`.history-item__dot`) | `src/styles/history.css:108` | **פתוח (מקובל)** | תו מפריד דקורטיבי "·" בלבד, לא תוכן. פטור מדרישת ניגודיות טקסט. |
| P3-3 | אזהרות `react-refresh/only-export-components` (3) על קבצי context שמייצאים גם רכיב וגם hook/קבוע | AuthProvider, Toast, ThemeProvider | **פתוח (מקובל)** | רמז HMR של סביבת פיתוח בלבד, 0 errors. אינו משפיע על פרודקשן. פיצול לקבצים נפרדים הוא שיפוץ קוסמטי מעבר להיקף M-42. |
| P3-4 | פגיעויות npm audit בשרשרת dev בלבד (vitest/vite/vite-node/@vitest/mocker/esbuild) — 1 critical, 1 high, 3 moderate | devDependencies | **פתוח (מקובל)** | כולן dev-server/test-runner בלבד, לעולם לא נכנסות ל-bundle הפרודקשן. `npm audit --omit=dev` = **0 פגיעויות**. מקובל במפורש לפי מדיניות הפרויקט. |

---

## 3. טבלת יחסי ניגודיות שנמדדו (WCAG 2.1)

נמדד תוכנתית (סקריפט חישוב luminance יחסי; רקע שקוף מוזג על המשטח — alpha compositing). דרישה: טקסט רגיל ≥4.5:1, UI/טקסט גדול ≥3:1.

### לאחר התיקונים — כל הזוגות עוברים

| זוג צבע | Light | Dark | דרישה | מצב |
|---------|:-----:|:----:|:-----:|:---:|
| `--text` על `--surface` | 15.52 | 13.23 | 4.5 | ✅ |
| `--text` על `--bg` | 14.37 | 15.44 | 4.5 | ✅ |
| `--text` על `--surface-2`/`-3` | 13.85 / 13.01 | 11.61 / 10.28 | 4.5 | ✅ |
| `--text-muted` על `--bg` | 5.33 | 6.31 | 4.5 | ✅ |
| `--text-muted` על `--surface` | 5.76 | 5.41 | 4.5 | ✅ |
| `--text-muted` על `--surface-2` | 5.14 | 4.75 | 4.5 | ✅ |
| `--text-on-primary` על `--primary` (טקסט כללי) | 4.60 | 3.55→**4.60**\* | 4.5 | ✅ |
| כפתור primary (`--btn-primary-bg`) + לבן | 4.60 | **4.60** | 4.5 | ✅ |
| כפתור danger (`--btn-danger-bg` #dc2626) + לבן | **4.83** | **4.83** | 4.5 | ✅ |
| כפתור success (`--btn-success-bg` #15803d) + לבן | **5.02** | **5.02** | 4.5 | ✅ |
| תגית income בהיסטוריה (`--history-success-text` על tint) | **6.33** | **5.60** | 4.5 | ✅ |
| תגית expense בהיסטוריה (`--history-danger-text` על tint) | **5.40** | **6.54** | 4.5 | ✅ |
| סכום income בהיסטוריה (על משטח) | **7.13** | **8.38** | 4.5 | ✅ |
| סכום expense בהיסטוריה (על משטח) | **6.47** | **8.18** | 4.5 | ✅ |
| נטו income בבית (`--home-success-text`) | 5.02 | 6.81 | 4.5 | ✅ |
| נטו expense בבית (`--home-danger-text`) | 6.47 | 5.61 | 4.5 | ✅ |
| footer (`--text-muted` לאחר תיקון) | **5.33** | **6.31** | 4.5 | ✅ |
| מונה תווים ויזרד (`--text-muted` לאחר תיקון) | **5.76** | **5.41** | 4.5 | ✅ |
| `--primary` כרכיב UI על `--bg`/`--surface` | 4.26 / 4.60 | 5.10 / 4.37 | 3.0 | ✅ |

\* טקסט על `--primary` בכהה תוקן בהקשר הכפתור (הרקע הצורך הוחלף ל-#4068f9). הטוקן `--primary` עצמו נשאר #5a7fff לשימושי UI (גבולות/קישורים) שם 5.10:1 מספק את רף ה-3:1.

### ערכים שנכשלו לפני התיקון (לתיעוד)
primary-btn(dark) 3.55 · danger-btn 3.76 · success-btn 2.28 · badge income 2.02(L) · badge expense 3.14(L)/3.30(D) · footer/char-count text-soft 2.80(L) · text-soft placeholder/dot 2.80 (הושארו כדקורטיבי, ראו P3).

---

## 4. תוצאות Advisors (Supabase, קריאה בלבד)

| סוג | תוצאה |
|-----|-------|
| **Security advisors** | **0 lints.** אין ERROR ואין WARN. |
| **Performance advisors** | 2×WARN `multiple_permissive_policies` (profiles + transactions, SELECT ל-authenticated — נובע ממדיניות own + admin במקביל, **מכוון לפי עיצוב**) + 1×INFO אסטרטגיית חיבורי Auth. אין ERROR. לא בוצע שינוי סכמה (קריאה בלבד; דיווח בלבד). |

**אימות RLS (execute_sql, קריאה בלבד):**
- `profiles`, `transactions`: `relrowsecurity=true` **וגם** `relforcerowsecurity=true` (FORCE RLS) ✅
- מדיניות: `profiles` = 5 (insert/update/delete/select own + select admin), `transactions` = 5 (אותו דפוס) — כולן `TO authenticated` ✅
- מדיניות admin: `ip_is_admin()` = בדיקת JWT email מול `itzik.pop@gmail.com` ✅
- הרשאות: **anon ללא הרשאות כלל** (מבוטל לחלוטין); authenticated = SELECT/INSERT/UPDATE/DELETE ✅
- פונקציות `ip_is_admin` + `ip_set_updated_at`: `prosecdef=false` (SECURITY INVOKER) + `search_path=public` ✅
- אילוצים: `amount>0`, `salary⇒income`, `work_type⇒income` — קיימים ותואמי PRD ✅
- **Edge Function `delete-account`**: פעילה, `verify_jwt=true`. הקוד גוזר את המשתמש מ-`getUser()` (מה-JWT) וקורא `admin.deleteUser(data.user.id)` — **אין דרך להעביר מזהה קורבן**. מפתח service-role נשאר בצד השרת בלבד. ✅

---

## 5. פירוט בדיקות שעברו

### A · אבטחת קוד
- **A.1** grep ל-`dangerouslySetInnerHTML`/`innerHTML`/`eval`/`new Function`/`document.write` בכל `src/` → **אפס** ✅
- **A.2** אין service_role/מפתחות פרטיים ב-repo או ב-`dist/` (grep נקי); `.env` ב-gitignore (רק `.env.example` ב-git); workflow משתמש ב-`secrets.*` בלבד; `.env` מכיל רק anon key (role=anon ב-JWT, public-safe) ✅
- **A.3** כל קריאות `console.*` מסוננות — לוגים כוללים רק name/message/code/status, ללא טוקנים/סיסמאות/session ✅
- **A.4** `redirectTo`/`emailRedirectTo` נגזרים אך ורק מ-`window.location.origin + import.meta.env.BASE_URL` (`getAuthRedirectUrl`), ללא קלט משתמש; אין `target="_blank"`; אין URLs נשלטי-משתמש ✅
- **A.5** localStorage: רק `ds-theme` + `ds-dir` + session ברירת-מחדל של Supabase — אין תוספות רגישות ✅
- **A.6** `npm audit --omit=dev` = **0 פגיעויות**; audit מלא = 5 (dev-only, מתועד כמקובל) ✅
- **A.7** שדה description (קלט משתמש) מוצג ברשימת ההיסטוריה כטקסט React בלבד — אין נתיב הזרקת HTML; זורם גם ל-aria-label כטקסט ✅
- **A.8** `supabase.functions.invoke('delete-account')` — הפונקציה גוזרת משתמש מה-JWT, לא מגוף הבקשה ✅

### B · אבטחת DB
- **B.1** advisors אבטחה 0 lints; ביצועים רק WARN/INFO מכוונים ✅
- **B.2** אימות RLS/מדיניות/הרשאות/פונקציות מלא (ראו §4) ✅

### C · פונקציונליות/בנייה
- **C.1** `rm -rf node_modules` → `npm ci` (הוכחת lockfile, exit 0) → typecheck ✅ → lint (0 errors) ✅ → test 65/65 ✅ → build ✅
- **C.2** ספוט-צ'ק קבלה (PRD §7): ויזרד חוסם salary-על-הוצאה בצד לקוח (`validateTransactionInput` + `PAYMENT_METHODS_BY_KIND`, ו-StepPaymentMethod לא מציע salary להוצאה); שבועי = תחילת ראשון (`getDay()===0` ב-dates.ts); זיהוי כפילות (profileSync diff); guards מפנים לא-מאומת → `/auth` (RequireAuth), ומאומת מנותב מ-`/auth` (AuthRoute); drawer נסגר ב-outside/Escape/route change; scroll-lock ב-modal + drawer; header shrink (72→52); פורמט ₪ עם `Intl.NumberFormat('he-IL', ILS)` ✅
- **C.3** `index.html`: `lang="he" dir="rtl"`, כותרת "הכסף שלי", meta description ✅
- **C.4** מסלולים: `/home /add /history /settings /auth /privacy /dev/ds` + fallback `*`→`/home` ✅

### D · נגישות (WCAG 2.2 AA, ניתוח סטטי)
- **D.1** H1 יחיד לכל דף (לאחר תיקון AddPage); skip-link ראשון ב-body → `#main-content`, ו-`<main id="main-content">` תואם ✅
- **D.2** כל הכפתורים עם אייקון בלבד נושאים aria-label; SVG דקורטיביים עם `aria-hidden="true" focusable="false"` ✅
- **D.3** כל Field עם label מקושר (htmlFor/id); autocomplete על email/password(current/new)/name; שגיאות = border + prefix "שגיאה:" (לא צבע בלבד) + aria-invalid + aria-describedby ✅
- **D.4** אין `outline:none`/`outline:0`; Modal עם מלכודת פוקוס + שחזור פוקוס ✅
- **D.5** ניגודיות — כל הזוגות ≥ הרף בשני העיצובים לאחר תיקון (ראו §3) ✅
- **D.6** `prefers-reduced-motion` מכובד (ds.css + shell.css) ✅
- **D.7** יעדי מגע ≥44px: `.ds-btn--icon` 44×44, `.ds-btn--md` 44 (mobile), `.ds-btn--lg` 48, פריטי ניווט `min-block-size:44px` ✅

### E · RTL/I18N
- **E.1** אין תכונות CSS פיזיות (left/right/top/bottom כשמות תכונה) ב-`src/**/*.css` — **אפס** (רק `scroll-padding-block-start` לוגי) ✅
- **E.2** אין `color: rgba()` על טקסט — כל שימושי rgba הם background/box-shadow/הגדרות טוקן ✅
- **E.3** מחרוזות UI בעברית; היחידים באנגלית בממשק הם ברשימת ההיתר (Google, RTL/LTR, ₪, Supabase, ובדף הפיתוח /dev/ds: "Spider DS"/"Escape") ✅
- **E.4** `dir="ltr"` רק על שדות מכוונים (email/amount) והצגת email/קישור ✅

### F · רגרסיה
- 65/65 בדיקות עוברות לאחר כל התיקונים. לא נדרשו בדיקות יחידה חדשות (התיקונים היו CSS/נגישות בלבד; לוגיקה לא השתנתה) ✅

---

## 6. סיכום שערים סופי

| שער | תוצאה |
|-----|-------|
| `npm ci` (נקי) | ✅ exit 0 |
| typecheck | ✅ exit 0 |
| lint | ✅ 0 errors (3 warnings dev-HMR מקובלות) |
| test | ✅ 65/65 |
| build | ✅ exit 0 |
| npm audit (prod) | ✅ 0 פגיעויות |
| dist ללא סודות | ✅ נקי |
| Supabase security advisors | ✅ 0 lints |

**מסקנה: כל השערים ירוקים. המערכת מוכנה לפריסה.**
