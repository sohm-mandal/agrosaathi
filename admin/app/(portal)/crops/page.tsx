import { ActionForm } from '../../../components/action-form';
import { saveCrop } from '../../../lib/actions';
import { apiJson } from '../../../lib/api';
import type { CropItem } from '../../../lib/types';

function Names({ crop }: { crop?: CropItem }) {
  return (
    <>
      {['en', 'hi', 'pa', 'mr'].map((language) => (
        <label key={language}>
          {language} name
          <input name={`name_${language}`} defaultValue={crop?.names[language] ?? ''} required={language === 'en'} />
        </label>
      ))}
    </>
  );
}

export default async function CropsPage() {
  const crops = await apiJson<CropItem[]>('/api/v1/admin/crops');

  return (
    <>
      <h1>Crops</h1>
      {crops.map((crop) => (
        <ActionForm key={crop.id} action={saveCrop}>
          <input type="hidden" name="id" value={crop.id} />
          <strong>{crop.code}</strong>
          <label><span><input type="checkbox" name="active" defaultChecked={crop.active} /> Shown to farmers</span></label>
          <Names crop={crop} />
          <button type="submit">Save</button>
        </ActionForm>
      ))}
      <h2>Add a crop</h2>
      <ActionForm action={saveCrop}>
        <label>Code<input name="code" required /></label>
        <Names />
        <button type="submit">Add crop</button>
      </ActionForm>
    </>
  );
}
