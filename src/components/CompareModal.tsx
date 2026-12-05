import { useEffect } from 'react';
import {
  Check,
  Heart,
  MapPin,
  Trophy,
  Waves,
  X,
} from 'lucide-react';
import type { Hospital, PayStage } from '../data/types';
import {
  formatBeachDrive,
  formatCurrency,
  getFinancialSnapshot,
  parseWaitingPeriod,
  splitHospitalName,
} from '../utils/finance';
import { getHospitalPhoto } from '../utils/images';
import { PaycheckToggle } from './PaycheckToggle';

interface CompareModalProps {
  isOpen: boolean;
  hospitals: Hospital[];
  payStage: PayStage;
  splitRent: boolean;
  onPayStageChange: (stage: PayStage) => void;
  onRemoveSaved: (rank: number) => void;
  onOpenRoadmap: (hospital: Hospital) => void;
  onClose: () => void;
}

export function CompareModal({
  isOpen,
  hospitals,
  payStage,
  splitRent,
  onPayStageChange,
  onRemoveSaved,
  onOpenRoadmap,
  onClose,
}: CompareModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || hospitals.length < 2) return null;

  const enriched = hospitals.map((hospital) => ({
    hospital,
    name: splitHospitalName(hospital.hospitalSystem),
    photo: getHospitalPhoto(hospital.rank),
    finance: getFinancialSnapshot(hospital, payStage, splitRent),
    waiting: parseWaitingPeriod(hospital.tuitionAndBridgeSupport.waitingPeriod),
  }));

  const maxLeftover = Math.max(...enriched.map((e) => e.finance.leftoverCash));
  const minBeachMins = Math.min(
    ...enriched.map((e) => e.hospital.coastalLifestyle.beachDriveMinutes),
  );
  const maxCardiacTier = Math.max(...enriched.map((e) => e.hospital.cardiacProgram.tier));
  const minWaitDays = Math.min(...enriched.map((e) => e.waiting.estimatedDays));
  const maxHourly = Math.max(...enriched.map((e) => e.finance.hourlyMidpoint));

  const hasMixedDirectNewGrad =
    enriched.some((e) => e.hospital.cardiacProgram.directNewGradPcicu) &&
    enriched.some((e) => !e.hospital.cardiacProgram.directNewGradPcicu);

  const hasMixedAdn =
    enriched.some((e) => e.hospital.cardiacProgram.adnAccepted) &&
    enriched.some((e) => !e.hospital.cardiacProgram.adnAccepted);

  const allSameLeftover = enriched.every((e) => e.finance.leftoverCash === maxLeftover);
  const allSameBeach = enriched.every(
    (e) => e.hospital.coastalLifestyle.beachDriveMinutes === minBeachMins,
  );
  const allSameTier = enriched.every(
    (e) => e.hospital.cardiacProgram.tier === maxCardiacTier,
  );
  const allSameWait = enriched.every((e) => e.waiting.estimatedDays === minWaitDays);

  const stickyColClass =
    'sticky left-0 z-10 bg-white min-w-[126px] w-[126px] sm:min-w-[172px] sm:w-[172px] px-4 sm:px-5 py-4 font-semibold text-[#1E2A2E] border-r border-[#1E2A2E]/10 shadow-[4px_0_10px_-6px_rgba(30,42,46,0.14)] align-top';

  return (
    <div
      id="compare-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 bg-[#1E2A2E]/50 backdrop-blur-[3px] flex items-end sm:items-center justify-center sm:p-6 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-5xl max-h-[92dvh] bg-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col overflow-hidden animate-sheet-up">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-[#1E2A2E]/8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-[#FAF6F0]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="compare-modal-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#1E2A2E]"
              >
                Compare {hospitals.length} Favorites
              </h2>
              <p className="text-xs text-[#66787E] mt-0.5">
                Category winners highlighted in sage green
              </p>
            </div>

            <button
              id="compare-modal-close-mobile"
              type="button"
              aria-label="Close comparison modal"
              onClick={onClose}
              className="sm:hidden h-9 w-9 rounded-full inline-flex items-center justify-center bg-white border border-[#1E2A2E]/10 text-[#42555B]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            <div className="w-full sm:w-auto">
              <PaycheckToggle
                stage={payStage}
                onChange={onPayStageChange}
                idPrefix="compare"
                compact
              />
            </div>

            <button
              id="compare-modal-close"
              type="button"
              aria-label="Close comparison modal"
              onClick={onClose}
              className="hidden sm:inline-flex h-10 w-10 rounded-full items-center justify-center bg-white border border-[#1E2A2E]/10 text-[#42555B] hover:text-[#1E2A2E] transition-colors duration-150 shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Comparison Table */}
        <div className="overflow-auto flex-1">
          <table className="w-full border-collapse text-left min-w-[600px]">
            <thead>
              <tr className="border-b border-[#1E2A2E]/8 bg-white">
                <th
                  scope="col"
                  className="sticky left-0 z-20 bg-white min-w-[126px] w-[126px] sm:min-w-[172px] sm:w-[172px] px-4 sm:px-5 py-4 text-xs font-semibold uppercase tracking-[0.06em] text-[#66787E] border-r border-[#1E2A2E]/10 shadow-[4px_0_10px_-6px_rgba(30,42,46,0.14)] align-bottom"
                >
                  Category
                </th>
                {enriched.map(({ hospital, name, photo }) => (
                  <th
                    key={hospital.rank}
                    scope="col"
                    className="px-4 sm:px-5 py-4 align-top min-w-[215px] border-r last:border-r-0 border-[#1E2A2E]/6"
                  >
                    <div className="space-y-2.5">
                      <div className="relative h-20 w-full rounded-2xl overflow-hidden bg-[#EFE6DA]">
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-2 inset-x-2 flex items-center justify-between">
                          <span className="glass-pill text-[11px] font-bold text-[#1E2A2E] px-2.5 py-0.5 rounded-full tabular-nums">
                            #{hospital.rank}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${name.primary} from comparison`}
                            onClick={() => onRemoveSaved(hospital.rank)}
                            className="glass-pill inline-flex items-center gap-1 text-[11px] font-semibold text-[#C95C43] px-2 py-0.5 rounded-full hover:bg-white transition-colors"
                          >
                            <Heart className="h-3 w-3 fill-[#E57359] text-[#E57359]" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-[#1E2A2E] leading-snug">
                          {name.primary}
                        </p>
                        <p className="inline-flex items-center gap-1 text-xs font-medium text-[#66787E] mt-0.5">
                          <MapPin className="h-3 w-3 text-[#E57359]" />
                          {hospital.city}, {hospital.state}
                        </p>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#1E2A2E]/8 text-sm">
              {/* Leftover Cash After Rent */}
              <tr>
                <th scope="row" className={stickyColClass}>
                  <div>Leftover Cash</div>
                  <div className="text-xs font-normal text-[#66787E] mt-0.5">
                    {payStage === 'lpn' ? 'Year 1 LPN' : 'PCICU RN'} •{' '}
                    {splitRent ? '50/50 rent' : 'solo rent'}
                  </div>
                </th>
                {enriched.map(({ hospital, finance }) => {
                  const isWinner = !allSameLeftover && finance.leftoverCash === maxLeftover;
                  return (
                    <td
                      key={hospital.rank}
                      className={`px-4 sm:px-5 py-4 align-top border-r last:border-r-0 border-[#1E2A2E]/6 ${
                        isWinner ? 'bg-[#EDF7F3]/75' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-lg font-bold tabular-nums ${
                            isWinner ? 'text-[#1E785B]' : 'text-[#1E2A2E]'
                          }`}
                        >
                          {formatCurrency(finance.leftoverCash, { signed: true })}/mo
                        </span>
                        {isWinner && <WinnerBadge />}
                      </div>
                      <p className="text-xs text-[#66787E] mt-1 tabular-nums">
                        Est. net {formatCurrency(finance.estMonthlyTakeHome)} −{' '}
                        {splitRent ? '½ rent ' : 'rent '}
                        {formatCurrency(finance.effectiveRent)}
                      </p>
                    </td>
                  );
                })}
              </tr>

              {/* Hourly Pay Range */}
              <tr>
                <th scope="row" className={stickyColClass}>
                  <div>{payStage === 'lpn' ? 'Starting LPN Pay' : 'New-Grad RN Pay'}</div>
                  <div className="text-xs font-normal text-[#66787E] mt-0.5">
                    Hourly range
                  </div>
                </th>
                {enriched.map(({ hospital, finance }) => {
                  const isTopPay =
                    !enriched.every((e) => e.finance.hourlyMidpoint === maxHourly) &&
                    finance.hourlyMidpoint === maxHourly;
                  return (
                    <td
                      key={hospital.rank}
                      className={`px-4 sm:px-5 py-4 align-top border-r last:border-r-0 border-[#1E2A2E]/6 ${
                        isTopPay ? 'bg-[#EDF7F3]/75' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[#1E2A2E] tabular-nums">
                          {finance.hourlyRangeLabel}
                        </span>
                        {isTopPay && <WinnerBadge />}
                      </div>
                      <p className="text-xs text-[#66787E] mt-1 tabular-nums">
                        {finance.monthlyGrossRangeLabel}
                      </p>
                    </td>
                  );
                })}
              </tr>

              {/* Beach / Coast Proximity */}
              <tr>
                <th scope="row" className={stickyColClass}>
                  <div>Coast Proximity</div>
                  <div className="text-xs font-normal text-[#66787E] mt-0.5">
                    Drive to beach
                  </div>
                </th>
                {enriched.map(({ hospital }) => {
                  const mins = hospital.coastalLifestyle.beachDriveMinutes;
                  const isWinner = !allSameBeach && mins === minBeachMins;
                  return (
                    <td
                      key={hospital.rank}
                      className={`px-4 sm:px-5 py-4 align-top border-r last:border-r-0 border-[#1E2A2E]/6 ${
                        isWinner ? 'bg-[#EDF7F3]/75' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 font-bold tabular-nums ${
                            isWinner ? 'text-[#1E785B]' : 'text-[#1E2A2E]'
                          }`}
                        >
                          <Waves className="h-4 w-4 text-[#125B67]" />
                          {formatBeachDrive(mins)}
                        </span>
                        {isWinner && <WinnerBadge />}
                      </div>
                      <p className="text-xs text-[#66787E] mt-1">
                        {hospital.coastalLifestyle.nearestBeach}
                      </p>
                    </td>
                  );
                })}
              </tr>

              {/* Pediatric Cardiac Program */}
              <tr>
                <th scope="row" className={stickyColClass}>
                  <div>Cardiac ICU</div>
                  <div className="text-xs font-normal text-[#66787E] mt-0.5">
                    Beds &amp; Transplant
                  </div>
                </th>
                {enriched.map(({ hospital }) => {
                  const { cardiacProgram } = hospital;
                  const isWinner = !allSameTier && cardiacProgram.tier === maxCardiacTier;
                  return (
                    <td
                      key={hospital.rank}
                      className={`px-4 sm:px-5 py-4 align-top border-r last:border-r-0 border-[#1E2A2E]/6 ${
                        isWinner ? 'bg-[#EDF7F3]/75' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-bold ${
                            isWinner ? 'text-[#1E785B]' : 'text-[#1E2A2E]'
                          }`}
                        >
                          {cardiacProgram.badgeLabel}
                        </span>
                        {isWinner && <WinnerBadge />}
                      </div>
                      <p className="text-xs text-[#66787E] mt-1 leading-relaxed">
                        {cardiacProgram.hasHeartTransplant
                          ? 'Pediatric Heart Transplant + ECMO'
                          : 'Congenital Heart Surgery + ECMO'}
                      </p>
                    </td>
                  );
                })}
              </tr>

              {/* Direct New-Grad PCICU Entry */}
              <tr>
                <th scope="row" className={stickyColClass}>
                  <div>New-Grad PCICU</div>
                  <div className="text-xs font-normal text-[#66787E] mt-0.5">
                    Residency &amp; ADN
                  </div>
                </th>
                {enriched.map(({ hospital }) => {
                  const { directNewGradPcicu, adnAccepted } = hospital.cardiacProgram;
                  const isWinner =
                    (hasMixedDirectNewGrad && directNewGradPcicu) ||
                    (hasMixedAdn && adnAccepted);
                  return (
                    <td
                      key={hospital.rank}
                      className={`px-4 sm:px-5 py-4 align-top border-r last:border-r-0 border-[#1E2A2E]/6 ${
                        isWinner ? 'bg-[#EDF7F3]/75' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            directNewGradPcicu ? 'text-[#1E785B]' : 'text-[#A55E0B]'
                          }`}
                        >
                          {directNewGradPcicu && <Check className="h-4 w-4 shrink-0" />}
                          <span>
                            {directNewGradPcicu ? 'Direct PCICU' : 'Competitive'}
                          </span>
                        </span>
                        {isWinner && <WinnerBadge />}
                      </div>
                      <p className="text-xs text-[#66787E] mt-1">
                        {adnAccepted
                          ? 'ADN accepted (BSN later)'
                          : 'BSN required for external grads'}
                      </p>
                    </td>
                  );
                })}
              </tr>

              {/* Tuition Waiting Period */}
              <tr>
                <th scope="row" className={stickyColClass}>
                  <div>Tuition Wait</div>
                  <div className="text-xs font-normal text-[#66787E] mt-0.5">
                    Eligibility timing
                  </div>
                </th>
                {enriched.map(({ hospital, waiting }) => {
                  const isWinner = !allSameWait && waiting.estimatedDays === minWaitDays;
                  return (
                    <td
                      key={hospital.rank}
                      className={`px-4 sm:px-5 py-4 align-top border-r last:border-r-0 border-[#1E2A2E]/6 ${
                        isWinner ? 'bg-[#EDF7F3]/75' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-bold ${
                            isWinner ? 'text-[#1E785B]' : 'text-[#1E2A2E]'
                          }`}
                        >
                          {waiting.shortLabel}
                        </span>
                        {isWinner && <WinnerBadge />}
                      </div>
                      <p className="text-xs text-[#66787E] mt-1 leading-relaxed">
                        {hospital.tuitionAndBridgeSupport.waitingPeriod}
                      </p>
                    </td>
                  );
                })}
              </tr>

              {/* Action Row */}
              <tr className="bg-[#FAF6F0]/70">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-[#FAF6F0] min-w-[126px] w-[126px] sm:min-w-[172px] sm:w-[172px] px-4 sm:px-5 py-4 text-xs font-semibold uppercase tracking-[0.06em] text-[#66787E] border-r border-[#1E2A2E]/10 shadow-[4px_0_10px_-6px_rgba(30,42,46,0.14)]"
                >
                  Deep Dive
                </th>
                {enriched.map(({ hospital }) => (
                  <td
                    key={hospital.rank}
                    className="px-4 sm:px-5 py-4 border-r last:border-r-0 border-[#1E2A2E]/6"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRoadmap(hospital);
                      }}
                      className="w-full h-9 px-3 rounded-full bg-[#125B67] hover:bg-[#0D4650] text-white text-xs font-semibold transition-colors duration-150"
                    >
                      Open 2-Year Roadmap
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function WinnerBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#1E785B] text-white shrink-0">
      <Trophy className="h-3 w-3" />
      <span>Winner</span>
    </span>
  );
}
