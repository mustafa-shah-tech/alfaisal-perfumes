// Run from the trusted Cloud Shell directory with firebase-admin installed.
// Uses Application Default Credentials. Never run from the browser.
// CommonJS is intentional for the standalone Cloud Shell command.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { initializeApp } = require('firebase-admin/app');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getFirestore } = require('firebase-admin/firestore');
const projectId = 'alfaisal-perfumes';
if (process.argv[2] !== '--initialize' || process.argv[3] !== projectId) {
  console.error('Usage: node initialize.cjs --initialize alfaisal-perfumes');
  process.exit(1);
}
initializeApp({ projectId });
const db = getFirestore();
const records = [
  ['settings/general', {
    businessName: 'Alfaisal Perfumes',
    logo: { type: 'text', text: 'ALFAISAL', imageUrl: '' },
    tagline: 'Your Name. Your Scent. Your Perfume Brand.',
    subHeadline: 'Explore custom private-label perfume manufacturing.',
    favicon: '', phone: '', whatsapp: '', email: '',
    whatsappMessage: 'Hello! I am interested in custom perfume manufacturing.',
    address: '', socialLinks: {}, footerText: '© Alfaisal Perfumes. All rights reserved.'
  }],
  ['theme/colors', { background: '#FAF7F2', surface: '#EFE8DC', primaryText: '#1A1A1A', secondaryText: '#6B6459', accent: '#B08D57', accentDark: '#8F6F3E', darkBg: '#14110F', borders: '#E3DACB' }],
  ['homeContent/main', {
    heroTitle: 'Your Name. Your Scent. Your Perfume Brand.',
    heroSubtitle: 'Explore custom private-label perfume manufacturing.',
    heroImage: '', heroCtaText: 'Contact Us', heroSecondaryCtaText: 'See How It Works',
    trustStrip: [], whatWeDoTitle: 'Private-Label Perfumes', whatWeDoText: 'Discuss your fragrance and branding requirements with Alfaisal Perfumes.',
    whyChooseTitle: 'About Our Services', whyChooseItems: [],
    ctaTitle: 'Discuss Your Perfume Brand', ctaText: 'Contact us to discuss your requirements.',
    sectionVisibility: { trustStrip: false, whatWeDo: true, process: false, featuredFragrances: false, whyChoose: false, portfolio: false, testimonials: false, cta: true }
  }],
  ['services/main', { title: 'Private-Label Perfume Services', intro: 'Contact Alfaisal Perfumes to discuss your brand requirements.', included: [], sections: [], ctaText: 'Contact Us', ctaDescription: 'Discuss your requirements.' }],
  ['about/main', { title: 'About Alfaisal Perfumes', story: 'Alfaisal Perfumes is a private-label perfume brand. Contact us for business details.', mission: '', values: [], locationText: '', images: [] }]
];
async function main() {
  const created = await db.runTransaction(async tx => {
    const refs = records.map(([path]) => db.doc(path));
    const snapshots = await tx.getAll(...refs);
    let count = 0;
    snapshots.forEach((snap, i) => {
      if (!snap.exists) { tx.create(refs[i], records[i][1]); count++; }
    });
    return count;
  });
  console.log('Initialization complete. Created:', created, 'Existing records preserved:', records.length-created);
  console.log('Add approved business information, products, legal policies and photos before launch.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
