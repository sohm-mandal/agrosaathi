import { ActionForm } from '../../../../components/action-form';
import { createGuide } from '../../../../lib/actions';

const LANGUAGES = ['hi', 'pa', 'mr', 'en'];

export default function NewGuidePage() {
  return (
    <div className="center-page">
      <h1>New guide</h1>
      <ActionForm action={createGuide}>
        <label>Code<input name="code" required /></label>
        <label>Source title<input name="sourceTitle" required /></label>
        <label>Source link, optional<input name="sourceUrl" /></label>
        <fieldset>
          <legend>Languages to summarize</legend>
          {LANGUAGES.map((language) => (
            <label key={language}><span><input type="checkbox" name="languages" value={language} /> {language}</span></label>
          ))}
        </fieldset>
        <label>Source PDF<input type="file" name="file" accept="application/pdf" required /></label>
        <button type="submit">Create and summarize</button>
      </ActionForm>
    </div>
  );
}
