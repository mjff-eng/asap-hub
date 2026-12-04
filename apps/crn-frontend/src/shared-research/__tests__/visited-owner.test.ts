import { renderHook } from '@testing-library/react';

import {
  getLastVisitedOwnerId,
  useRememberVisitedOwner,
} from '../visited-owner';

afterEach(() => {
  sessionStorage.clear();
  jest.restoreAllMocks();
});

it('has no owner before a project or working group page is visited', () => {
  expect(getLastVisitedOwnerId()).toBeUndefined();
});

it('returns the last owner remembered in this tab', () => {
  const { rerender } = renderHook(
    ({ ownerId }) => useRememberVisitedOwner(ownerId),
    { initialProps: { ownerId: 'project-id' } },
  );
  expect(getLastVisitedOwnerId()).toBe('project-id');

  rerender({ ownerId: 'working-group-id' });
  expect(getLastVisitedOwnerId()).toBe('working-group-id');
});

it('does not break the page when storage is unavailable', () => {
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('SecurityError');
  });
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('SecurityError');
  });

  expect(() =>
    renderHook(() => useRememberVisitedOwner('project-id')),
  ).not.toThrow();
  expect(getLastVisitedOwnerId()).toBeUndefined();
});
