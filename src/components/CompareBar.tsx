import { ArrowRight, Heart, X } from 'lucide-react';

interface CompareBarProps {
  savedCount: number;
  onOpenCompare: () => void;
  onClearSaved: () => void;
}

export function CompareBar({
  savedCount,
  onOpenCompare,
  onClearSaved,
}: CompareBarProps) {
  if (savedCount < 2) return null;

  return (
    <div
      id="compare-floating-bar"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-fit animate-sheet-up"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#125B67] text-white p-1.5 pl-4 shadow-[0_16px_38px_-10px_rgba(9,53,61,0.58)] border border-white/15">
        <button
          id="compare-favorites-btn"
          type="button"
          onClick={onOpenCompare}
          className="inline-flex items-center gap-2 pr-2 py-1.5 text-sm font-semibold whitespace-nowrap hover:text-[#EBF6F8] transition-colors duration-150"
        >
          <Heart className="h-4 w-4 fill-[#F8B097] text-[#F8B097] shrink-0" />
          <span className="tabular-nums">Compare {savedCount} Favorites</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>

        <button
          id="clear-saved-btn"
          type="button"
          aria-label="Clear saved favorites"
          onClick={onClearSaved}
          className="h-8 w-8 rounded-full bg-white/12 hover:bg-white/22 inline-flex items-center justify-center transition-colors duration-150"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
