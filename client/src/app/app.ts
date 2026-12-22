import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  email = 'admin@bymap.test';
  password = 'Demo1234!';
  loggedIn = false;
  isAdmin = false;

  reports: any[] = [];
  selectedReport: any = null;
  auditLogs: any[] = [];
  stats: any = null;

  totalReceived = 0;
  totalHandled = 0;
  totalPending = 0;

  reason = '';
  decision = 'dismiss';

  filterStatus = '';
  filterReason = '';
  filterCity = '';

  message = '';
  error = '';
  activePage = 'reports';
  loading = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {}

  login(): void {
    this.error = '';
    this.api.login(this.email, this.password).subscribe({
      next: (response) => {
        this.api.setToken(response.token);
        this.loggedIn = true;
        this.isAdmin = response.user?.role === 'admin';
        this.activePage = 'reports';
        this.message = '';
        this.auditLogs = [];
        this.loadReports();
        this.loadStats();
      },
      error: () => this.error = 'Email ou mot de passe incorrect.'
    });
  }

  loadStats(): void {
    this.api.getStats().subscribe({
      next: (response) => {
        this.stats = response.data;
        const cities = this.stats?.receivedByCity || [];

        this.totalReceived = cities.reduce(
          (sum: number, city: any) => sum + city.received, 0
        );
        this.totalHandled = cities.reduce(
          (sum: number, city: any) => sum + city.handled, 0
        );
        this.totalPending = this.totalReceived - this.totalHandled;
      },
      error: () => this.error = 'Impossible de charger les statistiques.'
    });
  }

  getHandledCount(day: any): number {
    const match = (this.stats?.handledByDay || []).find((item: any) =>
      item._id.year === day._id.year &&
      item._id.month === day._id.month &&
      item._id.day === day._id.day
    );

    return match?.count || 0;
  }

  loadReports(): void {
    this.loading = true;
    const filters: any = {};

    if (this.filterStatus) filters.status = this.filterStatus;
    if (this.filterReason) filters.reason = this.filterReason;
    if (this.filterCity) filters.city = this.filterCity;

    this.api.getReports(filters).subscribe({
      next: (response) => {
        this.reports = response.reports || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Impossible de charger les signalements.';
        this.loading = false;
      }
    });
  }

  viewReport(report: any): void {
    this.api.getReport(report._id).subscribe({
      next: (response) => {
        this.selectedReport = response.report;
        this.activePage = 'detail';
      },
      error: () => this.error = 'Impossible de charger le détail.'
    });
  }

  applyDecision(): void {
    if (!this.selectedReport || !this.reason.trim()) {
      this.error = 'Veuillez saisir une justification.';
      return;
    }

    this.api.makeDecision(
      this.selectedReport._id,
      this.decision,
      this.reason
    ).subscribe({
      next: (response) => {
        this.message = response.message;
        this.error = '';
        this.selectedReport = null;
        this.activePage = 'reports';
        this.reason = '';
        this.loadReports();
        this.loadStats();
      },
      error: (err) => {
        this.error = err.error?.message || 'Échec de la décision.';
      }
    });
  }

  showAudit(): void {
    if (!this.isAdmin) {
      this.error = 'Accès réservé aux administrateurs.';
      return;
    }

    this.api.getAuditLogs().subscribe({
      next: (response) => {
        this.auditLogs = response.logs || [];
        this.activePage = 'audit';
      },
      error: () => this.error = 'Impossible de charger le journal.'
    });
  }

  showReports(): void {
    this.activePage = 'reports';
    this.selectedReport = null;
    this.loadReports();
  }

  logout(): void {
    this.loggedIn = false;
    this.selectedReport = null;
    this.reports = [];
    this.auditLogs = [];
    this.stats = null;
    this.totalReceived = 0;
    this.totalHandled = 0;
    this.totalPending = 0;
    this.api.setToken('');
  }
}

