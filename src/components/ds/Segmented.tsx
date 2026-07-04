import { useRef, type KeyboardEvent } from 'react';

export interface SegmentedOption {
  value: string;
  label: string;
}

export interface SegmentedProps {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  /** Accessible name for the group (visually hidden if no visible caption exists). */
  label: string;
}

/**
 * Segmented control implemented as an ARIA radiogroup with roving tabindex.
 * Arrow-key navigation honors the current document direction: in RTL,
 * ArrowRight moves toward the start of the reading order and ArrowLeft
 * moves toward the end, matching how the segments are laid out visually.
 */
export function Segmented({ options, value, onChange, label }: SegmentedProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  function focusIndex(index: number) {
    const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[index]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const isRtl = document.documentElement.dir === 'rtl';
    const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let nextIndex: number | null = null;

    if (event.key === forwardKey) {
      nextIndex = (index + 1) % options.length;
    } else if (event.key === backwardKey) {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const nextOption = options[nextIndex];
    onChange(nextOption.value);
    focusIndex(nextIndex);
  }

  return (
    <div className="ds-segmented" role="radiogroup" aria-label={label} ref={containerRef}>
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className={['ds-segmented__item', selected ? 'ds-segmented__item--selected' : '']
              .filter(Boolean)
              .join(' ')}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
