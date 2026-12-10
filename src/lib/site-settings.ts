import type { SiteSettings } from '@/types';

export const DEFAULT_SETTINGS: SiteSettings = {
  businessName: 'Alfaisal Perfumes',
  logo: {
    type: 'text',
    text: 'AL-FAISAL',
    imageUrl: '',
  },
  tagline: 'Your Name. Your Scent. Your Perfume Brand.',
  subHeadline: 'We build your perfume business, from the first fragrance to the finished bottle.',
  favicon: '',
  phone: '',
  whatsapp: '923478416672',
  whatsappMessage: 'Hello! I am interested in creating a custom perfume brand with Alfaisal Perfumes.',
  email: '',
  address: 'Malakand, Khyber Pakhtunkhwa (KPK), Pakistan',
  socialLinks: { tiktok: 'https://www.tiktok.com/@alfaisal_perfumes1' },
  footerText: '© Alfaisal Perfumes. All rights reserved.',
};

export function mergeSiteSettings(data: Partial<SiteSettings> | null): SiteSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...data,
    logo: { ...DEFAULT_SETTINGS.logo, ...data?.logo },
    socialLinks: { ...DEFAULT_SETTINGS.socialLinks, ...data?.socialLinks },
  };
}
