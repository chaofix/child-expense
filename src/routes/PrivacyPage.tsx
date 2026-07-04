/**
 * M-41 — מדיניות פרטיות (מסלול /privacy). מסלול ציבורי: נגיש גם למי שאינו מחובר
 * (מקושר ב-App.tsx מחוץ ל-RequireAuth), כדי שגם מי שעדיין לא נרשם יוכל לקרוא אותו
 * לפני יצירת חשבון. כתוב בעברית פשוטה וידידותית, מתאים לקהל היעד: ילדים/נערים
 * עובדים (10–17) וההורים שלהם.
 *
 * קישור "חזרה" מוביל תמיד ל-/home: RequireAuth כבר דואג שמשתמש לא מחובר שינווט
 * ל-/home יופנה אוטומטית ל-/auth, כך שקישור יחיד עובד נכון גם למחוברים וגם ללא.
 */
import { Link } from 'react-router-dom';
import { Card } from '../components/ds';
import '../styles/privacy.css';

export function PrivacyPage() {
  return (
    <div className="privacy-page">
      <div className="privacy-page__wrap">
        <Card padding="lg">
          <Link to="/home" className="privacy-page__back">
            → חזרה לאפליקציה
          </Link>

          <h1>מדיניות פרטיות</h1>
          <p className="privacy-page__updated">עודכן לאחרונה: יולי 2026</p>

          <section className="privacy-section">
            <h2>מי אנחנו ומה האפליקציה עושה</h2>
            <p>
              &quot;הכסף שלי&quot; היא אפליקציה שעוזרת לכם לעקוב אחרי הכסף שאתם מרוויחים ומוציאים — הכנסות
              מעבודה והוצאות יומיומיות. אתם מזינים את התנועות שלכם, והאפליקציה מסכמת לכם אותן בצורה
              ברורה.
            </p>
          </section>

          <section className="privacy-section">
            <h2>אילו נתונים נשמרים</h2>
            <p>אנחנו שומרים רק את מה שצריך כדי שהאפליקציה תעבוד:</p>
            <ul className="privacy-list">
              <li>כתובת האימייל שלכם</li>
              <li>שם התצוגה שבחרתם</li>
              <li>התנועות (הכנסות והוצאות) שאתם מזינים בעצמכם</li>
            </ul>
            <p>ותו לא. אנחנו לא אוספים מידע נוסף עליכם.</p>
          </section>

          <section className="privacy-section">
            <h2>למה אנחנו שומרים את זה</h2>
            <p>
              כדי להציג לכם את הסיכומים שלכם — כמה הרווחתם, כמה הוצאתם, ומה נשאר לכם. זו כל המטרה.
            </p>
          </section>

          <section className="privacy-section">
            <h2>איפה זה נשמר</h2>
            <p>
              הנתונים נשמרים אצל ספק בשם Supabase, על שרתים שנמצאים באיחוד האירופי.
            </p>
          </section>

          <section className="privacy-section">
            <h2>מי רואה את הנתונים שלכם</h2>
            <ul className="privacy-list">
              <li>רק אתם, כשאתם מחוברים לחשבון שלכם.</li>
              <li>מנהל המערכת יכול לצפות בנתונים לצורכי תחזוקה בלבד (למשל לתקן תקלה).</li>
              <li>אף אחד אחר. אין פרסומות באפליקציה, ואנחנו לא מוכרים ולא משתפים את המידע שלכם עם אף אחד.</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2>כמה זמן שומרים את הנתונים</h2>
            <p>הנתונים שלכם נשארים במערכת עד שאתם מוחקים אותם או מוחקים את החשבון שלכם.</p>
          </section>

          <section className="privacy-section">
            <h2>הזכויות שלכם</h2>
            <p>אתם תמיד יכולים:</p>
            <ul className="privacy-list">
              <li>לצפות בנתונים שלכם — הם נמצאים באפליקציה עצמה.</li>
              <li>לתקן אותם — לערוך כל תנועה בכל זמן.</li>
              <li>למחוק את החשבון ואת כל הנתונים לגמרי — מתוך מסך ההגדרות.</li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2>הורים ואפוטרופוסים</h2>
            <p>
              אנחנו ממליצים שילד/ה מתחת לגיל 14 ישתמשו באפליקציה בליווי הורה או אפוטרופוס. הורים
              מוזמנים לפנות אלינו בכל שאלה לגבי הפרטיות של הילד/ה שלהם, בכתובת{' '}
              <a href="mailto:itzik.pop@gmail.com" dir="ltr">
                itzik.pop@gmail.com
              </a>
              .
            </p>
          </section>

          <section className="privacy-section">
            <h2>עדכונים למדיניות</h2>
            <p>
              אם נשנה את מדיניות הפרטיות הזו, נעדכן את התאריך שמופיע למעלה בעמוד הזה כדי שתדעו שהיה
              שינוי.
            </p>
          </section>
        </Card>
      </div>
    </div>
  );
}
