import { onlineManager, QueryClient } from '@tanstack/react-query';

import { queryClientDefaultOptions } from '../query-client-config';

afterEach(() => onlineManager.setOnline(true));

it('runs a mutation while offline instead of pausing it', async () => {
  onlineManager.setOnline(false);
  const queryClient = new QueryClient({
    defaultOptions: queryClientDefaultOptions,
  });
  const mutationFn = jest.fn().mockRejectedValue(new Error('Failed to fetch'));

  await expect(
    queryClient
      .getMutationCache()
      .build(queryClient, { mutationFn })
      .execute(undefined),
  ).rejects.toThrow('Failed to fetch');
  expect(mutationFn).toHaveBeenCalled();
});
