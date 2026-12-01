import Link from 'next/link';

import { EmptyState } from '../../../../components/empty-state';
import { PageHeader } from '../../../../components/page-header';
import { PlacementPanel } from '../../../../components/placement-panel';
import { StatusPill } from '../../../../components/status-pill';
import { SubmitButton } from '../../../../components/submit-button';
import { regenerate, retryJob, writeByHand } from '../../../../lib/actions';
import { apiJson } from '../../../../lib/api';
import type { GuideDetail } from '../../../../lib/types';
import { RefreshWhileBusy } from './refresh';

export default async function GuideDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guide = await apiJson<GuideDetail>(`/api/v1/admin/guides/${id}`);
  const busy = guide.jobs.some((job) => job.status === 'QUEUED' || job.status === 'RUNNING');

  return (
    <>
      <RefreshWhileBusy busy={busy} />
      <Link className="back-link" href="/guides">← All guides</Link>
      <PageHeader
        title={guide.sourceTitle ?? guide.code}
        subtitle={
          <>
            {guide.code}
            {guide.sourceUrl ? <> · <a href={guide.sourceUrl} target="_blank" rel="noreferrer">Source link</a></> : null}
          </>
        }
      />

      <div className="split">
        <section className="panel">
          <div className="panel-head"><h2>Source PDF</h2></div>
          {guide.hasFile ? (
            <iframe title="Source PDF" src={`/source/${guide.id}`} />
          ) : (
            <EmptyState icon="guide" title="No source file" />
          )}
        </section>

        <div className="stack">
          <section className="panel">
            <div className="panel-head"><h2>Summaries</h2></div>
            {guide.summaries.length === 0 ? (
              <EmptyState icon="review" title="No summaries yet" text="Start one by hand or wait for the AI draft." />
            ) : (
              <ul className="list">
                {guide.summaries.map((summary) => (
                  <li key={summary.id}>
                    <span className="lang">{summary.language}</span>
                    <span className="list-main">
                      <strong>{summary.title}</strong>
                      {summary.aiGenerated ? <span className="badge">AI draft</span> : null}
                    </span>
                    <StatusPill status={summary.status} />
                    <Link className="button ghost small" href={`/review/${summary.id}`}>Review</Link>
                  </li>
                ))}
              </ul>
            )}
            <form action={writeByHand.bind(null, guide.id, 'en')}>
              <SubmitButton className="secondary">Write the English summary by hand</SubmitButton>
            </form>
          </section>

          <PlacementPanel documentId={guide.id} />

          <section className="panel">
            <div className="panel-head"><h2>Summarizing jobs</h2></div>
            {guide.jobs.length === 0 ? (
              <EmptyState icon="clock" title="No jobs" />
            ) : (
              <ul className="list">
                {guide.jobs.map((job) => (
                  <li key={job.id}>
                    <span className="lang">{job.language ?? '—'}</span>
                    <span className="list-main">
                      <StatusPill status={job.status} />
                      <span className="muted small-text">{job.attempts} {job.attempts === 1 ? 'try' : 'tries'}</span>
                      {job.lastError ? <span className="error-text">{job.lastError}</span> : null}
                    </span>
                    <span className="row">
                      {job.status === 'FAILED' ? (
                        <form action={retryJob.bind(null, job.id)}><SubmitButton className="small">Retry</SubmitButton></form>
                      ) : null}
                      {job.language ? (
                        <form action={regenerate.bind(null, guide.id, job.language)}>
                          <SubmitButton className="secondary small">Regenerate</SubmitButton>
                        </form>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
