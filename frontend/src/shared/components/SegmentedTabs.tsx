import { useRef } from 'react';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  tabs: ReadonlyArray<SegmentedTabItem<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  tone?: 'primary' | 'practice';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  tone = 'primary',
  fullWidth = false,
  className = '',
}: SegmentedTabsProps<T>) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeClass =
    tone === 'practice'
      ? 'bg-practice text-on-practice'
      : 'bg-primary text-on-primary';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = tabs.length - 1;
    }
    if (nextIndex === null) return;
    e.preventDefault();
    const nextTab = tabs[nextIndex];
    if (!nextTab) return;
    onChange(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${
        fullWidth ? 'grid' : 'inline-flex flex-wrap self-start max-w-full'
      } items-center gap-1 rounded-lg border border-outline bg-surface p-1 ${className}`}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {tabs.map((tab, index) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`min-h-[36px] rounded-md px-3.5 sm:px-4 py-1.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer inline-flex items-center justify-center ${
              active
                ? activeClass
                : 'text-on-surface-variant hover:text-on-surface hover:bg-canvas'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
