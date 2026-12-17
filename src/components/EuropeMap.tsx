import { lazy, Suspense } from 'react';
import { ClientOnly } from '@tanstack/react-router';
import type { ComponentProps } from 'react';
import type EuropeMapRendererType from './EuropeMapRenderer';
export type { ProgressData } from './EuropeMapRenderer';

const EuropeMapRenderer = lazy(() => import('./EuropeMapRenderer'));

/** Leaflet evaluates DOM APIs on import, so load it only in the browser. */
export default function EuropeMap(props: ComponentProps<typeof EuropeMapRendererType>) {
  const fallback = <div className="h-[500px] animate-pulse rounded-lg bg-muted" aria-label="Loading country map" />;
  return <ClientOnly fallback={fallback}><Suspense fallback={fallback}><EuropeMapRenderer {...props} /></Suspense></ClientOnly>;
}
