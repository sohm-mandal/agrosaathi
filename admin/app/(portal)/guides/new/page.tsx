import Link from 'next/link';

import { ActionForm } from '../../../../components/action-form';
import { Icon } from '../../../../components/icons';
import { PageHeader } from '../../../../components/page-header';
import { createGuide } from '../../../../lib/actions';

const LANGUAGES = ['hi', 'pa', 'mr', 'en'];

export default function NewGuidePage() {
  return (
    <div className="center-page">
      <Link className="back-link" href="/guides">← All guides</Link>
      <PageHeader title="New guide" subtitle="Upload a source PDF. The AI drafts a summary in each language you pick, for you to review." />
      <ActionForm action={createGuide}>
        <div className="field-grid">
          <label>Code<input name="code" placeholder="wheat-sowing" required /></label>
          <label>Source title<input name="sourceTitle" placeholder="Wheat sowing guide, KVK" required /></label>
        </div>
        <label>Source link, optional<input name="sourceUrl" placeholder="https://" /></label>
        <fieldset>
          <legend>Languages to summarize</legend>
          <div className="check-row">
            {LANGUAGES.map((language) => (
              <label key={language} className="check-chip">
                <input type="checkbox" name="languages" value={language} />
                <span>{language}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="dropzone">
          <Icon name="upload" size={22} />
          <strong>Source PDF</strong>
          <span>Up to 15 MB</span>
          <input type="file" name="file" accept="application/pdf" required />
        </label>
        <button type="submit">Create and summarize</button>
      </ActionForm>
    </div>
  );
}
