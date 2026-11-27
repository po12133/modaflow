export interface PendingCommissions {
  payee: string;
  count: number;
  total: string;
  codes: string[];
  since: string;
}

export interface PaidCommission {
  id: string;
  payee: string;
  amount: string;
  percent: number;
  paidAt: string;
  code: string;
  tenant: string;
}

export interface CommissionsView {
  pending: PendingCommissions[];
  paid: PaidCommission[];
}
