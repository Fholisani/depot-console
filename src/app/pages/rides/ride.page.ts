import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton, IonSpinner, IonText } from '@ionic/angular';
import { ApiError } from '../../core/api/api-error';
import { DepotApi } from '../../core/api/depot-api.service';
import type { RideDetail, RideSamples } from '../../core/api/models';
import { ConfirmService } from '../../core/ui/confirm.service';
import { describeError } from '../../core/ui/format';
import { SessionService } from '../../core/tenant/session.service';
import { chartPath, duration, km, kmh, range, routePath } from './ride-format';

interface Chart {
  label: string;
  unit: string;
  path: string;
  min: string;
  max: string;
  colour: string;
}

/**
 * One ride: summary, route outline, speed, heart rate and elevation charts, and laps. The route is drawn
 * from the ride's own points (no map tiles are loaded), so the position never leaves Depot. Clips placed on
 * the ride from their telemetry overlay are listed with the moment they were filmed.
 */
@Component({
  selector: 'app-ride',
  imports: [DatePipe, RouterLink, IonButton, IonSpinner, IonText],
  template: `
    <p><a routerLink="/app/rides">&larr; Rides</a></p>
    @if (problem()) { <ion-text color="danger"><p role="alert">{{ problem() }}</p></ion-text> }
    @if (detail(); as d) {
      <h1>{{ d.ride.startedAt | date: 'EEEE d MMMM y, HH:mm' }}</h1>
      <div class="summary">
        <div><span>Distance</span><strong>{{ km(d.ride.distanceM) }}</strong></div>
        <div><span>Moving</span><strong>{{ duration(d.ride.movingS) }}</strong></div>
        <div><span>Elapsed</span><strong>{{ duration(d.ride.elapsedS) }}</strong></div>
        <div><span>Average</span><strong>{{ kmh(d.ride.avgSpeed) }}</strong></div>
        <div><span>Top speed</span><strong>{{ kmh(d.ride.maxSpeed) }}</strong></div>
        <div><span>Climbing</span><strong>↑ {{ d.ride.ascentM ?? '–' }} m ↓ {{ d.ride.descentM ?? '–' }} m</strong></div>
        <div><span>Heart rate</span><strong>{{ d.ride.avgHr ?? '–' }} avg · {{ d.ride.maxHr ?? '–' }} max</strong></div>
      </div>
      <p class="muted small">{{ d.ride.device ?? 'Unknown device' }} · {{ d.ride.filename }}
        @if (d.ride.gradeDerived) { · gradient computed from altitude }</p>

      @if (route()) {
        <svg class="route" viewBox="0 0 300 300" role="img" aria-label="Route outline">
          <polyline [attr.points]="route()" fill="none" stroke="var(--ion-color-primary)" stroke-width="2"
            stroke-linejoin="round" />
        </svg>
      }
      @for (c of charts(); track c.label) {
        <div class="chart">
          <div class="chart-head"><strong>{{ c.label }}</strong>
            <span class="muted small">{{ c.min }} – {{ c.max }} {{ c.unit }}</span></div>
          <svg viewBox="0 0 600 80" preserveAspectRatio="none" role="img" [attr.aria-label]="c.label + ' chart'">
            <polyline [attr.points]="c.path" fill="none" [attr.stroke]="c.colour" stroke-width="1.5"
              vector-effect="non-scaling-stroke" />
          </svg>
        </div>
      }

      @if (d.laps.length > 0) {
        <h2>Laps</h2>
        <table class="laps">
          <thead><tr><th>#</th><th>Distance</th><th>Time</th><th>Average</th><th>Top</th><th>HR</th></tr></thead>
          <tbody>
            @for (l of d.laps; track l.n) {
              <tr><td>{{ l.n }}</td><td>{{ km(l.distanceM) }}</td><td>{{ duration(l.elapsedS) }}</td>
                <td>{{ kmh(l.avgSpeed) }}</td><td>{{ kmh(l.maxSpeed) }}</td><td>{{ l.avgHr ?? '–' }}</td></tr>
            }
          </tbody>
        </table>
      }
      @if (d.clips.length > 0) {
        <h2>Clips filmed on this ride</h2>
        <ul class="clips">
          @for (c of d.clips; track c.objectId) {
            <li>
              <a [routerLink]="['/app/files', c.objectId]">{{ c.filename }}</a>
              <span class="muted small"> · {{ c.startOnRide | date: 'HH:mm:ss' }}
                @if (c.durationMs) { · {{ duration(c.durationMs / 1000) }} }
                · {{ c.method === 'manual' ? 'placed by you' : 'matched from its overlay' }}</span>
            </li>
          }
        </ul>
      }
      @if (session.canWrite()) {
        <div class="actions">
          <ion-button fill="outline" [routerLink]="['/app/files', d.ride.objectId]">The FIT file</ion-button>
          <ion-button fill="outline" color="danger" (click)="remove(d)" [disabled]="busy()">Remove ride</ion-button>
        </div>
      }
    } @else if (!problem()) {
      <ion-spinner name="crescent" aria-label="Loading ride" />
    }
  `,
  styles: [`
    .muted { color: var(--ion-color-medium); }
    .small { font-size: 0.8rem; }
    .summary { display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); gap: 0.6rem; margin: 0.6rem 0; }
    .summary div { display: flex; flex-direction: column; background: var(--ion-color-light); border-radius: 10px; padding: 0.5rem 0.7rem; }
    .summary span { font-size: 0.75rem; color: var(--ion-color-medium); }
    .route { width: 100%; max-width: 22rem; aspect-ratio: 1; display: block; margin: 0.6rem 0;
      background: var(--ion-color-light); border-radius: 12px; }
    .chart { margin: 0.6rem 0; }
    .chart svg { width: 100%; height: 5rem; background: var(--ion-color-light); border-radius: 8px; }
    .chart-head { display: flex; justify-content: space-between; align-items: baseline; }
    .laps { border-collapse: collapse; width: 100%; max-width: 40rem; font-size: 0.9rem; }
    .laps th, .laps td { text-align: left; padding: 0.25rem 0.4rem; border-bottom: 1px solid var(--ion-color-light-shade); }
    .clips { padding-left: 1.1rem; }
    .clips li { margin: 0.25rem 0; }
    .actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 1rem 0; }
  `],
})
export class RidePage implements OnInit {
  private readonly api = inject(DepotApi);
  private readonly routeInfo = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  protected readonly session = inject(SessionService);
  protected readonly detail = signal<RideDetail | null>(null);
  protected readonly route = signal<string>('');
  protected readonly charts = signal<Chart[]>([]);
  protected readonly problem = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly km = km;
  protected readonly kmh = kmh;
  protected readonly duration = duration;

