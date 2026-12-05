import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Heart,
  HeartPulse,
  MapPin,
  Sparkles,
  Stethoscope,
  Waves,
} from 'lucide-react';
import type { Hospital, PayStage } from '../data/types';
import {
  formatBeachDrive,
  formatCurrency,
  getFinancialSnapshot,
  splitHospitalName,
} from '../utils/finance';
import { getHospitalPhoto } from '../utils/images';

interface HospitalCardProps {
  hospital: Hospital;
  payStage: PayStage;
  splitRent: boolean;
  isSaved: boolean;
  onToggleSave: (rank: number) => void;
  onOpenRoadmap: (hospital: Hospital) => void;
}

export function HospitalCard({
  hospital,
  payStage,
  splitRent,
  isSaved,
  onToggleSave,
  onOpenRoadmap,
}: HospitalCardProps) {
  const finance = getFinancialSnapshot(hospital, payStage, splitRent);
  const { cardiacProgram } = hospital;
  const nameParts = splitHospitalName(hospital.hospitalSystem);
  const photo = getHospitalPhoto(hospital.rank);
  const isCoastalBeach = hospital.coastalLifestyle.beachDriveMinutes <= 30;

  return (
    <article
      id={`hospital-card-${hospital.rank}`}
      className="group coastal-card rounded-[28px] overflow-hidden flex flex-col"
    >
      {/* Sunlit Airbnb-Style Destination Photo Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFE6DA]">
        <img
          src={photo.src}
          alt={photo.alt}
          loading={hospital.rank <= 3 ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#162328]/45 via-[#162328]/12 to-transparent"
        />

        {/* Floating Top Row: Rank Pill + Heart */}
        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2">
          <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#1E2A2E]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                isCoastalBeach ? 'bg-[#E57359]' : 'bg-[#125B67]'
              }`}
            />
            <span className="tabular-nums">#{hospital.rank} Overall</span>
            <span aria-hidden="true" className="text-[#1E2A2E]/35">
              •
            </span>
            <span className="text-[#42555B]">{hospital.regionCategory}</span>
          </span>

          <button
            id={`save-hospital-${hospital.rank}`}
            type="button"
            aria-label={
              isSaved
                ? `Remove ${nameParts.primary} from saved favorites`
                : `Save ${nameParts.primary} to favorites`
            }
            aria-pressed={isSaved}
            onClick={() => onToggleSave(hospital.rank)}
            className={`glass-pill h-10 w-10 rounded-full inline-flex items-center justify-center shrink-0 transition-transform duration-150 hover:scale-105 ${
              isSaved ? 'text-[#E57359] animate-heart-pop' : 'text-[#42555B] hover:text-[#E57359]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isSaved ? 'fill-[#E57359] text-[#E57359]' : ''}`}
            />
          </button>
        </div>

        {/* Floating Bottom-Left Beach / Waterfront Badge */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center">
          <span className="glass-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[#1E2A2E] tabular-nums max-w-full truncate">
            <Waves className="h-3.5 w-3.5 text-[#125B67] shrink-0" />
            <span className="truncate">
              {hospital.coastalLifestyle.beachDriveMinutes <= 60
                ? `${hospital.coastalLifestyle.nearestBeach} • ${formatBeachDrive(hospital.coastalLifestyle.beachDriveMinutes)}`
                : hospital.coastalLifestyle.nearestBeach}
            </span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* City + Hospital Name */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C95C43]">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {hospital.city}, {hospital.state}
              </span>
            </div>
            <h2 className="font-display text-[1.22rem] font-semibold tracking-[-0.015em] text-[#1E2A2E] leading-snug">
              {nameParts.primary}
            </h2>
            {nameParts.subtitle && (
              <p className="text-xs font-medium text-[#66787E] leading-snug">
                {nameParts.subtitle}
              </p>
            )}
          </div>

          {/* Pediatric Cardiac Clinical Badges */}
          <div className="flex flex-wrap gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                cardiacProgram.isTop50Heart
                  ? 'bg-[#EBF6F8] text-[#125B67] border-[#D1EAEF]'
                  : 'bg-[#FAF6F0] text-[#42555B] border-[#EFE6DA]'
              }`}
            >
              <HeartPulse className="h-3.5 w-3.5 shrink-0" />
              <span>{cardiacProgram.badgeLabel}</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                cardiacProgram.directNewGradPcicu
                  ? 'bg-[#EDF7F3] text-[#1E785B] border-[#C5E7DA]'
                  : 'bg-[#FFF7E8] text-[#A55E0B] border-[#F6DFB3]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                {cardiacProgram.directNewGradPcicu
                  ? 'Direct New-Grad PCICU'
                  : 'Competitive PCICU Entry'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-[#FAF6F0] text-[#42555B] border-[#EFE6DA]">
              <Stethoscope className="h-3.5 w-3.5 shrink-0 text-[#125B67]" />
              <span>{cardiacProgram.lpnEntryLabel}</span>
            </span>
          </div>

          {/* Sunlit Pay-vs-Rent Savings Panel */}
          <div className="rounded-2xl bg-[#FAF6F0] px-4 py-3.5 border border-[#EFE6DA] space-y-2.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#66787E]">
                  {payStage === 'lpn' ? 'Year 1 LPN Pay' : 'Post-Bridge PCICU RN'}
                </p>
                <p className="text-sm font-bold text-[#1E2A2E] tabular-nums mt-0.5">
                  {finance.hourlyRangeLabel}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-[#66787E]">
                  {splitRent ? 'Leftover after ½ rent' : 'Leftover after rent'}
                </p>
                <p
                  className={`text-xl font-bold leading-tight tabular-nums ${
                    finance.leftoverCash >= 0 ? 'text-[#125B67]' : 'text-[#C95C43]'
                  }`}
                >
                  {formatCurrency(finance.leftoverCash, { signed: true })}
                  <span className="text-xs font-semibold text-[#66787E]">/mo</span>
                </p>
              </div>
            </div>

            <div
              aria-label={`${splitRent ? 'Your half of rent' : 'Rent'} is ${finance.rentSharePercent}% of estimated monthly take-home and leftover cash is ${finance.leftoverSharePercent}%`}
              className="h-2.5 w-full rounded-full bg-[#ECE3D6] overflow-hidden flex"
            >
              <div
                className="h-full bg-[#E57359] transition-[width] duration-300 ease-out"
                style={{ width: `${finance.rentSharePercent}%` }}
              />
              <div
                className="h-full bg-[#125B67] transition-[width] duration-300 ease-out"
                style={{ width: `${finance.leftoverSharePercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-[#4E6167] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E57359]" aria-hidden="true" />
                <span>
                  {splitRent
                    ? `Your ½ rent ~${formatCurrency(finance.effectiveRent)}/mo`
                    : `Rent ~${formatCurrency(finance.effectiveRent)}/mo`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#125B67]" aria-hidden="true" />
                <span>
                  Est. net {formatCurrency(finance.estMonthlyTakeHome)}/mo (
                  {Math.round(finance.takeHomeRate * 100)}%
                  {finance.isNoIncomeTaxState ? ' FL' : ''})
                </span>
              </span>
            </div>

            <p className="text-xs text-[#42555B] leading-relaxed pt-2 border-t border-[#1E2A2E]/7">
              {hospital.payVsRentMath.affordabilityTake}
            </p>
          </div>

          {/* Scannable Culture: The Good & Watch Outs */}
          <div className="space-y-2.5 pt-0.5">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#1E785B] shrink-0 mt-0.5" />
              <p className="text-sm text-[#42555B] leading-relaxed">
                <strong className="font-semibold text-[#1E2A2E]">The Good: </strong>
                {hospital.realNurseCulture.overallVibe}
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-[#A55E0B] shrink-0 mt-0.5" />
              <p className="text-sm text-[#42555B] leading-relaxed">
                <strong className="font-semibold text-[#1E2A2E]">Watch Outs: </strong>
                {hospital.realNurseCulture.watchOuts}
              </p>
            </div>
          </div>
        </div>

        {/* Pill Primary CTA */}
        <button
          id={`roadmap-btn-${hospital.rank}`}
          type="button"
          onClick={() => onOpenRoadmap(hospital)}
          className="group/btn mt-1 w-full h-11 rounded-full bg-[#125B67] hover:bg-[#0D4650] active:bg-[#09353D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 shadow-[0_8px_20px_-8px_rgba(18,91,103,0.55)]"
        >
          <span>View 2-Year PCICU Roadmap</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}
