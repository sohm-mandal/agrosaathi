import Link from 'next/link';

import { EmptyState } from '../../../components/empty-state';
import { Icon } from '../../../components/icons';
import { PageHeader } from '../../../components/page-header';
import { StatusPill } from '../../../components/status-pill';
import { apiJson } from '../../../lib/api';
import type { GuideItem } from '../../../lib/types';

export default async function GuidesPage() {
  const guides = await apiJson<GuideItem[]>('/api/v1/admin/guides');

  return (
    <>
      <PageHeader
        title="Guides"
        subtitle="Source documents and the summary written for each language."
        actions={
          <Link className="button" href="/guides/new">
            <Icon name="plus" size={16} />
            New guide
          </Link>
        }
      />
      {guides.length === 0 ? (
        <div className="panel">
          <EmptyState icon="guide" title="No guides yet" text="Upload a source PDF to create the first guide." />
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Guide</th><th>Languages</th><th></th></tr></thead>
            <tbody>
              {guides.map((guide) => (
                <tr key={guide.id}>
                  <td>
                    <strong>{guide.sourceTitle ?? guide.code}</strong>
                    <div className="muted small-text">{guide.code}</div>
                  </td>
                  <td>
                    <div className="lang-list">
                      {guide.languages.map((language) => (
                        <span key={language.language} className="lang-status">
                          <span className="lang">{language.language}</span>
                          <StatusPill status={language.jobStatus === 'RUNNING' || language.jobStatus === 'QUEUED' ? language.jobStatus : language.summaryStatus} />
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="end"><Link className="button ghost small" href={`/guides/${guide.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
