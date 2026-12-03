import Link from 'next/link';

import { apiJson } from '../../../lib/api';
import type { VideoItem } from '../../../lib/types';

export default async function VideosPage() {
  const videos = await apiJson<VideoItem[]>('/api/v1/admin/videos');

  return (
    <>
      <div className="page-head">
        <h1>Videos</h1>
        <Link className="button" href="/videos/new">New video</Link>
      </div>
      <div className="table-wrap">
      <table>
        <thead><tr><th>Code</th><th>Expert</th><th>Status</th><th>YouTube</th><th>Privacy</th></tr></thead>
        <tbody>
          {videos.map((video) => (
            <tr key={video.id}>
              <td><Link href={`/videos/${video.id}`}>{video.code}</Link></td>
              <td>{video.expertName}</td>
              <td>{video.status} / {video.uploadStatus}</td>
              <td>{video.youtubeVideoId ?? video.lastError}</td>
              <td>{video.youtubePrivacy === 'private' ? 'Private until Google approves the app' : video.youtubePrivacy}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
