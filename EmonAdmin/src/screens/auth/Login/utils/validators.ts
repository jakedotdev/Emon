export function validateEmail(value: string): string | null {
  if (!value) return 'Email is required';
  const re = /[^@\s]+@[^@\s]+\.[^@\s]+/;
  return re.test(value) ? null : 'Enter a valid email address';
}

export function validateRequired(value: string, label = 'Field'): string | null {
  if (!value || value.trim().length === 0) return `${label} is required`;
  return null;
}
