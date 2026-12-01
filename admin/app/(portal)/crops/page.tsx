import { ActionForm } from '../../../components/action-form';
import { PageHeader } from '../../../components/page-header';
import { saveCrop } from '../../../lib/actions';
import { apiJson } from '../../../lib/api';
import type { CropItem } from '../../../lib/types';

const LANGUAGES = ['en', 'hi', 'pa', 'mr'];

function Names({ crop }: { crop?: CropItem }) {
  return (
    <div className="crop-names">
      {LANGUAGES.map((language) => (
        <label key={language}>
          {language}
          <input name={`name_${language}`} defaultValue={crop?.names[language] ?? ''} required={language === 'en'} />
        </label>
      ))}
    </div>
  );
}

export default async function CropsPage() {
  const crops = await apiJson<CropItem[]>('/api/v1/admin/crops');

  return (
    <>
      <PageHeader
        title="Crops"
        subtitle="Names farmers see in each language. Hide a crop instead of deleting it, because farmers keep it in their saved list."
        actions={<span className="count-chip">{crops.length} crops</span>}
      />
      <div className="crop-grid">
        {crops.map((crop) => (
          <ActionForm key={crop.id} action={saveCrop} className="crop-card">
            <input type="hidden" name="id" value={crop.id} />
            <div className="crop-face">
              <span className={crop.active ? 'badge' : 'badge off'}>{crop.active ? 'Shown' : 'Hidden'}</span>
              <strong>{crop.names.en || crop.code}</strong>
              <span>{crop.code}</span>
            </div>
            <label className="toggle">
              <input type="checkbox" name="active" defaultChecked={crop.active} />
              <span className="toggle-track" aria-hidden="true" />
              <span>Shown to farmers</span>
            </label>
            <Names crop={crop} />
            <button type="submit" className="secondary">Save</button>
          </ActionForm>
        ))}
        <ActionForm action={saveCrop} className="crop-card add">
          <div className="crop-face">
            <span className="badge">New</span>
            <strong>Add a crop</strong>
            <span>English name is required</span>
          </div>
          <label>
            Code
            <input name="code" required />
          </label>
          <Names />
          <button type="submit">Add crop</button>
        </ActionForm>
      </div>
    </>
  );
}
