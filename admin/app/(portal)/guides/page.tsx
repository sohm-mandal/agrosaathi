import Link from 'next/link';

import { apiJson } from '../../../lib/api';
import type { GuideItem } from '../../../lib/types';

export default async function GuidesPage() {
  const guides = await apiJson<GuideItem[]>('/api/v1/admin/guides');

  return (
    <>
      <div className="page-head">
        <h1>Guides</h1>
        <Link className="button" href="/guides/new">New guide</Link>
      </div>
      <div className="table-wrap">
      <table>
        <thead><tr><th>Code</th><th>Source</th><th>Languages</th></tr></thead>
        <tbody>
          {guides.map((guide) => (
            <tr key={guide.id}>
              <td><Link href={`/guides/${guide.id}`}>{guide.code}</Link></td>
              <td>{guide.sourceTitle}</td>
              <td>
                {guide.languages.map((language) => (
                  <div key={language.language}>
                    {language.language}: {language.summaryStatus ?? 'no summary'}
                    {language.jobStatus ? ` (${language.jobStatus})` : ''}
                  </div>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
