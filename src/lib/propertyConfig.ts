// Central place for Property Management scoping.
// Your backend routes are hotel/org scoped:
// - /api/v1/hotels/{hotelCode}/...
// - /api/v1/orgs/{orgId}/...
//
// For now we default these. You can replace with real values or env-based config later.
const FALLBACK_ORG_ID = 'e3ca60db-1094-442d-af38-c2c3ce8f239b';

export let DEFAULT_ORG_ID = FALLBACK_ORG_ID;

export function setActiveOrgId(orgId?: string | null) {
  DEFAULT_ORG_ID = orgId?.trim() || FALLBACK_ORG_ID;
}
export const DEFAULT_HOTEL_CODE = 'COTBA';

// Reference-app display names used while the hotel directory is loading or
// when a session only contains the hotel code.
export const HOTEL_DISPLAY_NAMES: Record<string, string> = {
  COTBA: 'Hampton Inn Cotulla',
};

export function getHotelDisplayName(code?: string | null, name?: string | null) {
  const normalizedCode = code?.trim().toUpperCase();
  const normalizedName = name?.trim();
  if (normalizedName && (!normalizedCode || normalizedName.toUpperCase() !== normalizedCode)) {
    return normalizedName;
  }
  return (normalizedCode && HOTEL_DISPLAY_NAMES[normalizedCode]) || normalizedName || normalizedCode || '';
}

