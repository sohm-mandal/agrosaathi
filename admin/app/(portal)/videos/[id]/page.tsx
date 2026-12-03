import { SubmitButton } from '../../../../components/submit-button';
import { archiveVideo, publishVideo, retryVideo } from '../../../../lib/actions';
import { apiJson } from '../../../../lib/api';
import type { VideoDetail } from '../../../../lib/types';
import { RefreshWhileBusy } from '../../guides/[id]/refresh';

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await apiJson<VideoDetail>(`/api/v1/admin/videos/${id}`);
  const busy = video.uploadStatus === 'QUEUED' || video.uploadStatus === 'RUNNING';

  return (
    <>
      <RefreshWhileBusy busy={busy} />
      <h1>{video.code}</h1>
      <p>{video.expertName}</p>
      <p className="muted">
        {video.status} · upload {video.uploadStatus}
        {video.youtubePrivacy ? ` · ${video.youtubePrivacy}` : ''}
      </p>
      {video.youtubePrivacy === 'private' ? (
        <p className="error">This video is private on YouTube, so farmers cannot play it until Google approves the API.</p>
      ) : null}
      {video.lastError ? <p className="error">{video.lastError}</p> : null}
      {video.youtubeVideoId ? (
        <iframe
          title={video.code}
          src={`https://www.youtube.com/embed/${video.youtubeVideoId}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      ) : null}
      <ul>
        {video.titles.map((title) => (
          <li key={title.language}>{title.language}: {title.title}</li>
        ))}
      </ul>
      <div className="row">
        {video.status === 'DRAFT' && video.uploadStatus === 'READY' ? (
          <form action={publishVideo.bind(null, video.id)}><SubmitButton>Publish</SubmitButton></form>
        ) : null}
        {video.uploadStatus === 'FAILED' ? (
          <form action={retryVideo.bind(null, video.id)}><SubmitButton>Retry upload</SubmitButton></form>
        ) : null}
        {video.status === 'PUBLISHED' ? (
          <form action={archiveVideo.bind(null, video.id)}><SubmitButton className="secondary">Archive</SubmitButton></form>
        ) : null}
      </div>
      {video.publishedBy ? <p>Published by {video.publishedBy}</p> : null}
    </>
  );
}
