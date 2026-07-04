import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}

/**
 * Accessible tabs following the WAI-ARIA tabs pattern: a tablist of buttons
 * with roving tabindex, arrow-key navigation (direction-aware via dir), and
 * a single associated tabpanel per tab.
 */
export function Tabs({ items, value, onChange, label }: TabsProps) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  function focusIndex(index: number) {
    const tabs = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs?.[index]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const isRtl = document.documentElement.dir === 'rtl';
    const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let nextIndex: number | null = null;

    if (event.key === forwardKey) {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === backwardKey) {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    onChange(items[nextIndex].value);
    focusIndex(nextIndex);
  }

  const activeItem = items.find((item) => item.value === value) ?? items[0];

  return (
    <div className="ds-tabs">
      <div className="ds-tabs__list" role="tablist" aria-label={label} ref={listRef}>
        {items.map((item, index) => {
          const selected = item.value === value;
          const tabId = `${baseId}-tab-${item.value}`;
          const panelId = `${baseId}-panel-${item.value}`;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={tabId}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              className={['ds-tabs__tab', selected ? 'ds-tabs__tab--selected' : '']
                .filter(Boolean)
                .join(' ')}
              onClick={() => onChange(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {activeItem ? (
        <div
          className="ds-tabs__panel"
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.value}`}
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          tabIndex={0}
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
