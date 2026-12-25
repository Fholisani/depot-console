import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonSpinner, IonText } from '@ionic/angular';
import { ApiError } from '../../core/api/api-error';
import { DepotApi } from '../../core/api/depot-api.service';
import type { Ride, RideStats } from '../../core/api/models';
import { describeError } from '../../core/ui/format';
import { duration, km, kmh } from './ride-format';

/** The rides read from uploaded FIT files, newest first (media-search spec, Requirement 4.4). */
@Component({
  selector: 'app-rides',
  imports: [DatePipe, RouterLink, IonSpinner, IonText],
  template: `
    <h1>Rides</h1>
    <p class="muted">
      Upload the .fit file from your bike computer on the Files page. Depot reads the ride from it: route,
      speed, heart rate, elevation and laps. Only you can see your rides.
    </p>
    @if (stats(); as s) {
      @if (s.rides > 0) {
        <p class="stats">{{ s.rides }} {{ s.rides === 1 ? 'ride' : 'rides' }} · top speed {{ kmh(s.maxSpeed) }} ·
          fast for you: above {{ kmh(s.speedP80) }} · highest heart rate {{ s.maxHr ?? '–' }} bpm</p>
      }
    }
    @if (problem()) { <ion-text color="danger"><p role="alert">{{ problem() }}</p></ion-text> }
    @if (loading()) {
      <ion-spinner name="crescent" aria-label="Loading rides" />
    } @else {
      @for (r of rides(); track r.id) {
        <a class="ride" [routerLink]="r.status === 'DONE' ? ['/app/rides', r.id] : null">
          <div>
            <strong>{{ r.startedAt ? (r.startedAt | date: 'EEE d MMM y, HH:mm') : r.filename }}</strong>
            @if (r.status === 'FAILED') {
              <span class="failed"> · could not be read: {{ r.error }}</span>
            } @else {
              <span class="muted"> · {{ km(r.distanceM) }} · {{ duration(r.movingS) }} moving · {{ kmh(r.avgSpeed) }}
                · ↑ {{ r.ascentM ?? '–' }} m</span>
            }
          </div>
          <span class="muted small">{{ r.filename }}</span>
        </a>
      } @empty {
        <p>No rides yet. Upload a .fit file on the Files page.</p>
      }
    }
  `,
  styles: [`
    .muted { color: var(--ion-color-medium); }
    .small { font-size: 0.8rem; }
    .stats { margin: 0.3rem 0 0.8rem; }
    .failed { color: var(--ion-color-danger); }
    .ride { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.3rem; padding: 0.6rem 0;
      border-bottom: 1px solid var(--ion-color-light-shade); text-decoration: none; color: inherit; }
  `],
})
export class RidesPage implements OnInit {
  private readonly api = inject(DepotApi);
  protected readonly rides = signal<Ride[]>([]);
  protected readonly stats = signal<RideStats | null>(null);
  protected readonly loading = signal(true);
  protected readonly problem = signal<string | null>(null);
  protected readonly km = km;
  protected readonly kmh = kmh;
  protected readonly duration = duration;

  ngOnInit(): void {
    this.api.rides().subscribe({
      next: (r) => {
        this.rides.set(r);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.problem.set(describeError(e));
        this.loading.set(false);
      },
    });
    this.api.rideStats().subscribe({ next: (s) => this.stats.set(s), error: () => undefined });
  }
}
