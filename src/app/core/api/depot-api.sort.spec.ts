import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { APP_CONFIG } from '../config/app-config';
import { DepotApi } from './depot-api.service';

const ok = (data: unknown): object => ({ data, errors: [], message: 'OK' });

describe('DepotApi sort parameter', () => {
  let api: DepotApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: APP_CONFIG, useValue: { apiBase: '/depot', auth: { authority: 'x', clientId: 'y' } } },
      ],
    });
    api = TestBed.inject(DepotApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('sends the chosen sort for files, album items and shared album items', async () => {
    const f = firstValueFrom(api.files({ size: 50, sort: 'oldest' }));
    const fr = http.expectOne((r) => r.url === '/depot/v1/files');
    expect(fr.request.params.get('sort')).toBe('oldest');
    fr.flush(ok({ items: [], nextCursor: null }));
    await f;

    const a = firstValueFrom(api.albumItems('al1', 'c1', 100, 'name'));
    const ar = http.expectOne((r) => r.url === '/depot/v1/albums/al1/items');
    expect(ar.request.params.get('sort')).toBe('name');
    expect(ar.request.params.get('cursor')).toBe('c1');
    ar.flush(ok({ items: [], nextCursor: null }));
    await a;

    const s = firstValueFrom(api.sharedItems('tok', undefined, 60, 'album'));
    const sr = http.expectOne((r) => r.url === '/depot/v1/share/tok/items');
    expect(sr.request.params.get('sort')).toBe('album');
    sr.flush(ok({ items: [], nextCursor: null }));
    await s;
  });

  it('leaves sort out when none is chosen, so the API default (newest) applies', async () => {
    const f = firstValueFrom(api.files({ size: 5 }));
    const fr = http.expectOne((r) => r.url === '/depot/v1/files');
    expect(fr.request.params.has('sort')).toBe(false);
    fr.flush(ok({ items: [], nextCursor: null }));
    await f;
  });
});
