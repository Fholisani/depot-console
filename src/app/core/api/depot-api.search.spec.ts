import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APP_CONFIG } from '../config/app-config';
import { ApiError } from './api-error';
import { DepotApi } from './depot-api.service';

const unavailable = { data: null, message: 'SEARCH_UNAVAILABLE',
  errors: [{ code: 3601, message: 'Search is temporarily unavailable', reason: 'SEARCH_UNAVAILABLE' }] };
const results = { data: { items: [{ objectId: 'o1' }], nextCursor: null }, errors: [], message: 'OK' };

describe('DepotApi.search retry', () => {
  let api: DepotApi;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APP_CONFIG, useValue: { apiBase: '/depot', auth: { authority: 'x', clientId: 'y' } } },
      ],
    });
    api = TestBed.inject(DepotApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  const answer = (body: object, status = 200): void => {
    const req = http.expectOne((r) => r.url.endsWith('/v1/search'));
    req.flush(body, { status, statusText: status === 200 ? 'OK' : 'Service Unavailable' });
  };

  it('sends the place, device and date filters', () => {
    api.search({ q: 'Montecasino', place: 'Joburg', device: 'iphone', takenFrom: '2024-01-01', takenTo: '2024-12-31',
      sort: 'taken' }).subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/v1/search'));
    expect(req.request.params.get('place')).toBe('Joburg');
    expect(req.request.params.get('device')).toBe('iphone');
    expect(req.request.params.get('takenFrom')).toBe('2024-01-01');
    expect(req.request.params.get('takenTo')).toBe('2024-12-31');
    expect(req.request.params.get('sort')).toBe('taken');
    req.flush(results);
  });

  it('reads, sets and clears the date taken of a file', () => {
    api.facts('o1').subscribe();
    http.expectOne((r) => r.method === 'GET' && r.url.endsWith('/v1/objects/o1/facts')).flush({ data: { status: 'DONE' }, errors: [], message: 'OK' });
    api.setTakenAt('o1', '2022-02-14T12:00:00+02:00').subscribe();
    const put = http.expectOne((r) => r.method === 'PUT' && r.url.endsWith('/v1/objects/o1/facts'));
    expect(put.request.body).toEqual({ takenAt: '2022-02-14T12:00:00+02:00' });
    put.flush({ data: { status: 'DONE' }, errors: [], message: 'OK' });
    api.clearTakenAt('o1').subscribe();
    http.expectOne((r) => r.method === 'DELETE' && r.url.endsWith('/v1/objects/o1/facts/taken')).flush(null, { status: 204, statusText: 'No Content' });
  });

  it('retries quietly while search is unavailable, then returns the results', async () => {
    let got: unknown;
    let failed: unknown;
    api.search({ size: 25 }).subscribe({ next: (r) => (got = r), error: (e) => (failed = e) });

    answer(unavailable, 503);
    await vi.advanceTimersByTimeAsync(2000);
    answer(unavailable, 503);
    await vi.advanceTimersByTimeAsync(5000);
    answer(results);

    expect(failed).toBeUndefined();
    expect(got).toMatchObject({ items: [{ objectId: 'o1' }] });
  });

  it('shows the error once the retries are used up', async () => {
    let failed: unknown;
    api.search({ size: 25 }).subscribe({ error: (e) => (failed = e) });
    answer(unavailable, 503);
    for (const wait of [2000, 5000, 10000]) {
      await vi.advanceTimersByTimeAsync(wait);
      answer(unavailable, 503);
    }
    expect(failed).toBeInstanceOf(ApiError);
    expect((failed as ApiError).reason).toBe('SEARCH_UNAVAILABLE');
  });

  it('does not retry other errors', async () => {
    let failed: unknown;
    api.search({ size: 25 }).subscribe({ error: (e) => (failed = e) });
    answer({ data: null, message: 'x', errors: [{ code: 3001, message: 'Bad', reason: 'VALIDATION_ERROR' }] }, 400);
    await vi.advanceTimersByTimeAsync(20000);
    expect((failed as ApiError).reason).toBe('VALIDATION_ERROR');
  });
});
