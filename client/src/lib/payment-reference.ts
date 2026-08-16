/** Stable demo payment reference for a tuition installment (same before/after confirm). */
export function tuitionPaymentReference(installmentId: string): string {
  const compact = installmentId.replace(/-/g, '').slice(0, 12).toUpperCase();
  return `SPU-PAY-${compact}`;
}

/** One-time reference for transcript/clearance fee dialogs. */
export function createServicePaymentReference(prefix: 'TR' | 'CL'): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}${suffix}`;
}