  ngOnInit(): void {
    const id = this.routeInfo.snapshot.paramMap.get('id') ?? '';
    this.api.ride(id).subscribe({
      next: (d) => {
        this.detail.set(d);
        this.route.set(routePath(d.route, 300, 300));
      },
      error: (e: ApiError) => this.problem.set(describeError(e)),
    });
    this.api.rideSamples(id, 10).subscribe({ next: (s) => this.charts.set(this.toCharts(s)), error: () => undefined });
  }

  protected async remove(d: RideDetail): Promise<void> {
    const ok = await this.confirm.ask({
      header: 'Remove this ride?',
      message: 'Its samples and laps are removed. The FIT file stays in your files.',
      confirmText: 'Remove',
      destructive: true,
    });
    if (!ok) {
      return;
    }
    this.busy.set(true);
    this.api.deleteRide(d.ride.id).subscribe({
      next: () => void this.router.navigate(['/app/rides']),
      error: (e: ApiError) => {
        this.busy.set(false);
        this.problem.set(describeError(e));
      },
    });
  }

  private toCharts(s: RideSamples): Chart[] {
    const kmhValues = s.speed.map((v) => (v == null ? null : v * 3.6));
    const series: [string, string, (number | null)[], string][] = [
      ['Speed', 'km/h', kmhValues, 'var(--ion-color-primary)'],
      ['Heart rate', 'bpm', s.heartRate, 'var(--ion-color-danger)'],
      ['Elevation', 'm', s.altitudeM, 'var(--ion-color-success)'],
    ];
    return series
      .map(([label, unit, values, colour]) => {
        const r = range(values);
        return { label, unit, colour, path: chartPath(values, 600, 80), min: r ? r[0].toFixed(0) : '–', max: r ? r[1].toFixed(0) : '–' };
      })
      .filter((c) => c.path !== '');
  }
}
