import Link from 'next/link';

import { apiJson } from '../../../../lib/api';
import type { SummaryBlock } from '../../../../lib/types';
import { SummaryEditor } from './editor';

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const summary = await apiJson<SummaryBlock>(`/api/v1/admin/summaries/${id}`);

  return (
    <>
      <p><Link href="/review">Back to the queue</Link></p>
      <h1>{summary.title}</h1>
      <p className="muted">
        {summary.language} · {summary.status}
        {summary.aiGenerated ? ' · AI draft' : ''}
        {summary.publishedBy ? ` · Published by ${summary.publishedBy}` : ''}
      </p>
      {summary.reviewNote ? <p>Last note: {summary.reviewNote}</p> : null}
      <SummaryEditor
        id={summary.id}
        title={summary.title}
        version={summary.version}
        status={summary.status}
        sections={summary.sections}
      />
    </>
  );
}
