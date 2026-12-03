import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SortSelect } from './sort-select';

function render(albumOrder: boolean): string[] {
  const fixture = TestBed.createComponent(SortSelect);
  fixture.componentRef.setInput('value', 'newest');
  fixture.componentRef.setInput('albumOrder', albumOrder);
  fixture.detectChanges();
  return [...(fixture.nativeElement as HTMLElement).querySelectorAll('ion-select-option')]
    .map((o) => o.textContent?.trim() ?? '');
}

describe('SortSelect', () => {
  it('offers newest, oldest and name orders, and album order only for albums', () => {
    expect(render(false)).toEqual(['Newest first', 'Oldest first', 'Name A–Z', 'Name Z–A']);
    TestBed.resetTestingModule();
    expect(render(true)).toEqual(['Newest first', 'Oldest first', 'Name A–Z', 'Name Z–A', 'Album order']);
  });
});
