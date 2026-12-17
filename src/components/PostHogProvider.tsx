import { useEffect, useRef } from 'react';

const getPageProps = (pathname: string): Record<string, unknown> => {
  const m = pathname.match(/^\/(article|recital)s?\/(\d+)/);
  if (m) return { page_type: m[1], content_number: Number(m[2]), content_key: `${m[1]}-${m[2]}` };
  return { page_type: pathname === '/' ? 'home' : pathname.split('/')[1] || 'other', content_number: null, content_key: null };
};
import { useLocation } from '@/lib/router-compat';
import posthog from 'posthog-js';
import { useBetaExperience } from '@/contexts/BetaExperienceContext';
import { BETA_CHOICE_EVENT, betaEventName, canTrackBeta } from '@/lib/beta-analytics';

const POSTHOG_KEY = 'phc_9BcUMy3kevDdo2gGu61hTnQD05dzn5FGtBxilJ6yXt3';
const POSTHOG_HOST = 'https://eu.i.posthog.com';
const COOKIE_PREFERENCES_KEY = 'ehds-cookie-preferences';

let posthogInitialized = false;

const getAnalyticsConsent = (): boolean => {
  try {
    const prefs = localStorage.getItem(COOKIE_PREFERENCES_KEY);
    if (prefs) {
      const parsed = JSON.parse(prefs);
      return parsed.analytics === true;
    }
  } catch {
    // ignore
  }
  return false;
};

const initPostHog = () => {
  if (posthogInitialized) return;
  
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    autocapture: true,
    capture_pageview: false, // We handle this manually for SPA
    capture_pageleave: true,
    enable_heatmaps: true,
    enable_recording_console_log: false,
    disable_session_recording: false,
    persistence: 'localStorage+cookie',
    mask_all_text: false,
    mask_all_element_attributes: false,
  });
  
  posthogInitialized = true;
};

const PostHogProvider = () => {
  const location = useLocation();
  const { active, adopted } = useBetaExperience();

  useEffect(() => {
    const handleBetaChoice = (event: Event) => {
      const name = betaEventName((event as CustomEvent).detail?.choice);
      if (!name || !canTrackBeta(getAnalyticsConsent(), posthogInitialized, window.location.hostname, window.self !== window.top)) return;
      posthog.capture(name, { beta_version: 'search-first-v1' });
    };
    window.addEventListener(BETA_CHOICE_EVENT, handleBetaChoice);
    return () => window.removeEventListener(BETA_CHOICE_EVENT, handleBetaChoice);
  }, []);

  // Initialize or opt out based on cookie consent
  useEffect(() => {
    const hasConsent = getAnalyticsConsent();
    
    if (hasConsent) {
      initPostHog();
      if (!posthog.has_opted_in_capturing()) {
        posthog.opt_in_capturing();
      }
    } else if (posthogInitialized) {
      posthog.opt_out_capturing();
    }

    // Listen for cookie preference changes
    const handleStorageChange = () => {
      const consent = getAnalyticsConsent();
      if (consent) {
        initPostHog();
        if (!posthog.has_opted_in_capturing()) {
          posthog.opt_in_capturing();
        }
      } else if (posthogInitialized) {
        posthog.opt_out_capturing();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    // Also listen for our custom cookie settings event
    const handleCookieUpdate = () => {
      setTimeout(handleStorageChange, 100);
    };
    window.addEventListener('cookie-preferences-updated', handleCookieUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cookie-preferences-updated', handleCookieUpdate);
    };
  }, []);

  // Track page views (and SPA page leaves) on route change, tagged by content type
  // so bounce rate can be broken down per article / recital in PostHog.
  const prevRef = useRef<{ url: string; props: Record<string, unknown> } | null>(null);
  useEffect(() => {
    if (!posthogInitialized || !getAnalyticsConsent()) return;
    const props = { ...getPageProps(location.pathname), experience: active ? 'beta' : 'classic', beta_default: adopted,
      analytics_environment: canTrackBeta(true, true, window.location.hostname, window.self !== window.top) ? 'production' : 'review' };
    if (prevRef.current) {
      posthog.capture('$pageleave', { $current_url: prevRef.current.url, ...prevRef.current.props });
    }
    posthog.register(props);
    posthog.capture('$pageview', { $current_url: window.location.href, ...props });
    prevRef.current = { url: window.location.href, props };
  }, [location.pathname, location.search]);

  return null;
};

export default PostHogProvider;
