import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Customer } from '../../core/models/customer.model';
import { CustomerService } from '../../core/services/customer.service';
import { apiError } from '../../core/api';
import { DigitsOnly } from '../../core/directives/digits-only.directive';
import { LabelPipe } from '../../core/label.pipe';

const blank = (): Customer => ({ customerName: '', phone: '', email: '', address: '', status: 'ACTIVE' });

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [FormsModule, DigitsOnly, LabelPipe],
  templateUrl: './customers.html',
  styleUrl: './customers.css'
})
export class Customers implements OnInit {
  private api = inject(CustomerService);

  customers = signal<Customer[]>([]);
  search = signal('');
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  editingId = signal<number | null>(null);
  formOpen = signal(false);
  form: Customer = blank();

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.customers();
    return this.customers().filter((c) =>
      [c.customerName, c.phone, c.email, c.address, c.status].some((v) => (v ?? '').toLowerCase().includes(q))
    );
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getAll().subscribe({
      next: (list) => {
        this.customers.set(list);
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
    const payload: Customer = { ...this.form, customerName: this.form.customerName.trim() };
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

  edit(c: Customer): void {
    this.editingId.set(c.id ?? null);
    this.form = { ...c, email: c.email ?? '', address: c.address ?? '' };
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

  remove(c: Customer): void {
    if (c.id == null || !confirm(`Delete customer "${c.customerName}"?`)) return;
    this.api.delete(c.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(apiError(e))
    });
  }
}
