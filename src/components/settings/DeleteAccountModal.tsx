/**
 * M-41 — מחיקת חשבון: מודל אישור עם הקלדת מילת אישור מדויקת ("מחיקה") לפני
 * הפעלת הפעולה הבלתי הפיכה. קורא לפונקציית Edge Function בשם delete-account
 * שמוחקת את משתמש ה-auth (ה-cascade במסד הנתונים דואג למחוק את הפרופיל
 * והתנועות). בהצלחה — טוסט פרידה ואז signOut (ה-session ממילא כבר לא תקף כי
 * המשתמש נמחק בצד השרת). לעולם לא רושמים טוקנים/פרטי session ל-console.
 */
import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib';
import { Button, Field, Modal, useToast } from '../ds';

const CONFIRM_WORD = 'מחיקה';

export interface DeleteAccountModalProps {
  open: boolean;
  onClose: () => void;
}

export function DeleteAccountModal({ open, onClose }: DeleteAccountModalProps) {
  const { showToast } = useToast();
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const isConfirmed = confirmText === CONFIRM_WORD;

  function handleClose() {
    if (deleting) return;
    setConfirmText('');
    onClose();
  }

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isConfirmed || deleting) return;

    setDeleting(true);

    try {
      const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });

      if (error) {
        console.error('[delete-account]', error.message);
        showToast('error', 'מחיקת החשבון נכשלה. נסו שוב או פנו אלינו.');
        setDeleting(false);
        return;
      }

      showToast('success', 'החשבון נמחק. להתראות!');
      await supabase.auth.signOut();
      // אין צורך לאפס state אחרי כאן — RequireAuth יחזיר את המשתמש למסך ההתחברות.
    } catch (e) {
      console.error('[delete-account]', e);
      showToast('error', 'מחיקת החשבון נכשלה. נסו שוב או פנו אלינו.');
      setDeleting(false);
    }
  }

  return (
    <Modal open={open} onClose={handleClose} title="מחיקת חשבון">
      <form onSubmit={(event) => void handleConfirm(event)}>
        <p className="settings-delete-modal__warning" role="alert">
          פעולה זו תמחק לצמיתות את החשבון ואת כל התנועות. אי אפשר לבטל אותה.
        </p>

        <Field
          label="כדי לאשר, כתבו: מחיקה"
          value={confirmText}
          onChange={(event) => setConfirmText(event.target.value)}
          disabled={deleting}
          autoComplete="off"
        />

        <div className="settings-delete-modal__actions">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={deleting}>
            ביטול
          </Button>
          <Button type="submit" variant="danger" loading={deleting} disabled={!isConfirmed}>
            מחיקה לצמיתות
          </Button>
        </div>
      </form>
    </Modal>
  );
}
