import Link from 'next/link';

import { EmptyState } from '../../../../components/empty-state';
import { PageHeader } from '../../../../components/page-header';
import { StatusPill } from '../../../../components/status-pill';
import { SubmitButton } from '../../../../components/submit-button';
import { archiveVideo, publishVideo, retryVideo } from '../../../../lib/actions';
import { apiJson } from '../../../../lib/api';
import type { VideoDetail } from '../../../../lib/types';
import { RefreshWhileBusy } from '../../guides/[id]/refresh';

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await apiJson<VideoDetail>(`/api/v1/admin/videos/${id}`);
  const busy = video.uploadStatus === 'QUEUED' || video.uploadStatus === 'RUNNING';
  const canPublish = video.status === 'DRAFT' && video.uploadStatus === 'READY';

  return (
    <>
      <RefreshWhileBusy busy={busy} />
      <Link className="back-link" href="/videos">← All videos</Link>
      <PageHeader
        title={video.code}
        subtitle={
          <span className="row">
            <span>{video.expertName}</span>
            <StatusPill status={video.status} />
            <StatusPill status={video.uploadStatus} />
          </span>
        }
      />
      {video.youtubePrivacy === 'private' ? (
        <p className="error">This video is private on YouTube, so farmers cannot play it until Google approves the API.</p>
      ) : null}
      {video.lastError ? <p className="error">{video.lastError}</p> : null}

      <div className="split">
        <section className="panel">
          <div className="panel-head"><h2>Preview</h2></div>
          {video.youtubeVideoId ? (
            <iframe
              className="video-frame"
              title={video.code}
              src={`https://www.youtube.com/embed/${video.youtubeVideoId}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : (
            <EmptyState icon="video" title={busy ? 'Uploading to YouTube…' : 'No YouTube video yet'} />
          )}
        </section>

        <div className="stack">
          <section className="panel">
            <div className="panel-head"><h2>Titles</h2></div>
            {video.titles.length === 0 ? (
              <EmptyState icon="language" title="No titles yet" />
            ) : (
              <ul className="list">
                {video.titles.map((title) => (
                  <li key={title.language}>
                    <span className="lang">{title.language}</span>
                    <span className="list-main"><strong>{title.title}</strong></span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel stack">
            <h2>Actions</h2>
            {canPublish ? (
              <form action={publishVideo.bind(null, video.id)}><SubmitButton className="full">Publish</SubmitButton></form>
            ) : null}
            {video.uploadStatus === 'FAILED' ? (
              <form action={retryVideo.bind(null, video.id)}><SubmitButton className="full">Retry upload</SubmitButton></form>
            ) : null}
            {video.status === 'PUBLISHED' ? (
              <form action={archiveVideo.bind(null, video.id)}><SubmitButton className="secondary full">Archive</SubmitButton></form>
            ) : null}
            {!canPublish && video.uploadStatus !== 'FAILED' && video.status !== 'PUBLISHED' ? (
              <p className="muted">Nothing to do until the upload is ready.</p>
            ) : null}
            {video.publishedBy ? <p className="muted">Published by {video.publishedBy}</p> : null}
          </section>
        </div>
      </div>
    </>
  );
}
