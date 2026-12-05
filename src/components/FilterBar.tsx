import { ArrowUpDown, ChevronDown, Heart, Users } from 'lucide-react';
import type { FilterKey, PayStage, SortKey } from '../data/types';
import { SORT_OPTIONS } from '../utils/filters';

interface FilterBarProps {
  activeFilter: FilterKey;
  onFilterChange: (filter: FilterKey) => void;
  sortBy: SortKey;
  onSortChange: (sort: SortKey) => void;
  savedCount: number;
  visibleCount: number;
  totalCount: number;
  payStage: PayStage;
  splitRent: boolean;
  onSplitRentChange: (split: boolean) => void;
}

interface FilterPillConfig {
  key: FilterKey;
  label: string;
  isSaved?: boolean;
}

export function FilterBar({
  activeFilter,
  onFilterChange,
  sortBy,
  onSortChange,
  savedCount,
  visibleCount,
  totalCount,
  payStage,
  splitRent,
  onSplitRentChange,
}: FilterBarProps) {
  const pills: FilterPillConfig[] = [
    { key: 'all', label: 'All' },
    { key: 'coastalBeach', label: 'Coastal Beach (≤30m)' },
    { key: 'top50Heart', label: 'Top-50 Heart Center' },
    { key: 'directNewGrad', label: 'Direct New-Grad PCICU' },
    { key: 'heartTransplant', label: 'Heart Transplant' },
    { key: 'adnFriendly', label: 'ADN Friendly' },
    { key: 'saved', label: `Saved (${savedCount})`, isSaved: true },
  ];

  return (
    <section
      aria-label="Explore and filter Pediatric Cardiac ICU hospitals"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-4 space-y-5"
    >
      {/* Warm Sunlit Editorial Intro Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-[2.1rem] font-semibold tracking-[-0.025em] text-[#1E2A2E] leading-[1.15]">
            Your Pediatric Cardiac ICU life, mapped out.
          </h1>
          <p className="text-sm sm:text-[15px] text-[#42555B] leading-relaxed">
            Showing{' '}
            <span className="font-semibold text-[#1E2A2E]">
              {payStage === 'lpn' ? 'Year 1 LPN' : 'Post-Bridge PCICU RN'}
            </span>{' '}
            take-home after{' '}
            <span className="font-semibold text-[#1E2A2E]">
              {splitRent ? 'splitting 1–2BR rent 50/50' : 'solo 1–2BR rent'}
            </span>
            , U.S. News heart centers, and LPN-to-RN bridge paths.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Rent sharing assumption"
            className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE2] p-1 border border-[#1E2A2E]/8 self-start sm:self-auto"
          >
            <button
              id="rent-mode-split"
              type="button"
              aria-pressed={splitRent}
              onClick={() => onSplitRentChange(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 ${
                splitRent
                  ? 'bg-white text-[#125B67] shadow-sm'
                  : 'text-[#5C6F75] hover:text-[#1E2A2E]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Split Rent (50/50)</span>
            </button>
            <button
              id="rent-mode-solo"
              type="button"
              aria-pressed={!splitRent}
              onClick={() => onSplitRentChange(false)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 ${
                !splitRent
                  ? 'bg-white text-[#125B67] shadow-sm'
                  : 'text-[#5C6F75] hover:text-[#1E2A2E]'
              }`}
            >
              Solo Rent
            </button>
          </div>

          <span className="text-xs text-[#66787E] sm:hidden lg:hidden">
            Est. net: 78% of gross (82% in FL)
          </span>
        </div>
      </div>

      {/* Filter Pills + Sort Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pt-1">
        <div
          role="group"
          aria-label="Filter hospitals"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5"
        >
          {pills.map((pill) => {
            const isActive = activeFilter === pill.key;
            const isSavedPill = Boolean(pill.isSaved);

            let styleClasses =
              'bg-white text-[#42555B] border-[#1E2A2E]/10 hover:border-[#125B67]/35 hover:text-[#1E2A2E] shadow-[0_1px_3px_rgba(30,42,46,0.04)]';
            if (isActive && isSavedPill) {
              styleClasses = 'bg-[#E57359] text-white border-[#E57359] shadow-sm';
            } else if (isActive) {
              styleClasses = 'bg-[#125B67] text-white border-[#125B67] shadow-sm';
            } else if (isSavedPill && savedCount > 0) {
              styleClasses =
                'bg-[#FFF2ED] text-[#C95C43] border-[#FCDFD5] hover:border-[#E57359]/50';
            }

            return (
              <button
                key={pill.key}
                id={`filter-pill-${pill.key}`}
                type="button"
                aria-pressed={isActive}
                onClick={() => onFilterChange(pill.key)}
                className={`h-9 shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-4 rounded-full text-sm font-medium border tabular-nums transition-colors duration-150 ${styleClasses}`}
              >
                {isSavedPill && (
                  <Heart
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive
                        ? 'fill-white text-white'
                        : savedCount > 0
                          ? 'fill-[#E57359] text-[#E57359]'
                          : 'text-[#66787E]'
                    }`}
                  />
                )}
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
          <div className="flex items-center gap-2 text-sm text-[#66787E] tabular-nums">
            <span>
              <strong className="font-semibold text-[#1E2A2E]">{visibleCount}</strong> of{' '}
              {totalCount} spots
            </span>
            {activeFilter !== 'all' && (
              <button
                id="reset-filters-inline"
                type="button"
                onClick={() => onFilterChange('all')}
                className="text-xs font-semibold text-[#125B67] hover:text-[#0D4650] underline underline-offset-2"
              >
                Reset
              </button>
            )}
          </div>

          <div className="relative inline-flex items-center">
            <ArrowUpDown
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#66787E] pointer-events-none absolute left-3.5"
            />
            <label htmlFor="hospital-sort-select" className="sr-only">
              Sort hospitals
            </label>
            <select
              id="hospital-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
              className="h-9 appearance-none rounded-full bg-white border border-[#1E2A2E]/10 hover:border-[#125B67]/35 pl-9 pr-8 text-sm font-medium text-[#1E2A2E] shadow-[0_1px_3px_rgba(30,42,46,0.04)] focus:outline-none focus:ring-2 focus:ring-[#125B67]/25 transition-colors duration-150"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="w-4 h-4 text-[#66787E] pointer-events-none absolute right-3"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
