import { useEffect, useId, useRef, useState } from 'react';

export type QuestionCountMode = '5' | '10' | 'custom';

interface QuestionCountSelectorProps {
  legend?: string;
  maxCount: number;
  resetKey: string;
  disabled?: boolean;
  onChange: (count: number | null) => void;
}

function getInitialMode(maxCount: number): QuestionCountMode {
  if (maxCount >= 10) return '10';
  if (maxCount >= 5) return '5';
  return 'custom';
}

export function QuestionCountSelector({
  legend = 'Jumlah Soal',
  maxCount,
  resetKey,
  disabled = false,
  onChange,
}: QuestionCountSelectorProps) {
  const inputId = useId();
  const radioName = useId();
  const customInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<QuestionCountMode>(() => getInitialMode(maxCount));
  const [customInput, setCustomInput] = useState<string>(() =>
    maxCount > 0 ? String(maxCount) : ''
  );

  useEffect(() => {
    const nextMode = getInitialMode(maxCount);
    setMode(nextMode);
    setCustomInput(maxCount > 0 ? String(maxCount) : '');
  }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (mode === '10' && maxCount < 10) {
      setMode(maxCount >= 5 ? '5' : 'custom');
    } else if (mode === '5' && maxCount < 5) {
      setMode('custom');
    }
  }, [mode, maxCount]);

  useEffect(() => {
    if (maxCount <= 0) {
      onChange(null);
      return;
    }
    if (mode === '5') {
      onChange(5);
      return;
    }
    if (mode === '10') {
      onChange(10);
      return;
    }
    const trimmed = customInput.trim();
    if (!/^\d+$/.test(trimmed)) {
      onChange(null);
      return;
    }
    const parsed = Number(trimmed);
    if (parsed < 1 || parsed > maxCount) {
      onChange(null);
      return;
    }
    onChange(parsed);
  }, [mode, customInput, maxCount, onChange]);

  const parsedCustom = /^\d+$/.test(customInput.trim()) ? Number(customInput.trim()) : null;
  const isCustomInvalid =
    mode === 'custom' &&
    maxCount > 0 &&
    (parsedCustom === null || parsedCustom < 1 || parsedCustom > maxCount);

  const presets: Array<{ id: '5' | '10'; label: string; isDisabled: boolean }> = [
    { id: '5', label: '5 Soal', isDisabled: disabled || maxCount < 5 },
    { id: '10', label: '10 Soal', isDisabled: disabled || maxCount < 10 },
  ];

  const activateCustom = () => {
    if (disabled || maxCount < 1) return;
    setMode('custom');
    const current = Number(customInput);
    if (!Number.isInteger(current) || current < 1 || current > maxCount) {
      setCustomInput(String(maxCount));
    }
    requestAnimationFrame(() => {
      customInputRef.current?.focus();
      customInputRef.current?.select();
    });
  };

  return (
    <fieldset className="space-y-2 border-0 p-0 m-0">
      <div className="flex items-center justify-between gap-2">
        <legend className="text-[13px] leading-[18px] font-semibold text-on-surface">
          {legend}
        </legend>
        <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
          Maks {maxCount} soal
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {presets.map((opt) => {
          const active = mode === opt.id;
          return (
            <label
              key={opt.id}
              className={`inline-flex items-center justify-center min-h-[42px] px-3 py-2 rounded-lg border text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-100 ease-out ${
                opt.isDisabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
              } has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-practice has-[:focus-visible]:outline-offset-2 ${
                active && !opt.isDisabled
                  ? 'border-practice bg-practice text-on-practice'
                  : 'border-outline bg-surface text-on-surface hover:border-on-surface-variant/40'
              }`}
            >
              <input
                type="radio"
                name={radioName}
                value={opt.id}
                checked={active}
                disabled={opt.isDisabled}
                onChange={() => setMode(opt.id)}
                className="sr-only"
              />
              {opt.label}
            </label>
          );
        })}

        {mode === 'custom' && maxCount > 0 ? (
          <div
            className={`min-h-[42px] px-2.5 rounded-lg border flex items-center justify-center gap-1 transition-colors duration-100 ease-out ${
              isCustomInvalid
                ? 'border-error bg-surface'
                : 'border-practice bg-practice-tint/70'
            }`}
          >
            <label htmlFor={inputId} className="sr-only">
              Jumlah soal kustom (1 sampai {maxCount})
            </label>
            <input
              ref={customInputRef}
              id={inputId}
              type="number"
              inputMode="numeric"
              min={1}
              max={maxCount}
              disabled={disabled}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              aria-invalid={isCustomInvalid}
              className="w-12 bg-transparent text-center font-mono text-[14px] leading-[18px] font-bold text-on-surface tabular-nums focus:outline-none disabled:opacity-50"
            />
            <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant shrink-0">
              soal
            </span>
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled || maxCount < 1}
            onClick={activateCustom}
            className="inline-flex items-center justify-center min-h-[42px] px-3 py-2 rounded-lg border border-outline bg-surface text-on-surface hover:border-on-surface-variant/40 text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Custom
          </button>
        )}
      </div>

      {isCustomInvalid && (
        <p className="text-[12px] leading-[16px] font-medium text-error">
          Masukkan angka antara 1 sampai {maxCount}.
        </p>
      )}
    </fieldset>
  );
}
