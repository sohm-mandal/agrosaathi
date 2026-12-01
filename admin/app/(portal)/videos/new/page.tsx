import Link from 'next/link';

import { ActionForm } from '../../../../components/action-form';
import { Icon } from '../../../../components/icons';
import { PageHeader } from '../../../../components/page-header';
import { createVideoLink, uploadVideo } from '../../../../lib/actions';

function Titles() {
  return (
    <div className="title-grid">
      {['en', 'hi', 'pa', 'mr'].map((language) => (
        <div key={language} className="title-row">
          <span className="lang">{language}</span>
          <input name={`title_${language}`} placeholder="Title" aria-label={`${language} title`} />
          <input name={`description_${language}`} placeholder="Description" aria-label={`${language} description`} />
        </div>
      ))}
    </div>
  );
}

export default function NewVideoPage() {
  return (
    <>
      <Link className="back-link" href="/videos">← All videos</Link>
      <PageHeader title="New video" subtitle="Add an expert video by pasting a YouTube link or uploading the file." />
      <div className="pair-grid">
        <ActionForm action={createVideoLink}>
          <div className="card-title">
            <span className="card-icon"><Icon name="link" /></span>
            <div>
              <h2>Paste a YouTube link</h2>
              <p className="muted">Farmers can play it as soon as you publish.</p>
            </div>
          </div>
          <div className="field-grid">
            <label>Code<input name="code" required /></label>
            <label>Expert<input name="expertName" required /></label>
          </div>
          <label>YouTube link<input name="youtubeUrl" placeholder="https://youtu.be/…" required /></label>
          <Titles />
          <button type="submit">Add video</button>
        </ActionForm>

        <ActionForm action={uploadVideo}>
          <div className="card-title">
            <span className="card-icon"><Icon name="upload" /></span>
            <div>
              <h2>Or upload an MP4</h2>
              <p className="muted">Uploaded to the channel as unlisted. Keep clips at 720p or lower.</p>
            </div>
          </div>
          <div className="field-grid">
            <label>Code<input name="code" required /></label>
            <label>Expert<input name="expertName" required /></label>
          </div>
          <label className="dropzone compact">
            <Icon name="upload" size={20} />
            <strong>MP4 file</strong>
            <span>Up to 200 MB</span>
            <input type="file" name="file" accept="video/mp4" required />
          </label>
          <Titles />
          <button type="submit">Upload</button>
        </ActionForm>
      </div>
    </>
  );
}
