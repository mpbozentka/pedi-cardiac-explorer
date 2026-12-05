import type { PayStage } from '../data/types';
import { PaycheckToggle } from './PaycheckToggle';

interface HeaderProps {
  payStage: PayStage;
  onPayStageChange: (stage: PayStage) => void;
}

export function Header({ payStage, onPayStageChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FDFBF8]/88 backdrop-blur-xl border-b border-[#1E2A2E]/7">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#125B67] via-[#1B7380] to-[#3B96A0] flex items-center justify-center shrink-0 shadow-[0_8px_20px_-8px_rgba(18,91,103,0.55)]"
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className="h-6 w-6"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="22" cy="10" r="3.8" fill="#F8B097" />
              <path
                d="M5 18.5C7.6 15.6 10.7 15.6 13.3 18.2C15.9 20.8 19 20.8 21.6 18.2C23.2 16.6 25 16 27 16.3V22C27 24.2091 25.2091 26 23 26H9C6.79086 26 5 24.2091 5 22V18.5Z"
                fill="#FDFBF8"
              />
              <path
                d="M5 21.5C8.2 19.6 11.4 19.6 14.6 21.5C17.8 23.4 22.4 23.4 27 21V22C27 24.2091 25.2091 26 23 26H9C6.79086 26 5 24.2091 5 22V21.5Z"
                fill="#B8E4EA"
                fillOpacity="0.7"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#1E2A2E] leading-tight block truncate">
              Coastal Pedi Cardiac Explorer
            </span>
            <span className="hidden sm:block text-xs text-[#66787E] leading-snug">
              Pediatric Cardiac ICU (PCICU) &amp; coastal lifestyle guide
            </span>
          </div>
        </div>

        <div className="flex items-center md:justify-end">
          <PaycheckToggle
            stage={payStage}
            onChange={onPayStageChange}
            idPrefix="header"
          />
        </div>
      </div>
    </header>
  );
}
