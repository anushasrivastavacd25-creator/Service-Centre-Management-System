export type Availability = 'AVAILABLE' | 'BUSY' | 'ON_LEAVE';

export interface Technician {
  id?: number;
  name: string;
  specialization: string;
  phone: string;
  availability: Availability;
  status: string;
}
