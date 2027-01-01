import { Enterprise, Product, EnterpriseCategory, DriverProfile, DriverBadge } from '../types';

export const INITIAL_DRIVER_BADGES: DriverBadge[] = [];

/**
 * Returns empty arrays so no fake enterprises or products are pre-generated.
 * Vendors and users must create their own boutiques and cages.
 */
export function generateEnterprisesAndProductsForLocation(
  cityNameOrRegion: string,
  countryCode: string,
  countryName: string,
  currencySymbol: string = 'FCFA',
  phoneCode: string = '+221'
): { enterprises: Enterprise[]; products: Product[] } {
  return { enterprises: [], products: [] };
}

/**
 * Returns empty array so no fake drivers are pre-generated.
 */
export function generateDriversForLocation(
  cityNameOrRegion: string,
  countryCode: string,
  countryName: string,
  currencySymbol: string = 'FCFA',
  phoneCode: string = '+221'
): DriverProfile[] {
  return [];
}
