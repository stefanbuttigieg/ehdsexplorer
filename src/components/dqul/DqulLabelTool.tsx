import { useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  CATEGORIES, clampScore, displayPct, getScores, renderLabelSvg, SAMPLE_STATE, toJson,
  type DqulState, type ScoreMethod,
} from '@/lib/dqul/dqul';

const save = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export function DqulLabelTool() {
  const [s, setS] = useState<DqulState>(SAMPLE_STATE);
  const [selected, setSelected] = useState('completeness');
  const panel = useRef<HTMLDivElement>(null);
  const scores = getScores(s);
  const svg = useMemo(() => renderLabelSvg(s, selected), [s, selected]);
  const patch = (p: Partial<DqulState>) => setS((v) => ({ ...v, ...p }));
  const setDim = (key: string, value: number) =>
    setS((v) => ({ ...v, dimensions: { ...v.dimensions, [key]: clampScore(value) } }));

  const exportSvg = () => renderLabelSvg(s).replace('width="100%"', 'width="800" height="960"');
  const downloadPng = () => {
    const url = URL.createObjectURL(new Blob([exportSvg()], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1920;
      canvas.getContext('2d')!.drawImage(img, 0, 0, 1600, 1920);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? save(b, 'dqul-simulation.png') : toast.error('Could not create the image')));
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast.error('Could not create the image'); };
    img.src = url;
  };

  const slider = (key: string, name: string, value: number, color: string, onChange: (n: number) => void) => (
    <label key={key} className="block py-1 text-sm">
      <span className="flex justify-between gap-3"><span>{name}</span><span className="font-semibold tabular-nums">{displayPct(value)}</span></span>
      <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer" style={{ accentColor: color === '#3F3F3E' ? '#7A7B7A' : color }} />
    </label>
  );
  const cat = CATEGORIES.find((c) => c.dimensions.some((d) => d.key === selected))!;
  const dim = cat.dimensions.find((d) => d.key === selected)!;
  const fields: [keyof DqulState, string, string][] = [
    ['datasetId', 'Dataset ID', 'text'], ['date', 'Assessment date', 'date'], ['version', 'Label version', 'text'],
    ['modificationLevel', 'Data modification level', 'text'], ['maturityLevel', 'Quality management maturity level', 'text'],
  ];

  return (
    <div className="space-y-6">
      <Alert>
        <AlertDescription>
          Simulation based on the draft act under Article 78, which may change before adoption. Example values are invented.
          {s.method !== 'manual' && ' Category and total scores are simple averages, not the Annex II calculation.'}
        </AlertDescription>
      </Alert>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div onClick={(e) => {
            const key = (e.target as Element).closest('[data-dim]')?.getAttribute('data-dim');
            if (key) { setSelected(key); panel.current?.scrollIntoView({ block: 'nearest' }); }
          }} dangerouslySetInnerHTML={{ __html: svg }} />
          <div ref={panel} className="rounded-lg border bg-card p-4">
            <p className="text-xs text-muted-foreground">{cat.name}</p>
            {slider('selected', dim.name, s.dimensions[selected], cat.color, (n) => setDim(selected, n))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={downloadPng}>Download PNG</Button>
            <Button variant="outline" onClick={() => save(new Blob([exportSvg()], { type: 'image/svg+xml' }), 'dqul-simulation.svg')}>SVG</Button>
            <Button variant="outline" onClick={() => save(new Blob([toJson(s)], { type: 'application/json' }), 'dqul-simulation.json')}>JSON</Button>
            <Button variant="ghost" onClick={() => setS(SAMPLE_STATE)}>Reset</Button>
          </div>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">Scoring</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Label htmlFor="dqul-method">Category and total scores</Label>
              <select id="dqul-method" value={s.method} className="h-11 w-full rounded-md border border-input bg-background px-3"
                onChange={(e) => {
                  const method = e.target.value as ScoreMethod;
                  patch(method === 'manual' ? { method, manual: scores } : { method });
                }}>
                <option value="categories">Estimate: categories count equally</option>
                <option value="dimensions">Estimate: dimensions count equally</option>
                <option value="manual">Enter my own calculated scores</option>
              </select>
              {s.method === 'manual' && (
                <>
                  {slider('total', 'Total score', s.manual.total, '#004190', (total) => patch({ manual: { ...s.manual, total } }))}
                  {CATEGORIES.map((c) => slider(c.key, c.name, s.manual.categories[c.key], c.color,
                    (n) => patch({ manual: { ...s.manual, categories: { ...s.manual.categories, [c.key]: n } } })))}
                </>
              )}
            </CardContent>
          </Card>
          {CATEGORIES.map((c) => (
            <Card key={c.key}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <span className="h-4 w-4 shrink-0 rounded-sm" style={{ background: c.color }} aria-hidden />
                  <span className="flex-1">{c.name}</span><span>{displayPct(scores.categories[c.key])}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {c.dimensions.map((d) => slider(d.key, d.name, s.dimensions[d.key], c.color, (n) => { setSelected(d.key); setDim(d.key, n); }))}
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardHeader><CardTitle className="text-lg">Label details</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {fields.map(([key, name, type]) => (
                <div key={key} className="space-y-1">
                  <Label htmlFor={`dqul-${key}`}>{name}</Label>
                  <Input id={`dqul-${key}`} type={type} value={s[key] as string} onChange={(e) => patch({ [key]: e.target.value })} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
