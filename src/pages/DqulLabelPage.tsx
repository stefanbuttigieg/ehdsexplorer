import { Link } from '@/lib/router-compat';
import Layout from '@/components/Layout';
import { SEOHead } from '@/components/seo';
import { DqulLabelTool } from '@/components/dqul/DqulLabelTool';

export default function DqulLabelPage() {
  return (
    <Layout>
      <SEOHead title="Data Quality and Utility Label simulator | EHDS Explorer" url="/tools/data-quality-label"
        description="Explore and simulate the draft EHDS data quality and utility label under Article 78." />
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <Link to="/implementing-acts/art-78" className="text-sm text-primary hover:underline">Read the draft act (Art. 78)</Link>
        <h1 className="mb-2 mt-2 text-3xl font-bold">Data Quality and Utility Label simulator</h1>
        <p className="mb-6 text-muted-foreground">Tap an outer segment, answer the Annex I questions and see the label update.</p>
        <DqulLabelTool />
      </div>
    </Layout>
  );
}
