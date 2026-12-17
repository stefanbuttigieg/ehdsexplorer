import { useEffect } from 'react';
import { useLocation } from '@/lib/router-compat';
import { reloadIfNewBuild } from '@/lib/staleBundleRecovery';

/**
 * Keeps open tabs on the newest release: compares the running build with the
 * published one on in-app navigation and whenever the tab becomes visible
 * again (phones freeze timers in the background), and reloads when it differs.
 */
const ReloadPrompt = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    void reloadIfNewBuild();
  }, [pathname]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void reloadIfNewBuild(true);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return null;
};

export default ReloadPrompt;
