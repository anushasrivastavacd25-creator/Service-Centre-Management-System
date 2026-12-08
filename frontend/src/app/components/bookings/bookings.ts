import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ServiceBooking } from '../../core/models/service-booking.model';
import { Customer } from '../../core/models/customer.model';
import { Vehicle } from '../../core/models/vehicle.model';
import { ServiceBookingService } from '../../core/services/service-booking.service';
import { CustomerService } from '../../core/services/customer.service';
import { VehicleService } from '../../core/services/vehicle.service';
import { apiError, todayIso } from '../../core/api';
import { LabelPipe } from '../../core/label.pipe';

const blank = (): ServiceBooking => ({
  customerId: null,
  customerName: '',
  vehicleNumber: '',
  serviceType: 'Periodic Service',
  bookingDate: todayIso(),
  status: 'PENDING',
  notes: ''
});

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [RouterLink, FormsModule, LabelPipe],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css'
})
export class Bookings implements OnInit {
  private api = inject(ServiceBookingService);
  private customerApi = inject(CustomerService);
  private vehicleApi = inject(VehicleService);

  readonly statuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
  readonly serviceTypes = ['Periodic Service', 'Brake Service', 'AC Repair', 'Engine Repair', 'Wheel Alignment', 'Battery Replacement', 'Body & Paint'];
  readonly today = todayIso();

  bookings = signal<ServiceBooking[]>([]);
  customers = signal<Customer[]>([]);
  vehicles = signal<Vehicle[]>([]);
  search = signal('');
  statusFilter = signal('ALL');
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  editingId = signal<number | null>(null);
  formOpen = signal(false);
  form: ServiceBooking = blank();

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const st = this.statusFilter();
    return this.bookings().filter(
      (b) =>
        (st === 'ALL' || b.status === st) &&
        (!q ||
          [b.customerName, b.vehicleNumber, b.serviceType, b.bookingDate, b.notes].some((x) =>
            (x ?? '').toLowerCase().includes(q)
          ))
    );
  });

  /** The server only accepts a vehicle together with its owner, so the owner follows the chosen vehicle. */
  onVehicleChange(): void {
    this.form.customerId = this.vehicles().find((v) => v.vehicleNumber === this.form.vehicleNumber)?.customerId ?? null;
  }

  owner(): Customer | undefined {
    return this.customers().find((c) => c.id === this.form.customerId);
  }

  statusClass(s: string): string {
    switch (s) {
      case 'CONFIRMED': return 'bg-primary';
      case 'COMPLETED': return 'bg-success';
      case 'CANCELLED': return 'bg-secondary';
      default: return 'bg-warning text-dark';
    }
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      bookings: this.api.getAll(),
      customers: this.customerApi.getAll(),
      vehicles: this.vehicleApi.getAll()
    }).subscribe({
      next: (r) => {
        this.bookings.set(r.bookings);
        this.customers.set(r.customers);
        this.vehicles.set(r.vehicles);
        this.error.set(null);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(apiError(e));
        this.loading.set(false);
      }
    });
  }

  save(): void {
    this.saving.set(true);
    const id = this.editingId();
    const call = id === null ? this.api.create({ ...this.form }) : this.api.update(id, { ...this.form });
    call.subscribe({
      next: () => {
        this.saving.set(false);
        this.reset();
        this.load();
      },
      error: (e) => {
        this.error.set(apiError(e));
        this.saving.set(false);
      }
    });
  }

  edit(b: ServiceBooking): void {
    this.editingId.set(b.id ?? null);
    this.form = { ...b, notes: b.notes ?? '' };
    this.error.set(null);
    this.formOpen.set(true);
    window.scrollTo({ top: 0 });
  }

  openNew(): void {
    this.reset();
    this.formOpen.set(true);
  }

  reset(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
    this.form = blank();
    this.error.set(null);
  }

  remove(b: ServiceBooking): void {
    if (b.id == null || !confirm(`Delete booking #${b.id} for ${b.vehicleNumber}?`)) return;
    this.api.delete(b.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(apiError(e))
    });
  }
}
