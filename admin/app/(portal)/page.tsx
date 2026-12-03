import Link from 'next/link';

import { apiJson } from '../../lib/api';
import type { GuideStat, Overview, QuestionStat, VideoStat } from '../../lib/types';

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = (await searchParams).days === '30' ? '30' : '7';
  const [overview, guides, questions, videos] = await Promise.all([
    apiJson<Overview>(`/api/v1/admin/stats/overview?days=${days}`),
    apiJson<GuideStat[]>(`/api/v1/admin/stats/guides?days=${days}`),
    apiJson<QuestionStat[]>(`/api/v1/admin/stats/questions?days=${days}`),
    apiJson<VideoStat[]>(`/api/v1/admin/stats/videos?days=${days}`),
  ]);

  return (
    <>
      <div className="page-head">
        <h1>Last {days} days</h1>
        <div className="seg">
          <Link className={days === '7' ? 'active' : undefined} href="/?days=7">7 days</Link>
          <Link className={days === '30' ? 'active' : undefined} href="/?days=30">30 days</Link>
        </div>
      </div>
      <div className="cards">
        <div className="card"><span>Waiting for review</span><strong>{overview.summaries.IN_REVIEW ?? 0}</strong></div>
        <div className="card"><span>Published guides</span><strong>{overview.summaries.PUBLISHED ?? 0}</strong></div>
        <div className="card"><span>Guide reads</span><strong>{overview.reads}</strong></div>
        <div className="card"><span>Questions</span><strong>{overview.questions}</strong></div>
        <div className="card"><span>Video views</span><strong>{overview.videoViews}</strong></div>
      </div>

      <h2>Questions by language</h2>
      <ul className="chips">
        {overview.questionsByLanguage.map((row) => (
          <li key={row.language}>{row.language}: {row.count}</li>
        ))}
        {overview.questionsByLanguage.length === 0 ? <li className="muted">No questions yet.</li> : null}
      </ul>

      <h2>Most read guides</h2>
      <StatTable
        rows={guides.map((guide) => [guide.title, guide.language, String(guide.reads), String(guide.uniqueReaders)])}
        headers={['Guide', 'Language', 'Reads', 'Readers']}
      />

      <h2>Most asked questions</h2>
      <StatTable
        rows={questions.map((question) => [question.text, question.language, String(question.timesAsked)])}
        headers={['Question', 'Language', 'Times asked']}
      />

      <h2>Most watched videos</h2>
      <StatTable
        rows={videos.map((video) => [video.title || video.code, String(video.views)])}
        headers={['Video', 'Views']}
      />

      <h2>Guides nobody opened</h2>
      <StatTable
        rows={overview.unreadGuides.map((guide) => [guide.title, guide.language, guide.code])}
        headers={['Guide', 'Language', 'Code']}
      />
    </>
  );
}

function StatTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  if (rows.length === 0) return <p className="muted">Nothing yet.</p>;
  return (
    <div className="table-wrap">
    <table>
      <thead>
        <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
