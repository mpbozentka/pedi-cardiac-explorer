import type { PayStage } from '../data/types';

interface PaycheckToggleProps {
  stage: PayStage;
  onChange: (stage: PayStage) => void;
  idPrefix?: string;
  compact?: boolean;
}

export function PaycheckToggle({
  stage,
  onChange,
  idPrefix = 'paycheck',
  compact = false,
}: PaycheckToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Paycheck career stage"
      className={`inline-grid grid-cols-2 rounded-full bg-[#F3ECE2] p-1 border border-[#1E2A2E]/9 ${
        compact ? 'text-xs w-full sm:w-auto' : 'text-xs sm:text-sm w-full sm:w-auto'
      }`}
    >
      <button
        id={`${idPrefix}-toggle-lpn`}
        type="button"
        role="tab"
        aria-selected={stage === 'lpn'}
        onClick={() => onChange('lpn')}
        className={`rounded-full font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 ${
          compact ? 'px-3 py-1.5' : 'px-4 sm:px-5 py-2'
        } ${
          stage === 'lpn'
            ? 'bg-[#125B67] text-white shadow-[0_4px_12px_-4px_rgba(18,91,103,0.5)]'
            : 'text-[#42555B] hover:text-[#1E2A2E]'
        }`}
      >
        Year 1 (LPN)
      </button>
      <button
        id={`${idPrefix}-toggle-rn`}
        type="button"
        role="tab"
        aria-selected={stage === 'rn'}
        onClick={() => onChange('rn')}
        className={`rounded-full font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 ${
          compact ? 'px-3 py-1.5' : 'px-4 sm:px-5 py-2'
        } ${
          stage === 'rn'
            ? 'bg-[#125B67] text-white shadow-[0_4px_12px_-4px_rgba(18,91,103,0.5)]'
            : 'text-[#42555B] hover:text-[#1E2A2E]'
        }`}
      >
        Post-Bridge (PCICU RN)
      </button>
    </div>
  );
}
