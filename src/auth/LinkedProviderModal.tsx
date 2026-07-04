/**
 * M-21 — מודל התראה: מוצג כאשר newlyLinkedProvider != null, כלומר המשתמש התחבר עכשיו
 * בשיטה נוספת (למשל Google) שהתחברה אוטומטית לחשבון קיים עם אותו אימייל (§6.2 ב-PRD).
 */
import { Button, Modal } from '../components/ds';
import { useAuth } from './AuthProvider';

/** תרגום שם ספק טכני לשם תצוגה בעברית. ספקים לא מוכרים מוצגים כפי שהתקבלו מ-Supabase. */
function providerDisplayName(provider: string): string {
  switch (provider) {
    case 'google':
      return 'Google';
    case 'email':
      return 'אימייל';
    default:
      return provider;
  }
}

export function LinkedProviderModal() {
  const { newlyLinkedProvider, dismissNewlyLinked } = useAuth();
  const open = newlyLinkedProvider != null;
  const providerName = newlyLinkedProvider ? providerDisplayName(newlyLinkedProvider) : '';

  return (
    <Modal
      open={open}
      onClose={dismissNewlyLinked}
      title="החשבון קושר בהצלחה"
      footer={
        <Button variant="primary" onClick={dismissNewlyLinked}>
          הבנתי
        </Button>
      }
    >
      <p>
        האימייל הזה כבר רשום במערכת. חיברנו את ההתחברות עם {providerName} לחשבון הקיים שלך — אפשר
        להמשיך עם כל אחת מהשיטות.
      </p>
    </Modal>
  );
}
