export interface HospitalPhoto {
  src: string;
  alt: string;
}

const BASE = import.meta.env.BASE_URL;

const PHOTO_MAP: Record<number, HospitalPhoto> = {
  1: {
    src: `${BASE}images/hospital-1.webp`,
    alt: 'Sunlit pastel historic townhouses and palmettos in downtown Charleston, SC',
  },
  2: {
    src: `${BASE}images/hospital-2.webp`,
    alt: 'Golden hour bayfront cafe and beach cruiser in St. Petersburg, FL',
  },
  3: {
    src: `${BASE}images/hospital-3.webp`,
    alt: 'Morning runners along the palm-lined Hollywood Beach Broadwalk, FL',
  },
  4: {
    src: `${BASE}images/hospital-4.webp`,
    alt: 'Pastel beach cruisers, palms, and turquoise surf at Neptune Beach, Jacksonville FL',
  },
  5: {
    src: `${BASE}images/hospital-5.webp`,
    alt: 'Blooming azaleas, brick paths, and sunlit outdoor coffee patio in Durham, NC',
  },
  6: {
    src: `${BASE}images/hospital-6.webp`,
    alt: 'Morning runners and coffee shops along Charlotte South End Rail Trail, NC',
  },
  7: {
    src: `${BASE}images/hospital-7.webp`,
    alt: 'Sunlit runners and outdoor coffee patio on the Atlanta BeltLine, GA',
  },
  8: {
    src: `${BASE}images/hospital-8.webp`,
    alt: 'Lakeside morning run and brunch patio in Winter Park / Lake Eola, Orlando FL',
  },
  9: {
    src: `${BASE}images/hospital-9.webp`,
    alt: 'Turquoise ocean, swaying palms, and white sand beach at Key Biscayne, Miami FL',
  },
  10: {
    src: `${BASE}images/hospital-10.webp`,
    alt: 'Sunrise boardwalk runners and pastel cruisers at Virginia Beach, VA',
  },
};

export function getHospitalPhoto(rank: number): HospitalPhoto {
  return (
    PHOTO_MAP[rank] ?? {
      src: `${BASE}images/hospital-1.webp`,
      alt: 'Sunlit Southeast coastal morning',
    }
  );
}
