import { useEffect } from 'react';
import {
  Clock,
  GraduationCap,
  Heart,
  HeartPulse,
  Landmark,
  MapPin,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import type { Hospital } from '../data/types';
import {
  formatBeachDrive,
  formatCurrency,
  getFinancialSnapshot,
  splitHospitalName,
} from '../utils/finance';
import { getHospitalPhoto } from '../utils/images';

interface RoadmapDrawerProps {
  hospital: Hospital | null;
  splitRent: boolean;
  isSaved: boolean;
  onToggleSave: (rank: number) => void;
  onClose: () => void;
}

export function RoadmapDrawer({
  hospital,
  splitRent,
  isSaved,
  onToggleSave,
  onClose,
}: RoadmapDrawerProps) {
  useEffect(() => {
    if (!hospital) return;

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
  }, [hospital, onClose]);

  if (!hospital) return null;

  const lpnFinance = getFinancialSnapshot(hospital, 'lpn', splitRent);
  const rnFinance = getFinancialSnapshot(hospital, 'rn', splitRent);
  const monthlyJump = rnFinance.leftoverCash - lpnFinance.leftoverCash;
  const { cardiacProgram } = hospital;
  const nameParts = splitHospitalName(hospital.hospitalSystem);
  const photo = getHospitalPhoto(hospital.rank);

  return (
    <div
      id="roadmap-drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roadmap-drawer-title"
      className="fixed inset-0 z-50 bg-[#1E2A2E]/45 backdrop-blur-[3px] flex items-end sm:items-stretch sm:justify-end animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full sm:max-w-xl max-h-[93dvh] sm:max-h-none sm:h-full bg-white rounded-t-[32px] sm:rounded-none sm:rounded-l-[32px] shadow-2xl flex flex-col overflow-hidden animate-sheet-up sm:animate-drawer-right">
        {/* Scrollable Content with Photo Banner */}
        <div className="overflow-y-auto flex-1">
          {/* Destination Photo Hero Banner */}
          <div className="relative h-48 sm:h-56 w-full bg-[#EFE6DA] overflow-hidden">
            <img
              src={photo.src}
              alt={photo.alt}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#162328]/78 via-[#162328]/18 to-[#162328]/12"
            />

            {/* Floating Top Actions */}
            <div className="absolute top-4 inset-x-4 sm:inset-x-6 flex items-center justify-between gap-2">
              <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[#1E2A2E] tabular-nums">
                #{hospital.rank} Overall • {hospital.regionCategory}
              </span>

              <div className="flex items-center gap-2">
                <button
                  id="roadmap-drawer-save"
                  type="button"
                  aria-label={isSaved ? 'Remove from saved' : 'Save hospital'}
                  aria-pressed={isSaved}
                  onClick={() => onToggleSave(hospital.rank)}
                  className={`glass-pill h-10 w-10 rounded-full inline-flex items-center justify-center transition-transform duration-150 hover:scale-105 ${
                    isSaved ? 'text-[#E57359]' : 'text-[#42555B] hover:text-[#E57359]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isSaved ? 'fill-[#E57359] text-[#E57359]' : ''}`}
                  />
                </button>
                <button
                  id="roadmap-drawer-close"
                  type="button"
                  aria-label="Close roadmap drawer"
                  onClick={onClose}
                  className="glass-pill h-10 w-10 rounded-full inline-flex items-center justify-center text-[#1E2A2E] hover:bg-white transition-colors duration-150"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Title Overlay at Bottom of Banner */}
            <div className="absolute bottom-4 inset-x-5 sm:inset-x-7 space-y-1 text-white">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FDE3D9]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {hospital.city}, {hospital.state}
                </span>
              </div>
              <h2
                id="roadmap-drawer-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-tight text-white"
              >
                {nameParts.primary}
              </h2>
              {nameParts.subtitle && (
                <p className="text-xs text-white/85 leading-snug">{nameParts.subtitle}</p>
              )}
            </div>
          </div>

          <div className="px-5 sm:px-7 py-6 space-y-6">
            {/* Paycheck Jump Summary */}
            <div className="rounded-3xl bg-[#FAF6F0] border border-[#EFE6DA] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#66787E]">
                  2-Year Paycheck Jump ({splitRent ? '50/50 Split Rent' : 'Solo Rent'})
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E785B] bg-[#EDF7F3] px-2.5 py-0.5 rounded-full border border-[#C5E7DA] tabular-nums">
                  <Sparkles className="h-3 w-3" />+{formatCurrency(monthlyJump)}/mo as RN
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white p-3.5 border border-[#1E2A2E]/7">
                  <p className="text-xs text-[#66787E] font-medium">Year 1 LPN Leftover</p>
                  <p className="text-lg font-bold text-[#1E2A2E] tabular-nums mt-0.5">
                    {formatCurrency(lpnFinance.leftoverCash, { signed: true })}
                    <span className="text-xs font-medium text-[#66787E]">/mo</span>
                  </p>
                  <p className="text-xs text-[#66787E] tabular-nums mt-0.5">
                    {hospital.payVsRentMath.startingLpnHourly}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3.5 border border-[#125B67]/20">
                  <p className="text-xs text-[#125B67] font-semibold">
                    Post-Bridge PCICU RN
                  </p>
                  <p className="text-lg font-bold text-[#125B67] tabular-nums mt-0.5">
                    {formatCurrency(rnFinance.leftoverCash, { signed: true })}
                    <span className="text-xs font-medium text-[#66787E]">/mo</span>
                  </p>
                  <p className="text-xs text-[#66787E] tabular-nums mt-0.5">
                    {hospital.payVsRentMath.newGradRnHourly}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#66787E] leading-relaxed">
                {splitRent
                  ? `Using half of midpoint 1–2BR rent (~${formatCurrency(lpnFinance.effectiveRent)}/mo of ${hospital.payVsRentMath.avgRent1To2Br}) and ${Math.round(lpnFinance.takeHomeRate * 100)}% est. take-home.`
                  : `Using full midpoint 1–2BR rent (${hospital.payVsRentMath.avgRent1To2Br}) and ${Math.round(lpnFinance.takeHomeRate * 100)}% est. take-home.`}
              </p>
            </div>

            {/* 3-Step Visual Timeline */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-[#1E2A2E]">
                  Your 2-Year Pediatric Cardiac Roadmap
                </h3>
                <span className="text-xs font-medium text-[#66787E]">3 steps</span>
              </div>

              <ol className="space-y-5">
                {/* Step 1 */}
                <li className="relative pl-12">
                  <span
                    aria-hidden="true"
                    className="absolute left-[17px] top-9 -bottom-5 w-0.5 bg-[#E6DDD0]"
                  />
                  <span className="absolute left-0 top-0.5 h-9 w-9 rounded-full bg-[#EBF6F8] text-[#125B67] border border-[#D1EAEF] inline-flex items-center justify-center shadow-xs">
                    <Stethoscope className="h-4 w-4" />
                  </span>
                  <div className="rounded-3xl bg-white border border-[#1E2A2E]/8 p-4 sm:p-5 shadow-xs space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#125B67]">
                          Step 1
                        </span>
                        <h4 className="text-base font-bold text-[#1E2A2E]">
                          Start as an LPN ({cardiacProgram.lpnEntryLabel})
                        </h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FAF6F0] text-[#1E2A2E] border border-[#EFE6DA] tabular-nums">
                        {hospital.payVsRentMath.startingLpnHourly}
                      </span>
                    </div>
                    <p className="text-sm text-[#42555B] leading-relaxed">
                      {cardiacProgram.transferPathway}
                    </p>
                    <p className="text-xs text-[#66787E] tabular-nums">
                      Est. monthly gross: {hospital.payVsRentMath.startingLpnMonthlyGross}
                    </p>
                  </div>
                </li>

                {/* Step 2 */}
                <li className="relative pl-12">
                  <span
                    aria-hidden="true"
                    className="absolute left-[17px] top-9 -bottom-5 w-0.5 bg-[#E6DDD0]"
                  />
                  <span className="absolute left-0 top-0.5 h-9 w-9 rounded-full bg-[#FFF2ED] text-[#C95C43] border border-[#FCDFD5] inline-flex items-center justify-center shadow-xs">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div className="rounded-3xl bg-white border border-[#1E2A2E]/8 p-4 sm:p-5 shadow-xs space-y-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#C95C43]">
                        Step 2
                      </span>
                      <h4 className="text-base font-bold text-[#1E2A2E]">
                        Bridge to RN ({cardiacProgram.adnAccepted ? 'ADN Friendly' : 'BSN Required'})
                      </h4>
                    </div>

                    <div className="space-y-2.5 text-sm text-[#42555B] leading-relaxed">
                      <div className="rounded-2xl bg-[#FAF6F0] p-3.5 border border-[#EFE6DA]">
                        <p className="text-xs font-semibold text-[#1E2A2E] mb-1">
                          Closest LPN-to-RN Bridge Program
                        </p>
                        <p className="text-xs sm:text-sm text-[#42555B]">
                          {hospital.tuitionAndBridgeSupport.closestBridgeProgram}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#1E2A2E] mb-0.5">
                          Tuition Assistance
                        </p>
                        <p className="text-xs sm:text-sm">
                          {hospital.tuitionAndBridgeSupport.tuitionAssistance}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div className="rounded-2xl bg-[#FAF6F0] p-3 border border-[#EFE6DA]">
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E2A2E] mb-1">
                            <Clock className="h-3.5 w-3.5 text-[#125B67]" />
                            Waiting Period
                          </p>
                          <p className="text-xs text-[#42555B] leading-relaxed">
                            {hospital.tuitionAndBridgeSupport.waitingPeriod}
                          </p>
                        </div>
                        <div className="rounded-2xl bg-[#FAF6F0] p-3 border border-[#EFE6DA]">
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E2A2E] mb-1">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#125B67]" />
                            Work Commitment
                          </p>
                          <p className="text-xs text-[#42555B] leading-relaxed">
                            {hospital.tuitionAndBridgeSupport.workCommitment}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>

                {/* Step 3 */}
                <li className="relative pl-12">
                  <span className="absolute left-0 top-0.5 h-9 w-9 rounded-full bg-[#EDF7F3] text-[#1E785B] border border-[#C5E7DA] inline-flex items-center justify-center shadow-xs">
                    <HeartPulse className="h-4 w-4" />
                  </span>
                  <div className="rounded-3xl bg-white border border-[#1E2A2E]/8 p-4 sm:p-5 shadow-xs space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#1E785B]">
                          Step 3
                        </span>
                        <h4 className="text-base font-bold text-[#1E2A2E]">
                          Move into Pediatric Cardiac ICU
                        </h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#EDF7F3] text-[#1E785B] border border-[#C5E7DA] tabular-nums">
                        {hospital.payVsRentMath.newGradRnHourly}
                      </span>
                    </div>
                    <p className="text-sm text-[#42555B] leading-relaxed">
                      {cardiacProgram.unitSummary}
                    </p>
                    <p className="text-xs text-[#66787E] tabular-nums">
                      Est. new-grad RN monthly gross:{' '}
                      {hospital.payVsRentMath.newGradRnMonthlyGross}
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            {/* Lifestyle & Fitness Block */}
            <div className="rounded-3xl bg-gradient-to-br from-[#FBF5ED] to-[#F3F8F9] border border-[#EFE6DA] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#1E2A2E] inline-flex items-center gap-2">
                  <Sun className="h-4 w-4 text-[#E57359]" />
                  20s Fitness &amp; Lifestyle
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#125B67] bg-white px-3 py-1 rounded-full border border-[#D1EAEF] tabular-nums">
                  <Waves className="h-3.5 w-3.5" />
                  {hospital.coastalLifestyle.beachDriveMinutes <= 60
                    ? `${hospital.coastalLifestyle.nearestBeach} • ${formatBeachDrive(hospital.coastalLifestyle.beachDriveMinutes)}`
                    : hospital.coastalLifestyle.nearestBeach}
                </span>
              </div>

              <p className="text-sm text-[#42555B] leading-relaxed">
                {hospital.coastalLifestyle.twentiesCoupleVibe}
              </p>

              <p className="pt-2.5 border-t border-[#1E2A2E]/8 text-xs text-[#66787E] flex items-start gap-2 leading-relaxed">
                <Landmark className="h-3.5 w-3.5 text-[#66787E] shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold text-[#42555B]">Local banking: </strong>
                  {hospital.coastalLifestyle.localBankingNote}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
