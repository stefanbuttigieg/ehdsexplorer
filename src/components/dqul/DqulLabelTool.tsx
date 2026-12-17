import { requireDefined } from "@/lib/require-defined";
import { useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  CATEGORIES, computeLevel, displayPct, getScores, MATURITY_DIMENSIONS, metricId, MODIFICATION_DIMENSIONS,
  renderLabelSvg, SAMPLE_STATE, starRating, toJson, type DqulState, type LevelDimension,
} from '@/lib/dqul/dqul';

/** Form order follows Annex I numbering; the label ring keeps the Annex III figure order. */
const FORM_CATEGORIES = CATEGORIES
  .map((c) => ({ ...c, dimensions: [...c.dimensions].sort((a, b) => a.no - b.no) }))
  .sort((a, b) => requireDefined(a.dimensions[0]).no - requireDefined(b.dimensions[0]).no);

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
  const setAnswer = (key: string, value: number) => setS((v) => ({ ...v, answers: { ...v.answers, [key]: value } }));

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

  const choice = (id: string, label: string, options: string[], note?: string, onPick?: () => void) => (
    <div key={id} className="space-y-1 py-1">
      <Label htmlFor={`dqul-${id}`} className="text-sm">{label}{note && <span className="ml-1 text-xs font-normal text-muted-foreground">{note}</span>}</Label>
      <select id={`dqul-${id}`} value={s.answers[id] ?? 0} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
        onChange={(e) => { onPick?.(); setAnswer(id, Number(e.target.value)); }}>
        {options.map((o, i) => <option key={i} value={i}>{i}: {o}</option>)}
      </select>
    </div>
  );
  const cat = CATEGORIES.find((c) => c.dimensions.some((d) => d.key === selected))!;
  const dim = cat.dimensions.find((d) => d.key === selected)!;
  const fields: [keyof DqulState, string, string][] = [
    ['datasetId', 'Dataset ID', 'text'], ['date', 'Assessment date', 'date'], ['version', 'Label version', 'text'],
  ];
  const levelCard = (title: string, dims: LevelDimension[]) => (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="flex text-lg"><span className="flex-1">{title}</span><span>Level {computeLevel(s.answers, dims)}</span></CardTitle></CardHeader>
      <CardContent>
        {dims.map((d) => choice(d.key, `${d.no}. ${d.name}`, d.options))}
        <p className="pt-2 text-xs text-muted-foreground">Annex II B: average of the levels, rounded half up.</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <Alert>
        <AlertDescription>
          Simulation based on the draft act under Article 78, which may change before adoption. Example values are invented.
          {' '}Scores follow the Annex II formula using the Annex I options and weights. The draft does not define category scores; each is shown as the sum of its dimensions' contributions to the total, so the four inner-ring values add up to the total score.
        </AlertDescription>
      </Alert>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div onClick={(e) => {
            const key = (e.target as Element).closest('[data-dim]')?.getAttribute('data-dim');
            if (key) { setSelected(key); panel.current?.scrollIntoView({ block: 'nearest' }); }
          }} dangerouslySetInnerHTML={{ __html: svg }} />
          <div ref={panel} className="rounded-lg border bg-card p-4">
            <p className="text-xs text-muted-foreground">{cat.name} · Dimension {dim.no} · weight {dim.weight}% · score {displayPct(requireDefined(scores.dimensions[dim.key]))}</p>
            {dim.metrics.map((mt) => choice(metricId(dim, mt), mt.name, mt.options, dim.metrics.length > 1 ? `(${mt.weight}%)` : undefined))}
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
            <CardHeader><CardTitle className="flex text-lg"><span className="flex-1">Total score</span><span>{displayPct(scores.total)} · {starRating(scores.total)}★</span></CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Total = Σ dimensions (Σ metrics option ÷ (options − 1) × metric weight) × dimension weight.
            </CardContent>
          </Card>
          {FORM_CATEGORIES.map((c) => (
            <Card key={c.key}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <span className="h-4 w-4 shrink-0 rounded-sm" style={{ background: c.color }} aria-hidden />
                  <span className="flex-1">{c.name}</span><span>{displayPct(scores.categories[c.key])}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {c.dimensions.map((d) => (
                  <div key={d.key} className="border-t py-2 first:border-t-0">
                    <p className="flex text-sm font-semibold"><span className="flex-1">{d.no}. {d.name} <span className="font-normal text-muted-foreground">({d.weight}% of total)</span></span><span className="tabular-nums">{displayPct(requireDefined(scores.dimensions[d.key]))}</span></p>
                    {d.metrics.map((mt) => choice(metricId(d, mt), mt.name, mt.options, d.metrics.length > 1 ? `(${mt.weight}%)` : undefined, () => setSelected(d.key)))}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
          {levelCard('Information on data modification', MODIFICATION_DIMENSIONS)}
          {levelCard('Maturity of data quality management', MATURITY_DIMENSIONS)}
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
