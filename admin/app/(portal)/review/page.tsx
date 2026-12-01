import Link from 'next/link';

import { EmptyState } from '../../../components/empty-state';
import { PageHeader } from '../../../components/page-header';
import { StatusPill } from '../../../components/status-pill';
import { apiJson } from '../../../lib/api';
import type { SummaryItem } from '../../../lib/types';

const STATUSES = ['IN_REVIEW', 'DRAFT', 'PUBLISHED', 'ARCHIVED'];

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const status = (await searchParams).status ?? 'IN_REVIEW';
  const rows = await apiJson<SummaryItem[]>(`/api/v1/admin/summaries?status=${status}`);

  return (
    <>
      <PageHeader title="Review queue" subtitle="Check each summary against its source, then publish it or send it back." />
      <div className="seg tabs">
        {STATUSES.map((item) => (
          <Link key={item} className={item === status ? 'active' : undefined} href={`/review?status=${item}`}>
            {item.replace('_', ' ').toLowerCase()}
          </Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="panel">
          <EmptyState icon="review" title="Nothing in this list" text="Summaries move here as their status changes." />
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Title</th><th>Language</th><th>Guide</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.title}</strong>
                    {row.aiGenerated ? <span className="badge">AI draft</span> : null}
                  </td>
                  <td><span className="lang">{row.language}</span></td>
                  <td className="muted">{row.code}</td>
                  <td><StatusPill status={row.status} /></td>
                  <td className="end"><Link className="button ghost small" href={`/review/${row.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
