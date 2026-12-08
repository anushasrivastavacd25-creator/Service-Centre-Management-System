export type RecordStatus = 'ACTIVE' | 'INACTIVE';

export interface Customer {
  id?: number;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  status: RecordStatus | string;
}
