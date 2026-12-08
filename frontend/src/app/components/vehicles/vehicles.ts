import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, of, switchMap, tap } from 'rxjs';
import { Vehicle } from '../../core/models/vehicle.model';
import { Customer } from '../../core/models/customer.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { CustomerService } from '../../core/services/customer.service';
import { apiError } from '../../core/api';
import { DigitsOnly } from '../../core/directives/digits-only.directive';
import { CAR_MODELS } from '../../core/car-models';
import { LabelPipe } from '../../core/label.pipe';

const blank = (): Vehicle => ({
  vehicleNumber: '',
  customerId: null,
  customerName: '',
  make: '',
  model: '',
  year: new Date().getFullYear(),
  status: 'ACTIVE'
});

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [DigitsOnly, FormsModule, LabelPipe],
  templateUrl: './vehicles.html',
  styleUrl: './vehicles.css'
})
export class Vehicles implements OnInit {
  private api = inject(VehicleService);
  private customerApi = inject(CustomerService);

  vehicles = signal<Vehicle[]>([]);
  customers = signal<Customer[]>([]);
  search = signal('');
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  editingId = signal<number | null>(null);
  formOpen = signal(false);
  form: Vehicle = blank();

  /** The owner is typed in; a matching customer is reused, otherwise a new one is saved. */
  ownerName = '';
  ownerPhone = '';

  readonly other = '__other__';
  readonly makes = Object.keys(CAR_MODELS);
  makeChoice = '';
  modelChoice = '';

  models(): string[] {
    return CAR_MODELS[this.makeChoice] ?? [];
  }

  onMakeChange(): void {
    this.form.make = this.makeChoice === this.other ? '' : this.makeChoice;
    this.form.model = '';
    this.modelChoice = '';
  }

  onModelChange(): void {
    this.form.model = this.modelChoice === this.other ? '' : this.modelChoice;
  }

  /** Fills in the name when the phone number belongs to exactly one customer. */
  onPhoneChange(): void {
    const found = this.customers().filter((c) => c.phone === this.ownerPhone);
    if (found.length === 1 && !this.ownerName.trim()) this.ownerName = found[0].customerName;
  }

  matchingOwner(): Customer | undefined {
    const name = this.ownerName.trim().toLowerCase();
    return this.customers().find((c) => c.phone === this.ownerPhone && c.customerName.toLowerCase() === name);
  }

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.vehicles();
    return this.vehicles().filter((v) =>
      [v.vehicleNumber, v.customerName, v.make, v.model, String(v.year), v.status].some((x) =>
        (x ?? '').toLowerCase().includes(q)
      )
    );
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({ vehicles: this.api.getAll(), customers: this.customerApi.getAll() }).subscribe({
      next: ({ vehicles, customers }) => {
        this.vehicles.set(vehicles);
        this.customers.set(customers);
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
    const payload: Vehicle = { ...this.form, year: Number(this.form.year) };
    const existing = this.matchingOwner();
    const owner$ = existing
      ? of(existing)
      : this.customerApi
          .create({ customerName: this.ownerName.trim(), phone: this.ownerPhone, email: '', address: '', status: 'ACTIVE' })
          // remembered straight away, so a retry after a failed vehicle save reuses this customer
          .pipe(tap((c) => this.customers.update((list) => [...list, c])));
    const call = owner$.pipe(
      switchMap((c) => {
        const body = { ...payload, customerId: c.id ?? null };
        return id === null ? this.api.create(body) : this.api.update(id, body);
      })
    );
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

  edit(v: Vehicle): void {
    this.editingId.set(v.id ?? null);
    this.form = { ...v };
    const owner = this.customers().find((c) => c.id === v.customerId);
    this.ownerName = owner?.customerName ?? v.customerName;
    this.ownerPhone = owner?.phone ?? '';
    this.makeChoice = CAR_MODELS[v.make] ? v.make : this.other;
    this.modelChoice = this.models().includes(v.model) ? v.model : this.other;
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
    this.ownerName = this.ownerPhone = this.makeChoice = this.modelChoice = '';
    this.error.set(null);
  }

  remove(v: Vehicle): void {
    if (v.id == null || !confirm(`Delete vehicle ${v.vehicleNumber}?`)) return;
    this.api.delete(v.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(apiError(e))
    });
  }
}
