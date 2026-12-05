import { useEffect, useMemo, useState } from 'react';
import { Compass, Heart } from 'lucide-react';
import rawHospitals from './data/hospitals.json';
import type { FilterKey, Hospital, PayStage, SortKey } from './data/types';
import { matchesFilter, sortHospitals } from './utils/filters';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { HospitalCard } from './components/HospitalCard';
import { RoadmapDrawer } from './components/RoadmapDrawer';
import { CompareBar } from './components/CompareBar';
import { CompareModal } from './components/CompareModal';

const STORAGE_KEY = 'pedi-cardiac-explorer:saved-ranks-v1';
const HOSPITALS: Hospital[] = rawHospitals as Hospital[];

function loadSavedRanks(): number[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validRanks = new Set(HOSPITALS.map((h) => h.rank));
    return parsed.filter(
      (item): item is number => typeof item === 'number' && validRanks.has(item),
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [payStage, setPayStage] = useState<PayStage>('lpn');
  const [splitRent, setSplitRent] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [savedRanks, setSavedRanks] = useState<number[]>(() => loadSavedRanks());
  const [selectedRoadmap, setSelectedRoadmap] = useState<Hospital | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedRanks));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }, [savedRanks]);

  const handleToggleSave = (rank: number) => {
    setSavedRanks((prev) => {
      const next = prev.includes(rank)
        ? prev.filter((item) => item !== rank)
        : [...prev, rank];

      if (next.length < 2) {
        setIsCompareOpen(false);
      }
      return next;
    });
  };

  const handleClearSaved = () => {
    setSavedRanks([]);
    setIsCompareOpen(false);
  };

  const visibleHospitals = useMemo(() => {
    const filtered = HOSPITALS.filter((hospital) =>
      matchesFilter(hospital, activeFilter, savedRanks),
    );
    return sortHospitals(filtered, sortBy, payStage, splitRent);
  }, [activeFilter, savedRanks, sortBy, payStage, splitRent]);

  const savedHospitals = useMemo(() => {
    return savedRanks
      .map((rank) => HOSPITALS.find((h) => h.rank === rank))
      .filter((h): h is Hospital => Boolean(h));
  }, [savedRanks]);

  return (
    <div className="min-h-dvh flex flex-col">
      <Header payStage={payStage} onPayStageChange={setPayStage} />

      <main
        className={`flex-1 ${savedRanks.length >= 2 ? 'pb-28' : 'pb-16'}`}
      >
        <FilterBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          savedCount={savedRanks.length}
          visibleCount={visibleHospitals.length}
          totalCount={HOSPITALS.length}
          payStage={payStage}
          splitRent={splitRent}
          onSplitRentChange={setSplitRent}
        />

        <section
          aria-label="Hospital exploration results"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3"
        >
          {visibleHospitals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {visibleHospitals.map((hospital) => (
                <HospitalCard
                  key={hospital.rank}
                  hospital={hospital}
                  payStage={payStage}
                  splitRent={splitRent}
                  isSaved={savedRanks.includes(hospital.rank)}
                  onToggleSave={handleToggleSave}
                  onOpenRoadmap={setSelectedRoadmap}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white border border-[#162A30]/8 p-10 sm:p-14 text-center max-w-lg mx-auto mt-6 shadow-sm space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF7F2] border border-[#E9E1D3] text-[#0F5C6E] inline-flex items-center justify-center mx-auto">
                {activeFilter === 'saved' ? (
                  <Heart className="h-5 w-5 text-[#DF6A4E]" />
                ) : (
                  <Compass className="h-5 w-5" />
                )}
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold text-[#162A30]">
                  {activeFilter === 'saved'
                    ? 'No saved hospitals yet'
                    : 'No hospitals match this filter'}
                </h2>
                <p className="text-sm text-[#5B7178] leading-relaxed">
                  {activeFilter === 'saved'
                    ? 'Tap the heart on any 2 or 3 hospitals to save your shortlist and compare them side by side.'
                    : 'Reset your active filter to browse all 10 Southeast coastal hospitals.'}
                </p>
              </div>
              <button
                id="empty-state-show-all"
                type="button"
                onClick={() => setActiveFilter('all')}
                className="h-10 px-5 rounded-full bg-[#0F5C6E] hover:bg-[#0A4654] text-white text-sm font-semibold transition-colors duration-150"
              >
                Show All {HOSPITALS.length} Hospitals
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 border-t border-[#162A30]/8 text-xs text-[#5B7178] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p>
          Coastal Pedi Cardiac Explorer • 2025–2026 verified Pediatric Cardiac ICU (PCICU) career guide.
        </p>
        <p>
          Monthly take-home uses 78% of gross (82% in FL) minus{' '}
          {splitRent ? 'half of' : ''} midpoint 1–2BR rent.
        </p>
      </footer>

      <RoadmapDrawer
        hospital={selectedRoadmap}
        splitRent={splitRent}
        isSaved={
          selectedRoadmap ? savedRanks.includes(selectedRoadmap.rank) : false
        }
        onToggleSave={handleToggleSave}
        onClose={() => setSelectedRoadmap(null)}
      />

      <CompareBar
        savedCount={savedRanks.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        onClearSaved={handleClearSaved}
      />

      <CompareModal
        isOpen={isCompareOpen}
        hospitals={savedHospitals}
        payStage={payStage}
        splitRent={splitRent}
        onPayStageChange={setPayStage}
        onRemoveSaved={handleToggleSave}
        onOpenRoadmap={setSelectedRoadmap}
        onClose={() => setIsCompareOpen(false)}
      />
    </div>
  );
}
