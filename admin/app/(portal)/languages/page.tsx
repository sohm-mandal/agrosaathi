import { ActionForm } from '../../../components/action-form';
import { PageHeader } from '../../../components/page-header';
import { saveLanguage } from '../../../lib/actions';
import { apiJson } from '../../../lib/api';
import type { LanguageItem } from '../../../lib/types';

export default async function LanguagesPage() {
  const languages = await apiJson<LanguageItem[]>('/api/v1/admin/languages');

  return (
    <>
      <PageHeader
        title="Languages"
        subtitle="Turning a language on lets you write guides in it. Farmers see it once the app has its button text. English stays on as the fallback."
      />
      <div className="pair-grid">
        {languages.map((language) => (
          <ActionForm key={language.code} action={saveLanguage}>
            <input type="hidden" name="existing" value="yes" />
            <input type="hidden" name="code" value={language.code} />
            <div className="card-title">
              <span className="card-icon text">{language.code}</span>
              <div>
                <h2>{language.nativeName}</h2>
                <span className={language.enabled ? 'pill good' : 'pill neutral'}>{language.enabled ? 'on' : 'off'}</span>
              </div>
            </div>
            <div className="field-grid">
              <label>Name in its own script<input name="nativeName" defaultValue={language.nativeName} required /></label>
              <label>Read-aloud voice<input name="speechLocale" defaultValue={language.speechLocale} required /></label>
            </div>
            <label className="toggle">
              <input type="checkbox" name="enabled" defaultChecked={language.enabled} />
              <span className="toggle-track" aria-hidden="true" />
              <span>On</span>
            </label>
            <button type="submit" className="secondary">Save</button>
          </ActionForm>
        ))}
        <ActionForm action={saveLanguage} className="add">
          <div className="card-title">
            <span className="card-icon text">+</span>
            <div>
              <h2>Add a language</h2>
              <p className="muted">The farmer app still needs button text for a brand-new language.</p>
            </div>
          </div>
          <div className="field-grid">
            <label>Code<input name="code" placeholder="ta" required /></label>
            <label>Read-aloud voice<input name="speechLocale" placeholder="ta-IN" required /></label>
          </div>
          <label>Name in its own script<input name="nativeName" placeholder="தமிழ்" required /></label>
          <label className="toggle">
            <input type="checkbox" name="enabled" defaultChecked />
            <span className="toggle-track" aria-hidden="true" />
            <span>On</span>
          </label>
          <button type="submit">Add language</button>
        </ActionForm>
      </div>
    </>
  );
}
