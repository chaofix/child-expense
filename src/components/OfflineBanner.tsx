/**
 * M-40 — באנר "אין חיבור לאינטרנט": מאזין לאירועי window online/offline ומציג
 * פס דביק דק בראש התוכן כאשר הדפדפן מדווח שאין חיבור. role="status" (לא alert)
 * כי זה מצב מתמשך ולא הפרעה חד-פעמית שדורשת קטיעת קורא מסך.
 *
 * navigator.onLine הוא ערך ה-boot הראשוני (אמין ברוב הדפדפנים, גם אם לפעמים
 * false-positive ל"מחובר" ברשתות captive-portal) — האירועים הם מקור האמת השוטף.
 */
import { useEffect, useState } from 'react';

function getInitialOnlineStatus(): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean') {
    return true;
  }
  return navigator.onLine;
}

export function OfflineBanner() {
  const [online, setOnline] = useState(getInitialOnlineStatus);

  useEffect(() => {
    function handleOnline() {
      setOnline(true);
    }
    function handleOffline() {
      setOnline(false);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (online) {
    return null;
  }

  return (
    <div className="offline-banner" role="status">
      אין חיבור לאינטרנט — הפעולות לא יישמרו עד שהחיבור יחזור.
    </div>
  );
}
