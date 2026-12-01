import Link from 'next/link';

import { EmptyState } from '../../../components/empty-state';
import { Icon } from '../../../components/icons';
import { PageHeader } from '../../../components/page-header';
import { StatusPill } from '../../../components/status-pill';
import { apiJson } from '../../../lib/api';
import type { VideoItem } from '../../../lib/types';

export default async function VideosPage() {
  const videos = await apiJson<VideoItem[]>('/api/v1/admin/videos');

  return (
    <>
      <PageHeader
        title="Videos"
        subtitle="Expert videos shown to farmers through YouTube."
        actions={
          <Link className="button" href="/videos/new">
            <Icon name="plus" size={16} />
            New video
          </Link>
        }
      />
      {videos.length === 0 ? (
        <div className="panel">
          <EmptyState icon="video" title="No videos yet" text="Paste a YouTube link or upload an MP4 to add one." />
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Video</th><th>Status</th><th>Upload</th><th>YouTube</th><th></th></tr></thead>
            <tbody>
              {videos.map((video) => (
                <tr key={video.id}>
                  <td>
                    <strong>{video.code}</strong>
                    <div className="muted small-text">{video.expertName}</div>
                  </td>
                  <td><StatusPill status={video.status} /></td>
                  <td><StatusPill status={video.uploadStatus} /></td>
                  <td>
                    {video.youtubePrivacy === 'private' ? (
                      <span className="pill warn">private until Google approves</span>
                    ) : video.youtubeVideoId ? (
                      <span className="muted">{video.youtubePrivacy ?? 'linked'}</span>
                    ) : (
                      <span className="muted">{video.lastError ?? 'Not uploaded yet'}</span>
                    )}
                  </td>
                  <td className="end"><Link className="button ghost small" href={`/videos/${video.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
