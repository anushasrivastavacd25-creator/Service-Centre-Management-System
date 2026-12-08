import { JobCard } from './job-card.model';

export interface Dashboard {
  totalJobCards: number;
  openJobCards: number;
  inProgressJobCards: number;
  completedJobCards: number;
  totalCustomers: number;
  totalVehicles: number;
  totalBookings: number;
  availableTechnicians: number;
  recentJobCards: JobCard[];
}
