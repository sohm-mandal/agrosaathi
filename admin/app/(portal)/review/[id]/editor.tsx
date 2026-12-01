'use client';

import { useState, type ReactNode } from 'react';

import { Icon } from '../../../../components/icons';
import { archiveSummary, publishSummary, saveSummary, sendBackSummary, submitSummary } from '../../../../lib/actions';
import type { SectionText } from '../../../../lib/types';

export function SummaryEditor({
  id,
  title,
  version,
  status,
  sections,
  placement,
}: {
  id: string;
  title: string;
  version: number;
  status: string;
  sections: SectionText[];
  placement: ReactNode;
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
    <div className="editor">
      <div className="stack">
        {error ? <p className="error">{error}</p> : null}
        <section className="panel stack">
          <label>
            Title
            <input value={currentTitle} onChange={(event) => setTitle(event.target.value)} disabled={!editable} />
          </label>
        </section>
        {rows.map((row, index) => (
          <section key={index} className="panel stack section-block">
            <span className="section-index">Section {index + 1}</span>
            <input
              aria-label={`Section ${index + 1} heading`}
              placeholder="Heading"
              value={row.heading}
              disabled={!editable}
              onChange={(event) => update(index, { ...row, heading: event.target.value })}
            />
            <textarea
              aria-label={`Section ${index + 1} text`}
              placeholder="What the farmer should know"
              value={row.body}
              disabled={!editable}
              onChange={(event) => update(index, { ...row, body: event.target.value })}
            />
          </section>
        ))}
        {editable ? (
          <button
            type="button"
            className="secondary dashed"
            onClick={() => setRows([...rows, { heading: '', body: '' }])}
            disabled={pending !== ''}
          >
            <Icon name="plus" size={16} />
            Add section
          </button>
        ) : null}
      </div>

      <aside className="editor-side">
        <section className="panel stack">
          <h2>Actions</h2>
          {editable ? (
            <>
              <button type="button" className="secondary" onClick={() => void run('save', save)} disabled={pending !== ''} aria-busy={pending === 'save'}>
                Save changes
              </button>
              {status === 'DRAFT' ? (
                <button type="button" onClick={() => void run('submit', () => submitSummary(id, currentVersion))} disabled={pending !== ''} aria-busy={pending === 'submit'}>
                  Submit for review
                </button>
              ) : null}
              {status === 'IN_REVIEW' ? (
                <button type="button" onClick={() => void run('publish', () => publishSummary(id, currentVersion))} disabled={pending !== ''} aria-busy={pending === 'publish'}>
                  <Icon name="check" size={16} />
                  Publish
                </button>
              ) : null}
            </>
          ) : null}
          {status === 'IN_REVIEW' ? (
            <div className="stack send-back">
              <label>
                Send back with a note
                <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="What should change?" />
              </label>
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
          {!editable && status !== 'PUBLISHED' ? <p className="muted">This summary can no longer be changed.</p> : null}
        </section>
        {placement}
      </aside>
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
