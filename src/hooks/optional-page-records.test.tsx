import { type ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const records = vi.hoisted(() => ({
  settings: null as unknown,
  usage: null as unknown,
  failure: null as unknown,
  maybeSingle: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: null } }) },
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: () => query,
        maybeSingle: async () => {
          records.maybeSingle(table);
          return {
            data: table === 'mfa_settings' ? records.settings : records.usage,
            error: records.failure,
          };
        },
      };
      return query;
    },
  },
}));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { useMFASettings } from './useMFASettings';
import { useEHDSAssistant } from './useEHDSAssistant';

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('optional records on public pages', () => {
  beforeEach(() => {
    records.settings = null;
    records.usage = null;
    records.failure = null;
    records.maybeSingle.mockClear();
  });

  it('treats absent MFA presentation settings as an empty successful read', async () => {
    const { result } = renderHook(useMFASettings, { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.settings).toBeNull();
    expect(result.current.error).toBeNull();
    expect(records.maybeSingle).toHaveBeenCalledTimes(1);
  });

  it('still reports genuine settings read failures', async () => {
    records.failure = new Error('Settings unavailable');
    const { result } = renderHook(useMFASettings, { wrapper });
    await waitFor(() => expect(result.current.error).toBe(records.failure));
  });

  it('keeps the existing usage display fallback when today has no record', async () => {
    const { result } = renderHook(useEHDSAssistant, { wrapper });
    await waitFor(() => expect(result.current.usageInfo).toEqual({ remaining: 30, limit: 30 }));
    expect(records.maybeSingle).toHaveBeenCalledWith('ai_daily_usage');
  });

  it('displays the saved usage when a record exists', async () => {
    records.usage = { request_count: 7, daily_limit: 30 };
    const { result } = renderHook(useEHDSAssistant, { wrapper });
    await waitFor(() => expect(result.current.usageInfo).toEqual({ remaining: 23, limit: 30 }));
  });
});