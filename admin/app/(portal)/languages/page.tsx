import { ActionForm } from '../../../components/action-form';
import { saveLanguage } from '../../../lib/actions';
import { apiJson } from '../../../lib/api';
import type { LanguageItem } from '../../../lib/types';

export default async function LanguagesPage() {
  const languages = await apiJson<LanguageItem[]>('/api/v1/admin/languages');

  return (
    <>
      <div className="page-head">
        <h1>Languages</h1>
      </div>
      <p className="muted">
        Turning a language on lets you write guides in it. Farmers see it after the app already contains its button text.
        English stays on, because it is the fallback.
      </p>
      <div className="pair-grid">
        {languages.map((language) => (
          <ActionForm key={language.code} action={saveLanguage}>
            <input type="hidden" name="existing" value="yes" />
            <input type="hidden" name="code" value={language.code} />
            <span className={language.enabled ? 'badge' : 'badge off'}>{language.enabled ? 'On' : 'Off'}</span>
            <h2>{language.nativeName}</h2>
            <p className="muted">{language.code}</p>
            <label>Name in its own script<input name="nativeName" defaultValue={language.nativeName} required /></label>
            <label>Read-aloud voice<input name="speechLocale" defaultValue={language.speechLocale} required /></label>
            <label><span><input type="checkbox" name="enabled" defaultChecked={language.enabled} /> On</span></label>
            <button type="submit">Save</button>
          </ActionForm>
        ))}
        <ActionForm action={saveLanguage}>
          <span className="badge">New</span>
          <h2>Add a language</h2>
          <p className="muted">The farmer app still needs button text for a brand-new language.</p>
          <label>Code<input name="code" required /></label>
          <label>Name in its own script<input name="nativeName" required /></label>
          <label>Read-aloud voice<input name="speechLocale" placeholder="ta-IN" required /></label>
          <label><span><input type="checkbox" name="enabled" defaultChecked /> On</span></label>
          <button type="submit">Add language</button>
        </ActionForm>
      </div>
    </>
  );
}
