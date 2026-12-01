import Link from 'next/link';

import { EmptyState } from '../../components/empty-state';
import { Icon, type IconName } from '../../components/icons';
import { PageHeader } from '../../components/page-header';
import { apiJson } from '../../lib/api';
import type { GuideStat, Overview, QuestionStat, VideoStat } from '../../lib/types';

function Stat({ label, value, icon, tone }: { label: string; value: number; icon: IconName; tone: string }) {
  return (
    <div className={`stat ${tone}`}>
      <span className="stat-icon">
        <Icon name={icon} size={18} />
      </span>
      <span className="stat-label">{label}</span>
      <strong>{value.toLocaleString('en-IN')}</strong>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = (await searchParams).days === '30' ? '30' : '7';
  const [overview, guides, questions, videos] = await Promise.all([
    apiJson<Overview>(`/api/v1/admin/stats/overview?days=${days}`),
    apiJson<GuideStat[]>(`/api/v1/admin/stats/guides?days=${days}`),
    apiJson<QuestionStat[]>(`/api/v1/admin/stats/questions?days=${days}`),
    apiJson<VideoStat[]>(`/api/v1/admin/stats/videos?days=${days}`),
  ]);
  const waiting = overview.summaries.IN_REVIEW ?? 0;
  const languageTotal = overview.questionsByLanguage.reduce((sum, row) => sum + row.count, 0);
  const topReads = Math.max(1, ...guides.map((guide) => guide.reads));

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`What farmers read, ask, and watch over the last ${days} days.`}
        actions={
          <div className="seg">
            <Link className={days === '7' ? 'active' : undefined} href="/?days=7">7 days</Link>
            <Link className={days === '30' ? 'active' : undefined} href="/?days=30">30 days</Link>
          </div>
        }
      />

      {waiting > 0 ? (
        <Link href="/review" className="callout">
          <span className="callout-icon"><Icon name="review" /></span>
          <span>
            <strong>{waiting} {waiting === 1 ? 'summary is' : 'summaries are'} waiting for review</strong>
            <span>Open the review queue to check and publish them.</span>
          </span>
          <Icon name="arrow" />
        </Link>
      ) : null}

      <div className="stats">
        <Stat label="Waiting for review" value={waiting} icon="clock" tone="warn" />
        <Stat label="Published guides" value={overview.summaries.PUBLISHED ?? 0} icon="guide" tone="good" />
        <Stat label="Guide reads" value={overview.reads} icon="eye" tone="info" />
        <Stat label="Questions" value={overview.questions} icon="message" tone="violet" />
        <Stat label="Video views" value={overview.videoViews} icon="play" tone="rose" />
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Most read guides</h2>
            <Link href="/guides">All guides</Link>
          </div>
          {guides.length === 0 ? (
            <EmptyState icon="guide" title="No reads yet" text="Reads appear here when farmers open guides." />
          ) : (
            <ul className="rank">
              {guides.map((guide) => (
                <li key={`${guide.documentId}-${guide.language}`}>
                  <div className="rank-text">
                    <strong>{guide.title}</strong>
                    <span>{guide.language} · {guide.uniqueReaders} readers</span>
                  </div>
                  <div className="rank-bar"><span style={{ width: `${(guide.reads / topReads) * 100}%` }} /></div>
                  <b>{guide.reads}</b>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Most asked questions</h2>
          </div>
          {questions.length === 0 ? (
            <EmptyState icon="message" title="No questions yet" text="Questions from the Ask tab show up here." />
          ) : (
            <ul className="rank">
              {questions.map((question, index) => (
                <li key={index}>
                  <div className="rank-text">
                    <strong>{question.text}</strong>
                    <span>{question.language}</span>
                  </div>
                  <b>{question.timesAsked}×</b>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Questions by language</h2>
          </div>
          {overview.questionsByLanguage.length === 0 ? (
            <EmptyState icon="language" title="Nothing to compare yet" />
          ) : (
            <ul className="rank">
              {overview.questionsByLanguage.map((row) => (
                <li key={row.language}>
                  <div className="rank-text"><strong>{row.language}</strong></div>
                  <div className="rank-bar"><span style={{ width: `${(row.count / languageTotal) * 100}%` }} /></div>
                  <b>{row.count}</b>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Most watched videos</h2>
            <Link href="/videos">All videos</Link>
          </div>
          {videos.length === 0 ? (
            <EmptyState icon="video" title="No views yet" text="Views appear once farmers play a video." />
          ) : (
            <ul className="rank">
              {videos.map((video) => (
                <li key={video.videoId}>
                  <div className="rank-text"><strong>{video.title || video.code}</strong></div>
                  <b>{video.views}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Guides nobody opened</h2>
          <span className="muted">{overview.unreadGuides.length} guides</span>
        </div>
        {overview.unreadGuides.length === 0 ? (
          <EmptyState icon="check" title="Every published guide has been read" />
        ) : (
          <div className="table-wrap flat">
            <table>
              <thead><tr><th>Guide</th><th>Language</th><th>Code</th><th></th></tr></thead>
              <tbody>
                {overview.unreadGuides.map((guide) => (
                  <tr key={guide.summaryId}>
                    <td><strong>{guide.title}</strong></td>
                    <td><span className="lang">{guide.language}</span></td>
                    <td className="muted">{guide.code}</td>
                    <td className="end"><Link href={`/review/${guide.summaryId}`}>Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
