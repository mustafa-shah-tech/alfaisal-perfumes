'use client';

import { useState, useEffect } from 'react';
import type { SiteSettings } from '@/types';
import { getSettings } from '@/lib/firestore';

import { DEFAULT_SETTINGS, mergeSiteSettings } from '@/lib/site-settings';

export { DEFAULT_SETTINGS } from '@/lib/site-settings';

export function useSettings(initialSettings?: SiteSettings) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (initialSettings) return;

    let isMounted = true;
    async function fetchSettings() {
      try {
        const data = await getSettings();
        if (data && isMounted) {
          setSettings(mergeSiteSettings(data));
        }
      } catch (err) {
        console.warn('Could not fetch settings from Firestore, using defaults:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchSettings();
    return () => {
      isMounted = false;
    };
  }, [initialSettings]);

  return {
    settings: initialSettings ?? settings,
    loading: !initialSettings && loading,
    setSettings,
  };
}
