import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import App from '../../../App';
import { api } from '../../../lib/api';
import { AuthContext } from '../context/AuthContext';

export function renderFlow(path: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const updateSession = vi.fn<() => void>();
  const post = vi.spyOn(api, 'post');
  const session = {
    user: null,
    isLoading: false,
    error: null,
    logout: vi.fn<() => Promise<void>>(),
    updateSession,
  };
  const rendered = render(
    createElement(
      QueryClientProvider,
      { client },
      createElement(
        AuthContext,
        { value: session },
        createElement(
          MemoryRouter,
          { initialEntries: [path] },
          createElement(App),
        ),
      ),
    ),
  );
  return { ...rendered, keyboard: userEvent.setup(), post, updateSession };
}
