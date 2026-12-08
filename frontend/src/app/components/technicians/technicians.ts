import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Technician } from '../../core/models/technician.model';
import { TechnicianService } from '../../core/services/technician.service';
import { apiError } from '../../core/api';
import { DigitsOnly } from '../../core/directives/digits-only.directive';
import { LabelPipe } from '../../core/label.pipe';

const blank = (): Technician => ({ name: '', specialization: '', phone: '', availability: 'AVAILABLE', status: 'ACTIVE' });

@Component({
  selector: 'app-technicians',
  standalone: true,
  imports: [FormsModule, DigitsOnly, LabelPipe],
  templateUrl: './technicians.html',
  styleUrl: './technicians.css'
})
export class Technicians implements OnInit {
  private api = inject(TechnicianService);

  technicians = signal<Technician[]>([]);
  search = signal('');
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  editingId = signal<number | null>(null);
  formOpen = signal(false);
  form: Technician = blank();

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.technicians();
    return this.technicians().filter((t) =>
      [t.name, t.specialization, t.phone, t.availability, t.status].some((x) => (x ?? '').toLowerCase().includes(q))
    );
  });

  availabilityClass(a: string): string {
    return a === 'AVAILABLE' ? 'bg-success' : a === 'BUSY' ? 'bg-warning text-dark' : 'bg-secondary';
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getAll().subscribe({
      next: (list) => {
        this.technicians.set(list);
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
    const payload: Technician = { ...this.form, name: this.form.name.trim() };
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

  edit(t: Technician): void {
    this.editingId.set(t.id ?? null);
    this.form = { ...t, specialization: t.specialization ?? '', phone: t.phone ?? '' };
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

  remove(t: Technician): void {
    if (t.id == null || !confirm(`Delete technician "${t.name}"?`)) return;
    this.api.delete(t.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(apiError(e))
    });
  }
}
