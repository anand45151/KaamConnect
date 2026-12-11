/**
 * Location & PIN-code matching utility for Indian cities/localities.
 * Structured to allow future Google Maps Geocoding / Distance Matrix API integration
 * via env.googleMapsApiKey without changing route contracts.
 */

export interface LocationPoint {
  city: string;
  area: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
}

/**
 * Computes a proximity score between a job location and a worker's service area.
 * - Exact PIN code match: 100
 * - Same 3-digit PIN prefix (same postal sub-region) + same city: 75
 * - Same city + matching area substring: 65
 * - Same city: 40
 * - Otherwise: 0
 */
export function computeLocationMatchScore(
  job: LocationPoint,
  workerArea: { city: string; area: string; pincode: string }
): number {
  const jobPin = job.pincode.trim();
  const workerPin = workerArea.pincode.trim();
  const jobCity = job.city.trim().toLowerCase();
  const workerCity = workerArea.city.trim().toLowerCase();
  const jobArea = job.area.trim().toLowerCase();
  const wArea = workerArea.area.trim().toLowerCase();

  if (jobPin && workerPin && jobPin === workerPin) {
    return 100;
  }

  if (jobCity && workerCity && jobCity === workerCity) {
    if (jobPin.length >= 3 && workerPin.length >= 3 && jobPin.slice(0, 3) === workerPin.slice(0, 3)) {
      return 75;
    }
    if (jobArea && wArea && (jobArea.includes(wArea) || wArea.includes(jobArea))) {
      return 65;
    }
    return 40;
  }

  return 0;
}

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

export function isValidIndianMobile(mobile: string): boolean {
  return /^(\+91[\-\s]?)?[6-9]\d{9}$/.test(mobile.trim());
}
