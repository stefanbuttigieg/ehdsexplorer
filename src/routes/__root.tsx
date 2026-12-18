import { getPublicSiteSettings } from "@/lib/site-settings.functions";
import { siteSettingsQueryOptions } from "@/hooks/useSiteSettings";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/components/ThemeProvider';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ComparisonProvider } from '@/contexts/ComparisonContext';
import { AchievementProvider } from '@/contexts/AchievementContext';
import { StakeholderProvider } from '@/contexts/StakeholderContext';
import { KidsModeProvider } from '@/contexts/KidsModeContext';
import KidsModeGuard from '@/components/KidsModeGuard';
import UmamiAnalytics from '@/components/UmamiAnalytics';
import { ComparisonBar } from '@/components/ComparisonBar';
import { AchievementUnlockedToast } from '@/components/achievements/AchievementUnlockedToast';
import { LevelUpModal } from '@/components/achievements/LevelUpModal';
import CookieConsentBanner from '@/components/CookieConsentBanner';
import PostHogProvider from '@/components/PostHogProvider';
import { BetaExperienceProvider } from '@/contexts/BetaExperienceContext';
import NotFound from '@/pages/NotFound';
import { reportLovableError } from '@/lib/lovable-error-reporting';
import { installStaleBundleRecovery } from '@/lib/staleBundleRecovery';
import { Link } from '@/lib/router-compat';
import appCss from '../styles.css?url';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ context }) => ({ siteSettings: await context.queryClient.ensureQueryData({ ...siteSettingsQueryOptions, queryFn: async () => (await getPublicSiteSettings()) ?? siteSettingsQueryOptions.queryFn() }) }),
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover' },
      { title: 'EHDS Regulation Explorer - European Health Data Space' },
      { name: 'google-site-verification', content: 'DTxUyyB-h5Z-OgXMTwnh-Pg3BFtWx4B-5fZYiB9j-OU' },
      { httpEquiv: 'Cache-Control', content: 'no-cache, no-store, must-revalidate' },
      { httpEquiv: 'Pragma', content: 'no-cache' },
      { httpEquiv: 'Expires', content: '0' },
      { name: 'description', content: 'Navigate, search, and understand the European Health Data Space (EHDS) Regulation (EU) 2025/327. Explore articles, recitals, definitions, and track implementing acts.' },
      { name: 'author', content: 'EHDS Explorer' },
      { name: 'keywords', content: 'EHDS, European Health Data Space, EU Regulation, health data, digital health, healthcare regulation' },
      { property: 'og:title', content: 'EHDS Explorer - European Health Data Space Regulation Guide' },
      { property: 'og:description', content: 'Navigate, search, and understand the European Health Data Space Regulation (EU) 2025/327. Explore articles, recitals, definitions, and track implementing acts.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: 'https://ehdsexplorer.eu/og-image.png' },
      { property: 'og:url', content: 'https://ehdsexplorer.eu' },
      { property: 'og:site_name', content: 'EHDS Explorer' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'EHDS Explorer - European Health Data Space Regulation Guide' },
      { name: 'twitter:description', content: 'Navigate, search, and understand the European Health Data Space Regulation (EU) 2025/327' },
      { name: 'twitter:image', content: 'https://ehdsexplorer.eu/og-image.png' },
      { name: 'theme-color', content: '#0891b2' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      { name: 'apple-mobile-web-app-title', content: 'EHDS Explorer' },
      { name: 'mobile-web-app-capable', content: 'yes' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'apple-touch-icon', href: '/pwa-192x192.png' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'dns-prefetch', href: 'https://fonts.googleapis.com' },
      { rel: 'dns-prefetch', href: 'https://fonts.gstatic.com' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,400&family=Inter:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap' },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><HeadContent /></head><body>{children}<Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { siteSettings } = Route.useLoaderData();
  if (!queryClient.getQueryData(siteSettingsQueryOptions.queryKey)) queryClient.setQueryData(siteSettingsQueryOptions.queryKey, siteSettings);
  // ported from main.tsx — only installed once the browser has hydrated.
  useEffect(() => {
    installStaleBundleRecovery();
    // This legacy navigation cache has a fixed name, not a Workbox scope suffix.
    void globalThis.caches?.delete("ehds-pages").catch(() => undefined);
  }, []);

  return <HelmetProvider><QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="system" storageKey="ehds-theme">
      <LanguageProvider><StakeholderProvider><ComparisonProvider><AchievementProvider><KidsModeProvider>
        <TooltipProvider><Toaster /><Sonner />
          <BetaExperienceProvider>
            <UmamiAnalytics /><PostHogProvider /><CookieConsentBanner /><ComparisonBar />
            <AchievementUnlockedToast /><LevelUpModal /><KidsModeGuard />
            <Outlet />
          </BetaExperienceProvider>
        </TooltipProvider>
      </KidsModeProvider></AchievementProvider></ComparisonProvider></StakeholderProvider></LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider></HelmetProvider>;
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: 'tanstack_root_error_component' });
  }, [error]);
  return <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
    <h1 className="text-2xl font-semibold">This page didn't load</h1>
    <p className="max-w-md text-muted-foreground">Please try again, or go back to the home page.</p>
    <button className="rounded-md bg-primary px-4 py-2 text-primary-foreground" onClick={() => { void router.invalidate(); reset(); }}>Try again</button>
    <Link to="/" className="text-primary underline">Go home</Link>
  </div>;
}
