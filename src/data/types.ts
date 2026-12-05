export interface CardiacProgramInfo {
  unitSummary: string;
  badgeLabel: string;
  /** 3 = Dedicated PCICU + Heart Transplant, 2 = Dedicated PCICU/CVICU, 1 = Combined Cardiac PICU */
  tier: number;
  isTop50Heart: boolean;
  hasHeartTransplant: boolean;
  directNewGradPcicu: boolean;
  adnAccepted: boolean;
  lpnEntryLabel: string;
  transferPathway: string;
}

export interface TuitionAndBridgeSupport {
  tuitionAssistance: string;
  waitingPeriod: string;
  workCommitment: string;
  closestBridgeProgram: string;
}

export interface PayVsRentMath {
  startingLpnHourly: string;
  startingLpnMonthlyGross: string;
  newGradRnHourly: string;
  newGradRnMonthlyGross: string;
  avgRent1To2Br: string;
  affordabilityTake: string;
}

export interface RealNurseCulture {
  overallVibe: string;
  watchOuts: string;
}

export interface CoastalLifestyle {
  nearestBeach: string;
  beachDriveMinutes: number;
  twentiesCoupleVibe: string;
  localBankingNote: string;
}

export interface Hospital {
  rank: number;
  hospitalSystem: string;
  city: string;
  state: string;
  regionCategory: string;
  cardiacProgram: CardiacProgramInfo;
  tuitionAndBridgeSupport: TuitionAndBridgeSupport;
  payVsRentMath: PayVsRentMath;
  realNurseCulture: RealNurseCulture;
  coastalLifestyle: CoastalLifestyle;
}

export type PayStage = 'lpn' | 'rn';

export type FilterKey =
  | 'all'
  | 'coastalBeach'
  | 'top50Heart'
  | 'directNewGrad'
  | 'heartTransplant'
  | 'adnFriendly'
  | 'saved';

export type SortKey = 'rank' | 'leftoverCash' | 'closestBeach' | 'highestRnPay';
