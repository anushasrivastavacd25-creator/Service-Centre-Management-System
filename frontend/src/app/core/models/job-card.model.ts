export type JobStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';

export interface JobCard {
  id?: number;
  jobCardNumber?: string;
  customerId: number | null;
  customerName: string;
  vehicleNumber: string;
  technicianId: number | null;
  technicianName: string | null;
  status: JobStatus;
  estimatedCost: number;
  issueDescription: string;
  /** ISO date-time */
  createdAt?: string;
}
