export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface ServiceBooking {
  id?: number;
  customerId: number | null;
  customerName: string;
  vehicleNumber: string;
  serviceType: string;
  /** ISO date, yyyy-MM-dd */
  bookingDate: string;
  status: BookingStatus | string;
  notes: string;
}
