import 'server-only';

import { collection, getDocs, getFirestore, query, where, type DocumentData } from 'firebase/firestore/lite';
import { app, isFirebaseConfigured } from '@/lib/firebase';
import { getSettings } from '@/lib/firestore';
import { isAllowedImageUrl } from '@/lib/media-url';
import { mergeSiteSettings } from '@/lib/site-settings';
import type { FragranceDisplay, FAQ, PackagingOption, PortfolioItem } from '@/types';

async function withDeadline<T>(read: Promise<T>, fallback: T, milliseconds: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([read, new Promise<T>(resolve => {
      timer = setTimeout(() => resolve(fallback), milliseconds);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

export async function loadPublicSettings() {
  return mergeSiteSettings(await withDeadline(getSettings(), null, 1500));
}

type PublicCollection = 'fragrances' | 'packagingOptions' | 'portfolio' | 'faqs';

async function readPublished<T>(name: PublicCollection, project: (id: string, data: DocumentData) => T | null): Promise<T[]> {
  if (!isFirebaseConfigured || !app?.name) return [];

  try {
    // The guest client is subject to Firestore Rules. Lite reads from the server on every request.
    const published = query(collection(getFirestore(app), name), where('visible', '==', true));
    const snapshot = await withDeadline(getDocs(published), null, 2500);
    if (!snapshot) {
      console.warn(`Public ${name} read exceeded its deadline.`);
      return [];
    }

    return snapshot.docs.flatMap(document => {
      const data = document.data();
      if (data.visible !== true) return [];
      const record = project(document.id, data);
      return record ? [{ record, order: Number.isFinite(data.sortOrder) ? data.sortOrder : Infinity }] : [];
    }).sort((left, right) => left.order === right.order ? 0 : left.order - right.order)
      .map(({ record }) => record);
  } catch {
    console.warn(`Public ${name} read failed.`);
    return [];
  }
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function imageUrl(value: unknown): string {
  const url = text(value);
  return isAllowedImageUrl(url) ? url : '';
}

export function getPublicFragrances() {
  return readPublished<FragranceDisplay>('fragrances', (id, data) => {
    const name = text(data.name);
    return name ? {
      id, name, description: text(data.description), family: text(data.family), gender: text(data.gender),
      notesTop: text(data.notesTop), notesHeart: text(data.notesHeart), notesBase: text(data.notesBase),
      imageUrl: imageUrl(data.imageUrl),
    } : null;
  });
}

export function getPublicPackaging() {
  return readPublished<Pick<PackagingOption, 'id' | 'title' | 'description' | 'imageUrl'>>('packagingOptions', (id, data) => {
    const title = text(data.title);
    return title ? { id, title, description: text(data.description), imageUrl: imageUrl(data.imageUrl) } : null;
  });
}

export function getPublicPortfolio() {
  return readPublished<Pick<PortfolioItem, 'id' | 'brandName' | 'description' | 'imageUrl'>>('portfolio', (id, data) => {
    const brandName = text(data.brandName);
    return brandName ? { id, brandName, description: text(data.description), imageUrl: imageUrl(data.imageUrl) } : null;
  });
}

export function getPublicFAQs() {
  return readPublished<Pick<FAQ, 'id' | 'question' | 'answer'>>('faqs', (id, data) => {
    const question = text(data.question);
    const answer = text(data.answer);
    return question && answer ? { id, question, answer } : null;
  });
}
