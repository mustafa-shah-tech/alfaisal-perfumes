// ============================================================
// Constants
// ============================================================

// Alternate taglines (kept as reference, editable from admin)
// "Your Brand. Our Craft."
// "From Idea to Signature Scent."

export const FRAGRANCE_FAMILIES = [
  'Floral',
  'Woody',
  'Oriental',
  'Fresh',
  'Citrus',
  'Musk',
  'Aquatic',
  'Spicy',
  'Gourmand',
] as const;

export const FRAGRANCE_GENDERS = ['Men', 'Women', 'Unisex'] as const;

export const INQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'Won', 'Closed'] as const;
export const INQUIRY_NOTES_MAX_LENGTH = 4000;

export const QUANTITY_RANGES = [
  '50 - 100 units',
  '100 - 250 units',
  '250 - 500 units',
  '500 - 1,000 units',
  '1,000 - 5,000 units',
  '5,000+ units',
  'Not sure yet',
] as const;

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Fragrances', href: '/fragrances' },
  { label: 'Packaging', href: '/packaging' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
] as const;

export const ADMIN_NAV_LINKS = [
  { label: 'Dashboard', href: '/atelier', icon: 'LayoutDashboard' },
  { label: 'Inquiries', href: '/atelier/inquiries', icon: 'Inbox' },
  { label: 'Site Settings', href: '/atelier/settings', icon: 'Settings' },
  { label: 'Theme', href: '/atelier/theme', icon: 'Palette' },
  { label: 'Home Page', href: '/atelier/home-content', icon: 'Home' },
  { label: 'Fragrances', href: '/atelier/fragrances', icon: 'Droplets' },
  { label: 'Services', href: '/atelier/services', icon: 'Briefcase' },
  { label: 'Packaging', href: '/atelier/packaging', icon: 'Package' },
  { label: 'Portfolio', href: '/atelier/portfolio', icon: 'FolderOpen' },
  { label: 'Testimonials', href: '/atelier/testimonials', icon: 'MessageSquare' },
  { label: 'About Page', href: '/atelier/about', icon: 'Info' },
  { label: 'FAQ', href: '/atelier/faq', icon: 'HelpCircle' },
  { label: 'SEO', href: '/atelier/seo', icon: 'Search' },
  { label: 'Media Library', href: '/atelier/media', icon: 'Image' },
  { label: 'Security', href: '/atelier/security', icon: 'Shield' },
  { label: 'Legal Pages', href: '/atelier/legal', icon: 'FileText' },
] as const;
