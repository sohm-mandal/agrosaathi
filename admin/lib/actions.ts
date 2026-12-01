'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { API_URL, api, errorMessage } from './api';
import type { Placement, SectionText, TitleText } from './types';

export async function sendCode(phone: string): Promise<{ error?: string }> {
  const response = await fetch(`${API_URL}/api/v1/auth/otp/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
  if (!response.ok) return { error: (await errorMessage(response)) };
  return {};
}

export async function verifyCode(phone: string, code: string): Promise<{ error?: string }> {
  const response = await fetch(`${API_URL}/api/v1/auth/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, code }),
  });
  if (!response.ok) return { error: (await errorMessage(response)) };
  const body = (await response.json()) as { token: string };
  (await cookies()).set('agro_admin_token', body.token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect('/');
}

export async function logout() {
  await api('/api/v1/auth/logout', { method: 'POST' }).catch(() => undefined);
  (await cookies()).delete('agro_admin_token');
  redirect('/login');
}

export async function createGuide(formData: FormData): Promise<{ error?: string }> {
  const body = new FormData();
  body.set('code', String(formData.get('code') ?? ''));
  body.set('sourceTitle', String(formData.get('sourceTitle') ?? ''));
  const sourceUrl = String(formData.get('sourceUrl') ?? '');
  if (sourceUrl) body.set('sourceUrl', sourceUrl);
  for (const language of formData.getAll('languages')) body.append('languages', String(language));
  const file = formData.get('file');
  if (file instanceof File) body.set('file', file);
  const response = await api('/api/v1/admin/guides', { method: 'POST', body });
  if (!response.ok) return { error: await errorMessage(response) };
  const created = (await response.json()) as { id: string };
  redirect(`/guides/${created.id}`);
}

export async function regenerate(documentId: string, language: string): Promise<void> {
  const response = await api(`/api/v1/admin/guides/${documentId}/summaries/${language}/regenerate`, { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response));
}

export async function retryJob(jobId: string): Promise<void> {
  const response = await api(`/api/v1/admin/jobs/${jobId}/retry`, { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response));
}

export async function writeByHand(documentId: string, language: string): Promise<void> {
  const response = await api(`/api/v1/admin/guides/${documentId}/summaries/${language}`, { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response));
  const created = (await response.json()) as { id: string };
  redirect(`/review/${created.id}`);
}

export async function saveSummary(
  id: string,
  payload: { title: string; version: number; sections: SectionText[] },
): Promise<{ version?: number; error?: string }> {
  const response = await api(`/api/v1/admin/summaries/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) return { error: await errorMessage(response) };
  const body = (await response.json()) as { version: number };
  return { version: body.version };
}

async function postVersion(path: string, version: number, extra: Record<string, string> = {}) {
  const response = await api(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version, ...extra }),
  });
  if (!response.ok) return { error: await errorMessage(response) };
  redirect('/review');
}

export async function submitSummary(id: string, version: number) {
  return postVersion(`/api/v1/admin/summaries/${id}/submit`, version);
}

export async function publishSummary(id: string, version: number) {
  return postVersion(`/api/v1/admin/summaries/${id}/publish`, version);
}

export async function sendBackSummary(id: string, version: number, note: string) {
  return postVersion(`/api/v1/admin/summaries/${id}/send-back`, version, { note });
}

export async function archiveSummary(id: string, version: number) {
  return postVersion(`/api/v1/admin/summaries/${id}/archive`, version);
}

export async function savePlacement(documentId: string, placement: Placement): Promise<{ error?: string }> {
  const response = await api(`/api/v1/admin/guides/${documentId}/placement`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(placement),
  });
  if (!response.ok) return { error: await errorMessage(response) };
  return {};
}

export async function saveCrop(formData: FormData): Promise<{ error?: string }> {
  const names = namesFrom(formData);
  const id = String(formData.get('id') ?? '');
  const payload = { code: String(formData.get('code') ?? ''), active: formData.get('active') === 'on', names };
  const response = await api(id ? `/api/v1/admin/crops/${id}` : '/api/v1/admin/crops', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(id ? { active: payload.active, names } : { code: payload.code, names }),
  });
  if (!response.ok) return { error: await errorMessage(response) };
  redirect('/crops');
}

export async function saveLanguage(formData: FormData): Promise<{ error?: string }> {
  const code = String(formData.get('code') ?? '');
  const existing = formData.get('existing') === 'yes';
  const payload = {
    code,
    nativeName: String(formData.get('nativeName') ?? ''),
    speechLocale: String(formData.get('speechLocale') ?? ''),
    enabled: formData.get('enabled') === 'on',
  };
  const response = await api(existing ? `/api/v1/admin/languages/${code}` : '/api/v1/admin/languages', {
    method: existing ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(existing ? { nativeName: payload.nativeName, speechLocale: payload.speechLocale, enabled: payload.enabled } : payload),
  });
  if (!response.ok) return { error: await errorMessage(response) };
  redirect('/languages');
}

export async function createVideoLink(formData: FormData): Promise<{ error?: string }> {
  const response = await api('/api/v1/admin/videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: String(formData.get('code') ?? ''),
      expertName: String(formData.get('expertName') ?? ''),
      youtubeUrl: String(formData.get('youtubeUrl') ?? ''),
      titles: titlesFrom(formData),
    }),
  });
  if (!response.ok) return { error: await errorMessage(response) };
  const created = (await response.json()) as { id: string };
  redirect(`/videos/${created.id}`);
}

export async function uploadVideo(formData: FormData): Promise<{ error?: string }> {
  const body = new FormData();
  body.set('code', String(formData.get('code') ?? ''));
  body.set('expertName', String(formData.get('expertName') ?? ''));
  body.set('titles', JSON.stringify(titlesFrom(formData)));
  const file = formData.get('file');
  if (file instanceof File) body.set('file', file);
  const response = await api('/api/v1/admin/videos/upload', { method: 'POST', body });
  if (!response.ok) return { error: await errorMessage(response) };
  const created = (await response.json()) as { id: string };
  redirect(`/videos/${created.id}`);
}

export async function publishVideo(id: string): Promise<void> {
  const response = await api(`/api/v1/admin/videos/${id}/publish`, { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response));
  redirect(`/videos/${id}`);
}

export async function archiveVideo(id: string): Promise<void> {
  const response = await api(`/api/v1/admin/videos/${id}/archive`, { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response));
  redirect('/videos');
}

export async function retryVideo(id: string): Promise<void> {
  const response = await api(`/api/v1/admin/videos/${id}/retry`, { method: 'POST' });
  if (!response.ok) throw new Error(await errorMessage(response));
}

function namesFrom(formData: FormData): Record<string, string> {
  const names: Record<string, string> = {};
  for (const language of ['en', 'hi', 'pa', 'mr']) {
    const value = String(formData.get(`name_${language}`) ?? '').trim();
    if (value) names[language] = value;
  }
  return names;
}

function titlesFrom(formData: FormData): TitleText[] {
  const titles: TitleText[] = [];
  for (const language of ['en', 'hi', 'pa', 'mr']) {
    const title = String(formData.get(`title_${language}`) ?? '').trim();
    if (!title) continue;
    titles.push({ language, title, description: String(formData.get(`description_${language}`) ?? '').trim() });
  }
  return titles;
}
