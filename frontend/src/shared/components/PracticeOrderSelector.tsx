import { useId } from 'react';
import { Shuffle } from 'lucide-react';
import { PRACTICE_ORDER_OPTIONS } from '../utils/practiceProgress';

interface PracticeOrderSelectorProps {
  value: boolean;
  disabled?: boolean;
  onChange: (shuffle: boolean) => void;
}

export function PracticeOrderSelector({
  value,
  disabled = false,
  onChange,
}: PracticeOrderSelectorProps) {
  const radioName = useId();

  return (
    <fieldset className="space-y-2 border-0 p-0 m-0">
      <legend className="flex items-center gap-1.5 text-[13px] leading-[18px] font-semibold text-on-surface">
        <Shuffle className="w-3.5 h-3.5 text-practice shrink-0" aria-hidden="true" />
        <span>Urutan Soal</span>
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {PRACTICE_ORDER_OPTIONS.map((item) => {
          const active = value === item.value;
          return (
            <label
              key={String(item.value)}
              className={`min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors duration-100 ease-out cursor-pointer has-[:disabled]:opacity-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-practice has-[:focus-visible]:outline-offset-2 ${
                active
                  ? 'border-practice bg-practice-tint text-on-surface'
                  : 'border-outline bg-surface text-on-surface hover:border-on-surface-variant/40'
              }`}
            >
              <input
                type="radio"
                name={radioName}
                value={String(item.value)}
                checked={active}
                disabled={disabled}
                onChange={() => onChange(item.value)}
                className="sr-only"
              />
              <span className="block text-[13px] leading-[18px] font-semibold">
                {item.label}
              </span>
              <span className="block text-[11px] leading-[15px] text-on-surface-variant">
                {item.desc}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
