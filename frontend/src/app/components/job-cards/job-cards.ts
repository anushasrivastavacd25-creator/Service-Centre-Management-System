import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { JobCard, JobStatus } from '../../core/models/job-card.model';
import { Customer } from '../../core/models/customer.model';
import { Vehicle } from '../../core/models/vehicle.model';
import { Technician } from '../../core/models/technician.model';
import { JobCardService } from '../../core/services/job-card.service';
import { CustomerService } from '../../core/services/customer.service';
import { VehicleService } from '../../core/services/vehicle.service';
import { TechnicianService } from '../../core/services/technician.service';
import { apiError } from '../../core/api';
import { LabelPipe } from '../../core/label.pipe';

const blank = (): JobCard => ({
  customerId: null,
  customerName: '',
  vehicleNumber: '',
  technicianId: null,
  technicianName: null,
  status: 'OPEN',
  estimatedCost: 0,
  issueDescription: ''
});

@Component({
  selector: 'app-job-cards',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe, FormsModule, LabelPipe],
  templateUrl: './job-cards.html',
  styleUrl: './job-cards.css'
})
export class JobCards implements OnInit {
  private api = inject(JobCardService);
  private customerApi = inject(CustomerService);
  private vehicleApi = inject(VehicleService);
  private technicianApi = inject(TechnicianService);

  readonly statuses: JobStatus[] = ['OPEN', 'IN_PROGRESS', 'COMPLETED'];

  jobCards = signal<JobCard[]>([]);
  customers = signal<Customer[]>([]);
  vehicles = signal<Vehicle[]>([]);
  technicians = signal<Technician[]>([]);
  search = signal('');
  statusFilter = signal('ALL');
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  editingId = signal<number | null>(null);
  formOpen = signal(false);
  form: JobCard = blank();

  /** Technicians that can take work (ACTIVE and not on leave); keeps the current assignee while editing. */
  assignable = computed(() =>
    this.technicians().filter((t) => t.status === 'ACTIVE' && (t.availability !== 'ON_LEAVE' || t.id === this.form.technicianId))
  );

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const st = this.statusFilter();
    return this.jobCards().filter(
      (c) =>
        (st === 'ALL' || c.status === st) &&
        (!q ||
          [c.jobCardNumber, c.vehicleNumber, c.customerName, c.technicianName, c.issueDescription].some((x) =>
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
    return s === 'COMPLETED' ? 'bg-success' : s === 'IN_PROGRESS' ? 'bg-primary' : 'bg-warning text-dark';
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      jobCards: this.api.getAll(),
      customers: this.customerApi.getAll(),
      vehicles: this.vehicleApi.getAll(),
      technicians: this.technicianApi.getAll()
    }).subscribe({
      next: (r) => {
        this.jobCards.set(r.jobCards);
        this.customers.set(r.customers);
        this.vehicles.set(r.vehicles);
        this.technicians.set(r.technicians);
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
    const payload: JobCard = {
      ...this.form,
      technicianId: this.form.technicianId ?? null,
      estimatedCost: Number(this.form.estimatedCost) || 0
    };
    const call = id === null ? this.api.create(payload) : this.api.update(id, payload);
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

  edit(c: JobCard): void {
    this.editingId.set(c.id ?? null);
    this.form = { ...c, issueDescription: c.issueDescription ?? '' };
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

  /** Inline status change from the table (PATCH /job-cards/{id}/status). */
  changeStatus(card: JobCard, status: string, select: HTMLSelectElement): void {
    if (card.id == null || status === card.status) return;
    this.api.updateStatus(card.id, status as JobStatus).subscribe({
      next: () => {
        this.error.set(null);
        this.load();
      },
      error: (e) => {
        select.value = card.status;   // put the dropdown back
        this.error.set(apiError(e));
      }
    });
  }

  remove(c: JobCard): void {
    if (c.id == null || !confirm(`Delete job card ${c.jobCardNumber}?`)) return;
    this.api.delete(c.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(apiError(e))
    });
  }
}
