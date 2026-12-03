import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { DepotApi } from '../../core/api/depot-api.service';
import type { AlbumItemSort } from '../../core/api/models';
import { SessionService } from '../../core/tenant/session.service';
import { AlbumDialogs } from '../../core/ui/album-dialogs.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { DuplicateGuard } from '../../core/upload/duplicate-guard.service';
import { UploadService } from '../../core/upload/upload.service';
import { AlbumPage } from './album.page';

function setup() {
  const albumItems = vi.fn((_id: string, _cursor?: string, _limit?: number, sort?: AlbumItemSort) =>
    of({ items: [{ objectId: sort ?? 'none' }], nextCursor: null }));
  const reorderAlbum = vi.fn(() => of(undefined));
  TestBed.configureTestingModule({
    providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'al1' }) } } },
      { provide: Router, useValue: {} },
      { provide: DepotApi, useValue: { albumItems, reorderAlbum } },
      { provide: AlbumDialogs, useValue: {} },
      { provide: ConfirmService, useValue: {} },
      { provide: UploadService, useValue: {} },
      { provide: DuplicateGuard, useValue: {} },
      { provide: SessionService, useValue: {} },
    ],
  });
  const page = TestBed.runInInjectionContext(() => new AlbumPage()) as unknown as {
    setSort(s: AlbumItemSort): void; loadItems(reset: boolean): void; moveToFront(): void;
    sort(): AlbumItemSort; items(): { objectId: string }[]; selected: { set(v: ReadonlySet<string>): void };
  };
  return { page, albumItems, reorderAlbum };
}

describe('AlbumPage sorting', () => {
  it('starts newest first and reloads from the first page when the sort changes', () => {
    const { page, albumItems } = setup();
    page.loadItems(true);
    expect(albumItems.mock.calls[0][3]).toBe('newest');
    page.setSort('oldest');
    expect(albumItems.mock.calls.at(-1)?.[1]).toBeUndefined();
    expect(page.items().map((i) => i.objectId)).toEqual(['oldest']);
  });

  it('shows the album order after Move to start, where the move is visible', () => {
    const { page, albumItems, reorderAlbum } = setup();
    page.loadItems(true);
    page.items();
    page.selected.set(new Set(['newest']));
    page.moveToFront();
    expect(reorderAlbum).toHaveBeenCalledWith('al1', ['newest']);
    expect(page.sort()).toBe('album');
    expect(albumItems.mock.calls.at(-1)?.[3]).toBe('album');
  });
});
