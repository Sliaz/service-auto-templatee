const RO_COUNTY_CODES = new Set([
  "AB", "AG", "AR", "B", "BC", "BH", "BN", "BR", "BT", "BV", "BZ",
  "CJ", "CL", "CS", "CT", "CV", "DB", "DJ", "GJ", "GL", "GR", "HD",
  "HR", "IF", "IL", "IS", "MH", "MM", "MS", "NT", "OT", "PH", "SB",
  "SJ", "SM", "SV", "TL", "TM", "TR", "VL", "VN", "VS",
]);

/**
 * Formats Romanian license plates cleanly as the user types:
 * - Bucharest: `B 12 ABC`, `B 123 ABC`
 * - Counties: `IF 01 XYZ`, `CJ 99 ABC`
 * - Temporary (red) plates: `B 012345`, `IF 012345`
 * When `isForeign` is true, keeps uppercase alphanumeric with single spaces/hyphens.
 */
export function formatLicensePlate(raw: string, isForeign = false): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9 -]/g, "");
  if (isForeign) {
    return cleaned.replace(/\s{2,}/g, " ").trimStart().slice(0, 14);
  }

  const compact = cleaned.replace(/[\s-]+/g, "");
  if (!compact) return "";

  // Standard Bucharest: B + 2..3 digits + 0..3 letters
  const bucharestMatch = /^B(\d{2,3})([A-Z]{0,3})$/.exec(compact);
  if (bucharestMatch) {
    const [, digits, letters] = bucharestMatch;
    return letters ? `B ${digits} ${letters}` : `B ${digits}`;
  }

  // Temporary Bucharest: B + 4..6 digits
  const bucharestTemp = /^B(\d{4,6})$/.exec(compact);
  if (bucharestTemp) {
    return `B ${bucharestTemp[1]}`;
  }

  // Standard County: 2-letter county code + 2 digits + 0..3 letters
  const countyMatch = /^([A-Z]{2})(\d{2})([A-Z]{0,3})$/.exec(compact);
  if (countyMatch && RO_COUNTY_CODES.has(countyMatch[1])) {
    const [, county, digits, letters] = countyMatch;
    return letters ? `${county} ${digits} ${letters}` : `${county} ${digits}`;
  }

  // Temporary County: 2-letter county code + 3..6 digits
  const countyTemp = /^([A-Z]{2})(\d{3,6})$/.exec(compact);
  if (countyTemp && RO_COUNTY_CODES.has(countyTemp[1])) {
    return `${countyTemp[1]} ${countyTemp[2]}`;
  }

  return cleaned.replace(/\s{2,}/g, " ").trimStart().slice(0, 14);
}

const RO_BUCHAREST_STANDARD = /^B (\d{2,3}) ([A-Z]{3})$/;
const RO_COUNTY_STANDARD = /^([A-Z]{2}) (\d{2}) ([A-Z]{3})$/;
const RO_TEMP_RED = /^(B|[A-Z]{2}) (0\d{5})$/;
const FOREIGN_PLATE_REGEX = /^[A-Z0-9][A-Z0-9 -]{3,11}[A-Z0-9]$/;

export function isValidRomanianPlate(raw: string): boolean {
  const formatted = formatLicensePlate(raw, false).trim();

  const bucharest = RO_BUCHAREST_STANDARD.exec(formatted);
  if (bucharest) {
    return Number.parseInt(bucharest[1], 10) > 0;
  }

  const county = RO_COUNTY_STANDARD.exec(formatted);
  if (county) {
    return RO_COUNTY_CODES.has(county[1]) && Number.parseInt(county[2], 10) > 0;
  }

  const temp = RO_TEMP_RED.exec(formatted);
  if (temp) {
    return RO_COUNTY_CODES.has(temp[1]);
  }

  return false;
}

export function isValidForeignPlate(raw: string): boolean {
  const formatted = formatLicensePlate(raw, true).trim();
  const compact = formatted.replace(/[\s-]+/g, "");
  return (
    FOREIGN_PLATE_REGEX.test(formatted) &&
    compact.length >= 5 &&
    compact.length <= 12 &&
    /\d/.test(compact) &&
    /[A-Z]/.test(compact)
  );
}

export function isValidLicensePlate(raw: string, isForeign = false): boolean {
  return isForeign ? isValidForeignPlate(raw) : isValidRomanianPlate(raw);
}
