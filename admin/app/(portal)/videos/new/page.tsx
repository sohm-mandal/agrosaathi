import { ActionForm } from '../../../../components/action-form';
import { createVideoLink, uploadVideo } from '../../../../lib/actions';

function Titles() {
  return (
    <>
      {['en', 'hi', 'pa', 'mr'].map((language) => (
        <label key={language}>
          {language} title
          <input name={`title_${language}`} />
          <input name={`description_${language}`} placeholder={`${language} description`} />
        </label>
      ))}
    </>
  );
}

export default function NewVideoPage() {
  return (
    <>
      <div className="page-head">
        <h1>New video</h1>
      </div>
      <div className="pair-grid">
        <ActionForm action={createVideoLink}>
          <h2>Paste a YouTube link</h2>
          <p className="muted">Farmers can play a pasted link as soon as you publish it.</p>
          <label>Code<input name="code" required /></label>
          <label>Expert<input name="expertName" required /></label>
          <label>YouTube link<input name="youtubeUrl" required /></label>
          <Titles />
          <button type="submit">Add video</button>
        </ActionForm>

        <ActionForm action={uploadVideo}>
          <h2>Or upload an MP4</h2>
          <p className="muted">The worker uploads it to the channel as unlisted. Keep clips at 720p or lower.</p>
          <label>Code<input name="code" required /></label>
          <label>Expert<input name="expertName" required /></label>
          <label>MP4 file<input type="file" name="file" accept="video/mp4" required /></label>
          <Titles />
          <button type="submit">Upload</button>
        </ActionForm>
      </div>
    </>
  );
}
