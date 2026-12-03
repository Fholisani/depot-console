import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Observable, Subject, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { DepotApi } from '../../core/api/depot-api.service';
import type { AlbumItemSort, SharedItem, SharedItemPage } from '../../core/api/models';
import { SharePage } from './share.page';

const item = (id: string): SharedItem => ({ objectId: id, filename: `${id}.jpg`, contentType: 'image/jpeg',
  kind: 'image', size: 10, thumbnail: false, durationMs: null, recordedAt: null });

function setup(sharedItems: (token: string, cursor?: string, limit?: number, sort?: AlbumItemSort) => Observable<SharedItemPage>) {
  const spy = vi.fn(sharedItems);
  TestBed.configureTestingModule({
    imports: [SharePage],
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ token: 'tok' }) } } },
      { provide: DepotApi, useValue: {
        sharedLink: () => of({ target: 'album', name: 'Braai', itemCount: 3, visitorUploads: false }),
        sharedItems: spy,
        sharedItemUrl: () => 'about:blank',
        visitorUploads: () => ({}),
      } },
    ],
  });
  const page = TestBed.createComponent(SharePage).componentInstance as unknown as {
    ngOnInit(): void; setSort(s: AlbumItemSort): void; items(): { objectId: string }[];
  };
  return { page, spy };
}

describe('SharePage sorting', () => {
  it('loads newest first, and the whole list again in the chosen order', () => {
    const { page, spy } = setup((_t, _c, _l, sort) => of({
      items: sort === 'name' ? [item('a'), item('b')] : [item('b'), item('a')], nextCursor: null }));
    page.ngOnInit();
    expect(spy.mock.calls[0][3]).toBe('newest');
    expect(page.items().map((i) => i.objectId)).toEqual(['b', 'a']);
    page.setSort('name');
    expect(spy.mock.calls.at(-1)?.[3]).toBe('name');
    expect(spy.mock.calls.at(-1)?.[1]).toBeUndefined();     // from the first page, not the old cursor
    expect(page.items().map((i) => i.objectId)).toEqual(['a', 'b']);
  });

  it('drops a page of the old order that arrives after the sort changed', () => {
    const pages: Record<string, Subject<SharedItemPage>> = { newest: new Subject(), oldest: new Subject() };
    const { page } = setup((_t, _c, _l, sort) => pages[sort ?? 'newest']);
    page.ngOnInit();
    page.setSort('oldest');
    pages['newest'].next({ items: [item('new')], nextCursor: null });
    expect(page.items()).toEqual([]);
    pages['oldest'].next({ items: [item('old')], nextCursor: null });
    expect(page.items().map((i) => i.objectId)).toEqual(['old']);
  });
});
