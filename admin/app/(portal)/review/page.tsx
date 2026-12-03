import Link from 'next/link';

import { apiJson } from '../../../lib/api';
import type { SummaryItem } from '../../../lib/types';

const STATUSES = ['IN_REVIEW', 'DRAFT', 'PUBLISHED', 'ARCHIVED'];

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const status = (await searchParams).status ?? 'IN_REVIEW';
  const rows = await apiJson<SummaryItem[]>(`/api/v1/admin/summaries?status=${status}`);

  return (
    <>
      <h1>Review queue</h1>
      <div className="tabs">
        {STATUSES.map((item) => (
          <Link key={item} className={item === status ? 'active' : undefined} href={`/review?status=${item}`}>{item.replace('_', ' ')}</Link>
        ))}
      </div>
      <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Title</th><th>Language</th><th>Guide</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.title} {row.aiGenerated ? <span className="badge">AI draft</span> : null}</td>
              <td>{row.language}</td>
              <td>{row.code}</td>
              <td>{row.status}</td>
              <td><Link href={`/review/${row.id}`}>Open</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {rows.length === 0 ? <p className="muted">Nothing in this list.</p> : null}
    </>
  );
}
