import { Component, computed, input, output } from '@angular/core';
import { IonSelect, IonSelectOption } from '@ionic/angular';
import type { AlbumItemSort } from '../api/models';

/** The orders a list of files can be shown in; `album` (the owner's own order) only where offered. */
export const SORT_LABELS: Record<AlbumItemSort, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  name: 'Name A–Z',
  'name-desc': 'Name Z–A',
  album: 'Album order',
};

/** A "Sort" picker for file lists and albums. Newest first is the default everywhere. */
@Component({
  selector: 'app-sort-select',
  imports: [IonSelect, IonSelectOption],
  template: `
    <ion-select class="sort" label="Sort" labelPlacement="start" interface="popover" [value]="value()"
      (ionChange)="changed.emit($event.detail.value)" aria-label="Sort files">
      @for (o of options(); track o) {
        <ion-select-option [value]="o">{{ labels[o] }}</ion-select-option>
      }
    </ion-select>
  `,
  styles: [`.sort { max-width: 14rem; }`],
})
export class SortSelect {
  readonly value = input.required<AlbumItemSort>();
  /** Offer "Album order" (albums only). */
  readonly albumOrder = input(false);
  readonly changed = output<AlbumItemSort>();
  protected readonly labels = SORT_LABELS;
  protected readonly options = computed<AlbumItemSort[]>(() =>
    ['newest', 'oldest', 'name', 'name-desc', ...(this.albumOrder() ? ['album' as const] : [])]);
}
