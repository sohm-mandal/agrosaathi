'use client';

import { useState } from 'react';

import { savePlacement } from '../lib/actions';
import type { CropItem, Placement, RegionItem } from '../lib/types';

const TOPICS = [
  { value: 'general', label: 'General (Explore only)' },
  { value: 'seeds', label: 'Seeds' },
  { value: 'fertilizer', label: 'Fertilizer' },
  { value: 'pests', label: 'Pests and disease' },
  { value: 'machines', label: 'Machines' },
];

export function PlacementForm({
  documentId,
  placement,
  regions,
  crops,
}: {
  documentId: string;
  placement: Placement;
  regions: RegionItem[];
  crops: CropItem[];
}) {
  const [topic, setTopic] = useState(placement.topic);
  const [regionCode, setRegionCode] = useState(placement.regionCode ?? '');
  const [district, setDistrict] = useState(placement.district ?? '');
  const [cropIds, setCropIds] = useState(placement.cropIds);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const stateName = regions.find((region) => region.code === regionCode)?.name;

  return (
    <section className="panel stack">
      <h2>Where this guide shows</h2>
      <p className="muted">Applies to every language of this guide.</p>
      {error ? <p className="error">{error}</p> : null}
      <label>
        Topic tile
        <select value={topic} onChange={(event) => setTopic(event.target.value)}>
          {TOPICS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <label>
        State
        <select value={regionCode} onChange={(event) => changeState(event.target.value)}>
          <option value="">All states</option>
          {regions.map((region) => (
            <option key={region.code} value={region.code}>{region.name}</option>
          ))}
        </select>
      </label>
      <label>
        District (optional)
        <input
          value={district}
          disabled={!regionCode}
          maxLength={64}
          placeholder={regionCode ? 'Leave empty for the whole state' : 'Choose a state first'}
          onChange={(event) => setDistrict(event.target.value)}
        />
      </label>
      <fieldset className="stack">
        <legend>Crops (none selected means every crop)</legend>
        <div className="check-row">
          {crops.filter((crop) => crop.active || cropIds.includes(crop.id)).map((crop) => (
            <label key={crop.id} className="check-chip">
              <input type="checkbox" checked={cropIds.includes(crop.id)} onChange={() => toggleCrop(crop.id)} />
              <span>{crop.names.en ?? crop.code}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="muted">{describe()}</p>
      <button type="button" className="secondary" onClick={() => void save()} disabled={saving} aria-busy={saving}>
        Save placement
      </button>
      {message ? <p className="muted">{message}</p> : null}
    </section>
  );

  function changeState(next: string) {
    setRegionCode(next);
    if (!next) setDistrict('');
  }

  function toggleCrop(id: string) {
    setCropIds(cropIds.includes(id) ? cropIds.filter((value) => value !== id) : [...cropIds, id]);
  }

  function describe(): string {
    const district_ = district.trim();
    if (!stateName) return 'Shown to farmers in every state.';
    if (!district_) return `Shown to farmers in ${stateName}, unless a district guide covers their district.`;
    return `Shown only to farmers in ${district_}, ${stateName}. Other districts see the state guide instead.`;
  }

  async function save() {
    setSaving(true);
    setMessage('');
    try {
      const result = await savePlacement(documentId, {
        topic,
        regionCode: regionCode || null,
        district: district.trim() || null,
        cropIds,
      });
      if (result.error) {
        setError(result.error);
      } else {
        setError('');
        setMessage('Saved.');
      }
    } finally {
      setSaving(false);
    }
  }
}
