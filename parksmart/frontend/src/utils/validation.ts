/**
 * Normalizes a vehicle registration plate by trimming whitespace and uppercasing.
 */
export function normalizeVehicleNumber(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '-');
}

/**
 * Validates registration plates across common international & regional formats
 * (e.g., KA-01-AB-1234, MH12DE1433, ABC-1234, NY-4821X).
 * Must be 4–14 alphanumeric/hyphen/space characters, containing both letters and digits.
 */
export function validateVehicleNumber(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Vehicle registration number is required.';
  }
  if (trimmed.length < 4 || trimmed.length > 15) {
    return 'Registration number must be between 4 and 15 characters.';
  }
  if (!/^[A-Za-z0-9\-\s]+$/.test(trimmed)) {
    return 'Only letters, numbers, spaces, and hyphens are allowed.';
  }
  const hasLetter = /[A-Za-z]/.test(trimmed);
  const hasDigit = /[0-9]/.test(trimmed);
  if (!hasLetter || !hasDigit) {
    return 'Registration number must contain both letters and numbers (e.g. KA-01-AB-1234).';
  }
  return null;
}
