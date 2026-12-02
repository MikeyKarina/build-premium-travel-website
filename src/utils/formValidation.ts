export function validateLeadContact(name: string, email: string, phone: string, country: string): string | null {
  if (name.trim().length < 2) return 'Enter the lead traveller name (at least 2 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.';
  if (phone.replace(/\D/g, '').length < 7) return 'Enter a phone number with at least 7 digits.';
  if (!country.trim()) return 'Select your country of residence.';
  return null;
}