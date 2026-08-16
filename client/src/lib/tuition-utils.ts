import type { TFunction } from 'i18next';

export type TuitionPaymentGates = {
  semester1Open: boolean;
  semester2Open: boolean;
};

export type TuitionInstallmentRow = {
  id: string;
  label: string;
  semesterKey?: string;
  academicYear: string;
  amountDue: number;
  amountPaid: number;
  remaining: number;
  status: string;
};

export function isInstallmentFullyPaid(inst: Pick<TuitionInstallmentRow, 'status' | 'remaining'>) {
  return inst.status === 'PAID' || inst.remaining <= 0.01;
}

export function isSemesterPaymentOpen(
  semesterKey: string | undefined,
  gates: TuitionPaymentGates
) {
  if (semesterKey === 'semester-1') return gates.semester1Open;
  if (semesterKey === 'semester-2') return gates.semester2Open;
  return true;
}

export function canPayInstallment(
  installments: TuitionInstallmentRow[],
  inst: TuitionInstallmentRow,
  gates?: TuitionPaymentGates
) {
  if (inst.remaining <= 0.01) return false;
  if (gates && !isSemesterPaymentOpen(inst.semesterKey, gates)) return false;
  if (inst.semesterKey === 'semester-2') {
    const first = installments.find((i) => i.semesterKey === 'semester-1');
    if (first && !isInstallmentFullyPaid(first)) return false;
  }
  return true;
}

export function installmentDisplayLabel(
  inst: Pick<TuitionInstallmentRow, 'semesterKey' | 'label'>,
  t: TFunction
) {
  if (inst.semesterKey === 'semester-1') return t('tuition.semesterFirstTitle');
  if (inst.semesterKey === 'semester-2') return t('tuition.semesterSecondTitle');
  return inst.label;
}

export function sortInstallments(installments: TuitionInstallmentRow[]) {
  return [...installments].sort((a, b) => {
    const order = (key?: string) => (key === 'semester-2' ? 2 : 1);
    return order(a.semesterKey) - order(b.semesterKey);
  });
}

export type TuitionNewsItem = {
  category?: string;
  enablePayNow?: boolean;
  tuitionSemesterKey?: string | null;
  title?: string;
  content?: string;
};

/** @deprecated Use paymentGates from tuition summary instead. */
export function isSecondSemesterPaymentOpen(news: TuitionNewsItem[]) {
  return news.some((n) => {
    if (n.category !== 'TUITION' || !n.enablePayNow) return false;
    if (n.tuitionSemesterKey === 'semester-2') return true;
    const text = `${n.title ?? ''} ${n.content ?? ''}`;
    return /second|الثاني|semester\s*2|فصل\s*2|الفصل الدراسي الثاني/i.test(text);
  });
}

export function tuitionPayBlockReason(
  inst: TuitionInstallmentRow,
  installments: TuitionInstallmentRow[],
  gates: TuitionPaymentGates,
  t: TFunction
): string | undefined {
  if (isInstallmentFullyPaid(inst) || inst.remaining <= 0.01) return undefined;
  if (!isSemesterPaymentOpen(inst.semesterKey, gates)) {
    if (inst.semesterKey === 'semester-2') return t('tuition.secondSemesterWaitingAdmin');
    return t('tuition.semester1PaymentClosed');
  }
  if (inst.semesterKey === 'semester-2') {
    const first = installments.find((i) => i.semesterKey === 'semester-1');
    if (first && !isInstallmentFullyPaid(first)) return t('tuition.payFirstSemesterFirst');
  }
  return undefined;
}
