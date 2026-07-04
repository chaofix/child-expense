/**
 * טיפוסי TypeScript התואמים לסכימת מסד הנתונים (ראו supabase/migrations/20260704143000_m11_schema_rls.sql)
 * ומיפויי תוויות בעברית לפי ה-PRD (סעיף 15 — נספח ערכים).
 */

export type TransactionKind = 'income' | 'expense';

export type PaymentMethod = 'salary' | 'cash' | 'transfer' | 'bit' | 'paybox' | 'other';

export type WorkType = 'regular' | 'casual';

export type Period = 'daily' | 'weekly' | 'monthly';

/** שורה מלאה מטבלת public.transactions */
export interface Transaction {
  id: string;
  user_id: string;
  kind: TransactionKind;
  amount: number;
  occurred_on: string;
  description: string | null;
  payment_method: PaymentMethod;
  work_type: WorkType | null;
  created_at: string;
  updated_at: string;
}

/**
 * שדות נדרשים/אופציונליים להוספת תנועה חדשה.
 * user_id, id, created_at, updated_at ממולאים אוטומטית ע"י ברירת המחדל/הטריגר בשרת.
 */
export interface TransactionInsert {
  kind: TransactionKind;
  amount: number;
  occurred_on?: string;
  description?: string | null;
  payment_method: PaymentMethod;
  work_type?: WorkType | null;
}

/** שדות הניתנים לעדכון בתנועה קיימת (חלקי — מיזוג עם הערכים הקיימים באחריות הקורא) */
export type TransactionUpdate = Partial<TransactionInsert>;

/** שורה מלאה מטבלת public.profiles */
export interface Profile {
  id: string;
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
  primary_provider: string | null;
  linked_providers: string[];
  birth_date: string | null;
  theme_pref: 'light' | 'dark' | null;
  created_at: string;
  updated_at: string;
}

/** תוויות בעברית — סוג תנועה */
export const KIND_LABELS: Record<TransactionKind, string> = {
  income: 'הכנסה',
  expense: 'הוצאה',
};

/** תוויות בעברית — אמצעי תשלום */
export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  salary: 'משכורת',
  cash: 'מזומן',
  transfer: 'העברה',
  bit: 'ביט',
  paybox: 'פייבוקס',
  other: 'אחר',
};

/** תוויות בעברית — סוג עבודה (הכנסה בלבד) */
export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  regular: 'עבודה קבועה',
  casual: 'עבודה מזדמנת',
};

/** תוויות בעברית — טווח זמן לסיכום */
export const PERIOD_LABELS: Record<Period, string> = {
  daily: 'יומי',
  weekly: 'שבועי',
  monthly: 'חודשי',
};

/** אמצעי התשלום המותרים לפי סוג התנועה (תואם לאילוץ chk_payment_method_by_kind במסד הנתונים) */
export const PAYMENT_METHODS_BY_KIND: Record<TransactionKind, PaymentMethod[]> = {
  income: ['salary', 'cash', 'transfer', 'bit', 'paybox', 'other'],
  expense: ['cash', 'transfer', 'bit', 'paybox', 'other'],
};
