/**
 * קריאת משתני סביבה נדרשים לחיבור ל-Supabase.
 * זורק שגיאה ברורה בעברית אם משתנה חסר, כדי לכשול מוקדם ובבירור.
 */
function readRequiredEnvVar(name: keyof ImportMetaEnv, hebrewLabel: string): string {
  const value = import.meta.env[name];

  if (!value) {
    throw new Error(
      `משתנה הסביבה ${name} (${hebrewLabel}) חסר. יש להגדיר אותו בקובץ .env בהתאם ל-.env.example.`,
    );
  }

  return value;
}

export const SUPABASE_URL = readRequiredEnvVar('VITE_SUPABASE_URL', 'כתובת פרויקט Supabase');

export const SUPABASE_ANON_KEY = readRequiredEnvVar(
  'VITE_SUPABASE_ANON_KEY',
  'מפתח אנונימי של Supabase',
);
