'use client';

import { useState } from 'react';

import { archiveSummary, publishSummary, saveSummary, sendBackSummary, submitSummary } from '../../../../lib/actions';
import type { SectionText } from '../../../../lib/types';

export function SummaryEditor({
  id,
  title,
  version,
  status,
  sections,
}: {
  id: string;
  title: string;
  version: number;
  status: string;
  sections: SectionText[];
}) {
  const [currentTitle, setTitle] = useState(title);
  const [currentVersion, setVersion] = useState(version);
  const [rows, setRows] = useState(sections);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState('');
  const editable = status === 'DRAFT' || status === 'IN_REVIEW';

  async function save() {
    const result = await saveSummary(id, { title: currentTitle, version: currentVersion, sections: rows });
    if (result.error) setError(result.error);
    else if (result.version !== undefined) {
      setVersion(result.version);
      setError('');
    }
    return result;
  }

  return (
    <div className="stack">
      {error ? <p className="error">{error}</p> : null}
      <label>
        Title
        <input value={currentTitle} onChange={(event) => setTitle(event.target.value)} disabled={!editable} />
      </label>
      {rows.map((row, index) => (
        <div key={index} className="stack section-block">
          <input
            value={row.heading}
            disabled={!editable}
            onChange={(event) => update(index, { ...row, heading: event.target.value })}
          />
          <textarea
            value={row.body}
            disabled={!editable}
            onChange={(event) => update(index, { ...row, body: event.target.value })}
          />
        </div>
      ))}
      {editable ? (
        <div className="row">
          <button type="button" onClick={() => setRows([...rows, { heading: '', body: '' }])} disabled={pending !== ''}>Add section</button>
          <button type="button" onClick={() => void run('save', save)} disabled={pending !== ''} aria-busy={pending === 'save'}>Save</button>
          {status === 'DRAFT' ? <button type="button" onClick={() => void run('submit', () => submitSummary(id, currentVersion))} disabled={pending !== ''} aria-busy={pending === 'submit'}>Submit</button> : null}
          {status === 'IN_REVIEW' ? <button type="button" onClick={() => void run('publish', () => publishSummary(id, currentVersion))} disabled={pending !== ''} aria-busy={pending === 'publish'}>Publish</button> : null}
        </div>
      ) : null}
      {status === 'IN_REVIEW' ? (
        <div className="row">
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="What should change?" />
          <button type="button" className="secondary" onClick={() => void run('back', () => sendBackSummary(id, currentVersion, note))} disabled={pending !== ''} aria-busy={pending === 'back'}>
            Send back
          </button>
        </div>
      ) : null}
      {status === 'PUBLISHED' ? (
        <button type="button" className="secondary" onClick={() => void run('archive', () => archiveSummary(id, currentVersion))} disabled={pending !== ''} aria-busy={pending === 'archive'}>
          Archive
        </button>
      ) : null}
    </div>
  );

  function update(index: number, next: SectionText) {
    setRows(rows.map((row, rowIndex) => (rowIndex === index ? next : row)));
  }

  async function run(name: string, action: () => Promise<{ error?: string } | void>) {
    setPending(name);
    try {
      const result = await action();
      if (result && 'error' in result && result.error) setError(result.error);
    } finally {
      setPending('');
    }
  }
}
