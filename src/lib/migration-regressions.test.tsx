import { describe, it, expect, vi } from 'vitest';
import { render, renderHook, waitFor } from '@testing-library/react';
import { fromRoman } from './romanNumerals';
const routerState = vi.hoisted(() => ({ pathname: '/beta', searchStr: '?q=health', hash: 'faq-1' }));
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...await importOriginal<typeof import('@tanstack/react-router')>(),
  useLocation: () => ({ ...routerState, state: {} }),
}));
import { useLocation } from './router-compat';
import { ReportIssueButton } from '@/components/ReportIssueButton';
describe('migration navigation compatibility', () => {
  it('preserves one query delimiter and a fragment delimiter', () => {
    const { result } = renderHook(useLocation);
    expect(result.current.search).toBe('?q=health');
    expect(result.current.hash).toBe('#faq-1');
  });
  it('updates issue reports when the article changes without remounting', async () => {
    window.history.replaceState({}, '', '/article/1');
    Object.assign(routerState, { pathname: '/article/1', searchStr: '', hash: '' });
    const view = render(<ReportIssueButton />);
    await waitFor(() => expect(decodeURIComponent(view.getByRole('link', { name: 'Report Issue' }).getAttribute('href') ?? '')).toContain('/article/1'));
    window.history.replaceState({}, '', '/article/2');
    routerState.pathname = '/article/2';
    view.rerender(<ReportIssueButton />);
    await waitFor(() => expect(decodeURIComponent(view.getByRole('link', { name: 'Report Issue' }).getAttribute('href') ?? '')).toContain('/article/2'));
  });
  it.each([['I', 1], ['IV', 4], ['IX', 9], ['XII', 12]])('converts %s without reading past its end', (roman, value) => {
    expect(fromRoman(roman)).toBe(value);
  });
});
