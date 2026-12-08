import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Dashboard as DashboardData } from '../../core/models/dashboard.model';
import { DashboardService } from '../../core/services/dashboard.service';
import { apiError } from '../../core/api';
import { LabelPipe } from '../../core/label.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, LabelPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private api = inject(DashboardService);

  data = signal<DashboardData | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  /** Job cards that are not completed yet. */
  onTheFloor = computed(() => {
    const d = this.data();
    return d ? d.openJobCards + d.inProgressJobCards : 0;
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get().subscribe({
      next: (d) => {
        this.data.set(d);
        this.error.set(null);
        this.loading.set(false);
      },
      error: (e) => {
        this.data.set(null);
        this.error.set(apiError(e));
        this.loading.set(false);
      }
    });
  }

  statusClass(s: string): string {
    return s === 'COMPLETED' ? 'bg-success' : s === 'IN_PROGRESS' ? 'bg-primary' : 'bg-warning text-dark';
  }
}
