export interface Vehicle {
  id?: number;
  vehicleNumber: string;
  customerId: number | null;
  customerName: string;
  make: string;
  model: string;
  year: number;
  status: string;
}
