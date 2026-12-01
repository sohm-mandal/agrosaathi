import Link from 'next/link';

import { PageHeader } from '../../../../components/page-header';
import { PlacementPanel } from '../../../../components/placement-panel';
import { StatusPill } from '../../../../components/status-pill';
import { apiJson } from '../../../../lib/api';
import type { SummaryBlock } from '../../../../lib/types';
import { SummaryEditor } from './editor';

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const summary = await apiJson<SummaryBlock>(`/api/v1/admin/summaries/${id}`);

  return (
    <>
      <Link className="back-link" href="/review">← Back to the queue</Link>
      <PageHeader
        title={summary.title}
        subtitle={
          <span className="row">
            <span className="lang">{summary.language}</span>
            <StatusPill status={summary.status} />
            {summary.aiGenerated ? <span className="badge">AI draft</span> : null}
            {summary.publishedBy ? <span className="muted">Published by {summary.publishedBy}</span> : null}
          </span>
        }
      />
      {summary.reviewNote ? (
        <div className="note">
          <strong>Last review note</strong>
          <span>{summary.reviewNote}</span>
        </div>
      ) : null}
      <SummaryEditor
        id={summary.id}
        title={summary.title}
        version={summary.version}
        status={summary.status}
        sections={summary.sections}
        placement={<PlacementPanel documentId={summary.documentId} />}
      />
    </>
  );
}
