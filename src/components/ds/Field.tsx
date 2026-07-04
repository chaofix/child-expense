import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

interface FieldWrapperProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: (describedBy: { inputId: string; describedById: string | undefined; invalid: boolean }) => ReactNode;
}

/**
 * Shared label/error/hint chrome for form controls. Ties the error message to
 * the control via aria-describedby + aria-invalid rather than relying on the
 * (non-existent) implicit association of a plain paragraph.
 */
function FieldWrapper({ label, error, hint, required, children }: FieldWrapperProps) {
  const inputId = useId();
  const errorId = useId();
  const hintId = useId();
  const describedById = error ? errorId : hint ? hintId : undefined;

  return (
    <div className="ds-field">
      <label className="ds-field__label" htmlFor={inputId}>
        {label}
        {required ? (
          <span className="ds-field__required" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>
      {children({ inputId, describedById, invalid: Boolean(error) })}
      {error ? (
        <p className="ds-field__error" id={errorId}>
          <span className="ds-field__error-prefix">שגיאה: </span>
          {error}
        </p>
      ) : hint ? (
        <p className="ds-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
}

/** Text input with label, error, and hint. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, hint, required, className, ...rest },
  ref,
) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      {({ inputId, describedById, invalid }) => (
        <input
          ref={ref}
          id={inputId}
          className={['ds-field__control', invalid ? 'ds-field__control--invalid' : '', className]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={invalid || undefined}
          aria-describedby={describedById}
          required={required}
          {...rest}
        />
      )}
    </FieldWrapper>
  );
});

export interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
}

/** Multi-line text input with the same label/error/hint chrome as Field. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(function TextArea(
  { label, error, hint, required, className, rows = 4, ...rest },
  ref,
) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      {({ inputId, describedById, invalid }) => (
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className={[
            'ds-field__control',
            'ds-field__control--textarea',
            invalid ? 'ds-field__control--invalid' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={invalid || undefined}
          aria-describedby={describedById}
          required={required}
          {...rest}
        />
      )}
    </FieldWrapper>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
}

/** Custom-styled select (native <select> under the hood, no browser chrome look). */
export const Select = forwardRef<HTMLSelectElement, SelectFieldProps>(function Select(
  { label, error, hint, required, className, options, placeholder, ...rest },
  ref,
) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      {({ inputId, describedById, invalid }) => (
        <span className="ds-field__select-wrap">
          <select
            ref={ref}
            id={inputId}
            className={[
              'ds-field__control',
              'ds-field__control--select',
              invalid ? 'ds-field__control--invalid' : '',
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            aria-invalid={invalid || undefined}
            aria-describedby={describedById}
            required={required}
            {...rest}
          >
            {placeholder ? (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            ) : null}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <svg
            className="ds-field__select-chevron"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </FieldWrapper>
  );
});
