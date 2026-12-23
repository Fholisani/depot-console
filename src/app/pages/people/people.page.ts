import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCheckbox, IonInput, IonSpinner, IonText,
} from '@ionic/angular';
import { ApiError } from '../../core/api/api-error';
import { DepotApi } from '../../core/api/depot-api.service';
import type { Album, Person } from '../../core/api/models';
import { SessionService } from '../../core/tenant/session.service';
import { describeError } from '../../core/ui/format';
import { birthText, examples } from './people';

interface Draft {
  id: string | null;
  name: string;
  /** 2022-02-14, or 2022-02 for the month only. */
  birth: string;
  albumIds: Set<string>;
}

/**
 * People (media-search spec, Requirement 10): a name, a birth date and the albums with their photos, so a
 * search for "when Vhuhulu was a little baby" or "Vhuhulu in Montecasino" finds them. No face recognition.
 */
@Component({
  selector: 'app-people',
  imports: [FormsModule, RouterLink, IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCheckbox,
    IonInput, IonSpinner, IonText],
  template: `
    <h1>People</h1>
    <p class="muted">
      Add the people in your photos, with their birth date and the albums that hold their photos. Then search
      in your own words, for example <em>{{ example() }}</em>. Depot does not recognise faces: it uses the
      albums you link and the date each photo was taken.
    </p>
    @if (problem()) { <ion-text color="danger"><p role="alert">{{ problem() }}</p></ion-text> }
    @if (message()) { <ion-text color="success"><p role="status">{{ message() }}</p></ion-text> }
    @if (loading()) {
      <ion-spinner name="crescent" aria-label="Loading people" />
    } @else {
      @for (p of people(); track p.id) {
        <div class="person">
          <div>
            <strong>{{ p.name }}</strong>
            <span class="muted"> · {{ birth(p) }} · {{ albumNames(p) }} · {{ p.fileCount }} {{ p.fileCount === 1 ? 'file' : 'files' }}</span>
          </div>
          <div class="row">
            <ion-button size="small" fill="outline" [routerLink]="['/app/files']" [queryParams]="{ q: p.name }">Show files</ion-button>
            @if (session.canWrite()) {
              <ion-button size="small" fill="clear" (click)="edit(p)">Change</ion-button>
              <ion-button size="small" fill="clear" color="danger" (click)="remove(p)" [disabled]="busy()">Remove</ion-button>
            }
          </div>
        </div>
      } @empty {
        <p>No people yet.</p>
      }
      @if (session.canWrite()) {
        <ion-card>
          <ion-card-header><ion-card-title>{{ draft().id ? 'Change ' + draft().name : 'Add a person' }}</ion-card-title></ion-card-header>
          <ion-card-content>
            <ion-input label="Name" labelPlacement="floating" maxlength="80" [(ngModel)]="draft().name" />
            <ion-input label="Birth date (2022-02-14, or 2022-02 for the month)" labelPlacement="floating"
              maxlength="10" [(ngModel)]="draft().birth" placeholder="2022-02-14" />
            <p class="muted small">Albums with their photos:</p>
            @for (a of albums(); track a.id) {
              <label class="album">
                <ion-checkbox [checked]="draft().albumIds.has(a.id)" (ionChange)="toggle(a.id, $event.detail.checked)" />
                {{ a.name }} <span class="muted">({{ a.itemCount }})</span>
              </label>
            } @empty {
              <p class="muted small">No albums yet. <a routerLink="/app/albums">Make one</a> with their photos first.</p>
            }
            <div class="row">
              <ion-button (click)="save()" [disabled]="busy() || !draft().name.trim()">{{ draft().id ? 'Save' : 'Add' }}</ion-button>
              @if (draft().id) { <ion-button fill="clear" (click)="reset()">Cancel</ion-button> }
            </div>
          </ion-card-content>
        </ion-card>
      }
    }
  `,
  styles: [`
    .muted { color: var(--ion-color-medium); }
    .small { font-size: 0.85rem; margin: 0.6rem 0 0.2rem; }
    .person { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.4rem;
      padding: 0.5rem 0; border-bottom: 1px solid var(--ion-color-light-shade); }
    .row { display: flex; gap: 0.3rem; flex-wrap: wrap; align-items: center; margin-top: 0.4rem; }
    .album { display: flex; align-items: center; gap: 0.5rem; padding: 0.2rem 0; }
    ion-card { margin: 1rem 0; max-width: 36rem; }
  `],
})
export class PeoplePage implements OnInit {
  private readonly api = inject(DepotApi);
  protected readonly session = inject(SessionService);
  protected readonly people = signal<Person[]>([]);
  protected readonly albums = signal<Album[]>([]);
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly problem = signal<string | null>(null);
  protected readonly message = signal<string | null>(null);
  protected readonly draft = signal<Draft>(this.empty());
  protected readonly birth = birthText;
  protected readonly example = (): string => examples(this.people())[0];

  ngOnInit(): void {
    this.load();
    this.api.albums().subscribe({ next: (a) => this.albums.set(a), error: () => undefined });
  }

  protected albumNames(p: Person): string {
    const names = p.albumIds.map((id) => this.albums().find((a) => a.id === id)?.name).filter((n): n is string => !!n);
    return names.length === 0 ? 'no albums' : names.join(', ');
  }

  protected toggle(albumId: string, on: boolean): void {
    const ids = new Set(this.draft().albumIds);
    if (on) {
      ids.add(albumId);
    } else {
      ids.delete(albumId);
    }
    this.draft.set({ ...this.draft(), albumIds: ids });
  }

  protected edit(p: Person): void {
    const birth = !p.birthDate ? '' : p.birthPrecision === 'month' ? p.birthDate.slice(0, 7) : p.birthDate;
    this.draft.set({ id: p.id, name: p.name, birth, albumIds: new Set(p.albumIds) });
  }

  protected reset(): void {
    this.draft.set(this.empty());
  }

  protected save(): void {
    const d = this.draft();
    const body = { name: d.name.trim(), birthDate: d.birth.trim(), albumIds: [...d.albumIds] };
    const call = d.id ? this.api.updatePerson(d.id, body) : this.api.createPerson(body);
    this.busy.set(true);
    this.problem.set(null);
    call.subscribe({
      next: (p) => {
        this.busy.set(false);
        this.message.set(d.id ? `${p.name} saved.` : `${p.name} added.`);
        this.reset();
        this.load();
      },
      error: (e: ApiError) => {
        this.busy.set(false);
        this.problem.set(describeError(e));
      },
    });
  }

  protected remove(p: Person): void {
    this.busy.set(true);
    this.api.deletePerson(p.id).subscribe({
      next: () => {
        this.busy.set(false);
        this.message.set(`${p.name} removed. Their albums and files stay.`);
        this.load();
      },
      error: (e: ApiError) => {
        this.busy.set(false);
        this.problem.set(describeError(e));
      },
    });
  }

  private load(): void {
    this.api.people().subscribe({
      next: (p) => {
        this.people.set(p);
        this.loading.set(false);
      },
      error: (e: ApiError) => {
        this.problem.set(describeError(e));
        this.loading.set(false);
      },
    });
  }

  private empty(): Draft {
    return { id: null, name: '', birth: '', albumIds: new Set() };
  }
}
