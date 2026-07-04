import { describe, expect, it } from 'vitest';
import { validateTransactionInput, validateTransactionUpdate } from './validation';
import type { TransactionInsert } from './types';

const validIncome: TransactionInsert = {
  kind: 'income',
  amount: 100,
  payment_method: 'salary',
  work_type: 'regular',
};

const validExpense: TransactionInsert = {
  kind: 'expense',
  amount: 50,
  payment_method: 'cash',
};

describe('validateTransactionInput — amount', () => {
  it('accepts a valid positive amount', () => {
    expect(validateTransactionInput(validIncome)).toBeNull();
  });

  it('rejects a zero amount', () => {
    expect(validateTransactionInput({ ...validExpense, amount: 0 })).not.toBeNull();
  });

  it('rejects a negative amount', () => {
    expect(validateTransactionInput({ ...validExpense, amount: -10 })).not.toBeNull();
  });

  it('rejects NaN', () => {
    expect(validateTransactionInput({ ...validExpense, amount: Number.NaN })).not.toBeNull();
  });

  it('rejects Infinity', () => {
    expect(
      validateTransactionInput({ ...validExpense, amount: Number.POSITIVE_INFINITY }),
    ).not.toBeNull();
  });

  it('accepts the maximum allowed amount (9999999999.99)', () => {
    expect(validateTransactionInput({ ...validExpense, amount: 9999999999.99 })).toBeNull();
  });

  it('rejects an amount exceeding the numeric(12,2) column limit', () => {
    expect(validateTransactionInput({ ...validExpense, amount: 10000000000 })).not.toBeNull();
  });
});

describe('validateTransactionInput — occurred_on', () => {
  it('accepts a valid ISO date', () => {
    expect(validateTransactionInput({ ...validExpense, occurred_on: '2026-07-04' })).toBeNull();
  });

  it('accepts a missing occurred_on (defaults to current_date server-side)', () => {
    const { occurred_on: _unused, ...rest } = { ...validExpense, occurred_on: undefined };
    void _unused;
    expect(validateTransactionInput(rest)).toBeNull();
  });

  it('rejects a malformed date string', () => {
    expect(
      validateTransactionInput({ ...validExpense, occurred_on: 'not-a-date' }),
    ).not.toBeNull();
  });

  it('rejects an impossible calendar date (Feb 30)', () => {
    expect(
      validateTransactionInput({ ...validExpense, occurred_on: '2026-02-30' }),
    ).not.toBeNull();
  });

  it('rejects month 13', () => {
    expect(
      validateTransactionInput({ ...validExpense, occurred_on: '2026-13-01' }),
    ).not.toBeNull();
  });

  it('accepts Feb 29 on a leap year', () => {
    expect(
      validateTransactionInput({ ...validExpense, occurred_on: '2028-02-29' }),
    ).toBeNull();
  });

  it('rejects Feb 29 on a non-leap year', () => {
    expect(
      validateTransactionInput({ ...validExpense, occurred_on: '2026-02-29' }),
    ).not.toBeNull();
  });
});

describe('validateTransactionInput — salary ⇒ income (chk_payment_method_by_kind)', () => {
  it('accepts salary for income', () => {
    expect(
      validateTransactionInput({ ...validIncome, payment_method: 'salary' }),
    ).toBeNull();
  });

  it('rejects salary for expense', () => {
    expect(
      validateTransactionInput({ ...validExpense, payment_method: 'salary' } as TransactionInsert),
    ).not.toBeNull();
  });

  it('accepts all non-salary payment methods for expense', () => {
    const methods = ['cash', 'transfer', 'bit', 'paybox', 'other'] as const;
    for (const payment_method of methods) {
      expect(validateTransactionInput({ ...validExpense, payment_method })).toBeNull();
    }
  });

  it('accepts all payment methods for income', () => {
    const methods = ['salary', 'cash', 'transfer', 'bit', 'paybox', 'other'] as const;
    for (const payment_method of methods) {
      expect(
        validateTransactionInput({ ...validIncome, payment_method, work_type: 'regular' }),
      ).toBeNull();
    }
  });
});

describe('validateTransactionInput — work_type ⇒ income (chk_work_type_by_kind)', () => {
  it('accepts work_type set for income', () => {
    expect(validateTransactionInput({ ...validIncome, work_type: 'casual' })).toBeNull();
  });

  it('accepts missing work_type for income', () => {
    const { work_type: _unused, ...rest } = validIncome;
    void _unused;
    expect(validateTransactionInput(rest)).toBeNull();
  });

  it('rejects work_type set for expense', () => {
    expect(
      validateTransactionInput({ ...validExpense, work_type: 'regular' }),
    ).not.toBeNull();
  });

  it('accepts missing work_type for expense', () => {
    expect(validateTransactionInput(validExpense)).toBeNull();
  });

  it('accepts explicit null work_type for expense', () => {
    expect(validateTransactionInput({ ...validExpense, work_type: null })).toBeNull();
  });
});

describe('validateTransactionUpdate — partial patches', () => {
  it('accepts an empty patch', () => {
    expect(validateTransactionUpdate({})).toBeNull();
  });

  it('validates amount when present in the patch', () => {
    expect(validateTransactionUpdate({ amount: -5 })).not.toBeNull();
  });

  it('does not touch amount validation when amount is absent from the patch', () => {
    expect(validateTransactionUpdate({ description: 'עדכון תיאור בלבד' })).toBeNull();
  });

  it('validates occurred_on when present in the patch', () => {
    expect(validateTransactionUpdate({ occurred_on: 'bad-date' })).not.toBeNull();
  });

  it('validates payment_method against kind only when both are present together', () => {
    expect(
      validateTransactionUpdate({ kind: 'expense', payment_method: 'salary' }),
    ).not.toBeNull();
    expect(
      validateTransactionUpdate({ kind: 'income', payment_method: 'salary' }),
    ).toBeNull();
  });

  it('skips the payment_method/kind cross-check when kind is absent from the patch', () => {
    // Cannot validate salary-vs-kind without knowing the existing row's kind; this is
    // documented behavior — full consistency is still enforced server-side by the DB constraint.
    expect(validateTransactionUpdate({ payment_method: 'salary' })).toBeNull();
  });

  it('rejects a non-null work_type when kind is explicitly expense', () => {
    expect(
      validateTransactionUpdate({ kind: 'expense', work_type: 'regular' }),
    ).not.toBeNull();
  });

  it('accepts a non-null work_type when kind is explicitly income', () => {
    expect(
      validateTransactionUpdate({ kind: 'income', work_type: 'regular' }),
    ).toBeNull();
  });
});
