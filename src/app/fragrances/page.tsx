import { placeholderImage } from '@/lib/utils';
import Link from 'next/link';
import PublicLayout from '@/components/layout/PublicLayout';
import { isDesignPreview } from '@/lib/firebase';
import { getPublicFragrances, loadPublicSettings } from '@/lib/public-page-data';
import type { Fragrance } from '@/types';
import FragranceLibrary from './FragranceLibrary';

// Check publication on each request so removed content is not served from a page cache.
export const dynamic = 'force-dynamic';

const SEED_FRAGRANCES: Fragrance[] = [
  {
    id: 'frag-1',
    name: 'Midnight Amber Oud',
    description: 'A regal and hypnotic nocturnal blend of smoky Cambodian agarwood, roasted tonka bean, and molten golden amber. Perfect for prestigious boutique collections.',
    family: 'Woody',
    gender: 'Unisex',
    notesTop: 'Bergamot, Pink Peppercorn, Saffron',
    notesHeart: 'Smoky Oud, Bulgarian Rose, Leather',
    notesBase: 'Golden Amber, Tonka Bean, Cedarwood',
    imageUrl: placeholderImage(400, 530, 'Midnight Amber Oud', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-2',
    name: 'Velvet Jasmine Mist',
    description: 'An ethereal and radiant bouquet of night-blooming white jasmine draped in crystalline neroli, softened by sheer cashmeran and powdery iris.',
    family: 'Floral',
    gender: 'Women',
    notesTop: 'Neroli, Mandarin Blossom, Green Leaves',
    notesHeart: 'Sambac Jasmine, Damask Rose, White Iris',
    notesBase: 'Cashmeran, White Musk, Bourbon Vanilla',
    imageUrl: placeholderImage(400, 530, 'Velvet Jasmine Mist', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-3',
    name: 'Cedar & Black Pepper',
    description: 'A sharply tailored and masculine composition built around crisp Atlas cedarwood, cracked black peppercorn, and earthy vetiver roots.',
    family: 'Woody',
    gender: 'Men',
    notesTop: 'Cracked Black Pepper, Calabrian Bergamot, Cardamom',
    notesHeart: 'Cedar Needle, Clary Sage, Smoked Birch',
    notesBase: 'Atlas Cedarwood, Haitian Vetiver, Patchouli',
    imageUrl: placeholderImage(400, 530, 'Cedar & Black Pepper', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-4',
    name: 'Imperial Saffron Noir',
    description: 'Rich strands of Kashmiri saffron laced over dark plum liqueur, aged oak casks, and velvety tobacco leaves. Warm, opulent, and magnetic.',
    family: 'Oriental',
    gender: 'Unisex',
    notesTop: 'Dark Plum, Wild Saffron, Cinnamon Bark',
    notesHeart: 'Tobacco Flower, Cistus Labdanum, Dry Cacao',
    notesBase: 'Aged Oak, Indonesian Patchouli, Black Vanilla',
    imageUrl: placeholderImage(400, 530, 'Imperial Saffron Noir', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 4,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-5',
    name: 'Citrus Breeze & Vetiver',
    description: 'An invigorating blast of sparkling Amalfi lemon, bitter grapefruit, and iced mineral accord descending into a crisp, clean woody dry-down.',
    family: 'Citrus',
    gender: 'Men',
    notesTop: 'Amalfi Lemon, Bitter Grapefruit, Crisp Mint',
    notesHeart: 'Juniper Berry, Ginger Root, Sea Salt',
    notesBase: 'Haitian Vetiver, Grey Cedar, Dry Amber',
    imageUrl: placeholderImage(400, 530, 'Citrus Breeze & Vetiver', 'bottle'),
    featured: false,
    visible: true,
    sortOrder: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-6',
    name: 'Rose Damascena Royale',
    description: 'A contemporary tribute to legendary Taif and Damask roses, underscored by dew-kissed litchi, pink champagne, and soft white woods.',
    family: 'Floral',
    gender: 'Women',
    notesTop: 'Lychee Fruit, Pink Pepper, Morning Dew',
    notesHeart: 'Damask Rose Petals, Peony, Geranium Leaf',
    notesBase: 'White Sandalwood, Clear Musk, Modern Amber',
    imageUrl: placeholderImage(400, 530, 'Rose Damascena Royale', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 6,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-7',
    name: 'White Musk & Cashmere',
    description: 'Pure tactile comfort in a bottle. Second-skin white musk intertwines with warm cashmere woods, milky sandalwood, and clean linen accord.',
    family: 'Musk',
    gender: 'Unisex',
    notesTop: 'Clean Cotton, Aldehydes, White Pear',
    notesHeart: 'Lily of the Valley, Cashmere Accord, Orris',
    notesBase: 'Skin Musk, Australian Sandalwood, Ambergris',
    imageUrl: placeholderImage(400, 530, 'White Musk & Cashmere', 'bottle'),
    featured: false,
    visible: true,
    sortOrder: 7,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-8',
    name: 'Smoked Vanilla Bourbon',
    description: 'Dark, intoxicating Madagascar vanilla pods steeped in aged bourbon, scorched sugar crystals, and smoldering guaiac wood.',
    family: 'Gourmand',
    gender: 'Unisex',
    notesTop: 'Rum Accord, Bitter Almond, Caramelized Sugar',
    notesHeart: 'Vanilla Orchid, Guaiac Wood, Nutmeg',
    notesBase: 'Bourbon Vanilla Beans, Benzoin, Benzoin Resin',
    imageUrl: placeholderImage(400, 530, 'Smoked Vanilla Bourbon', 'bottle'),
    featured: true,
    visible: true,
    sortOrder: 8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-9',
    name: 'Aegean Mineral Aqua',
    description: 'The sensation of Mediterranean sea salt crystals on sun-warmed skin, mingled with coastal sage, driftwood, and oceanic mineral accords.',
    family: 'Aquatic',
    gender: 'Unisex',
    notesTop: 'Sea Salt, Ozone Accord, Bergamot',
    notesHeart: 'Coastal Sage, Cyclamen, Rosemary',
    notesBase: 'Bleached Driftwood, Oakmoss, Ambergris',
    imageUrl: placeholderImage(400, 530, 'Aegean Mineral Aqua', 'bottle'),
    featured: false,
    visible: true,
    sortOrder: 9,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-10',
    name: 'Silver Sage & Cardamom',
    description: 'A crisp, magnetic aromatic blend designed for the modern gentleman. Clary sage and crushed cardamom pods layered over rich cypress.',
    family: 'Fresh',
    gender: 'Men',
    notesTop: 'Green Cardamom, Mandarin, Violet Leaf',
    notesHeart: 'Clary Sage, Lavender Spike, Cypress',
    notesBase: 'Smoky Vetiver, Leather Accord, White Cedar',
    imageUrl: placeholderImage(400, 530, 'Silver Sage & Cardamom', 'bottle'),
    featured: false,
    visible: true,
    sortOrder: 10,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-11',
    name: 'Golden Sandalwood Blossom',
    description: 'Creamy Mysore sandalwood bathed in sunlit solar notes, orange blossom absolute, and honeyed heliotrope petals.',
    family: 'Oriental',
    gender: 'Women',
    notesTop: 'Solar Accord, Orange Blossom, Apricot Nectar',
    notesHeart: 'Heliotrope, Ylang-Ylang, White Gardenia',
    notesBase: 'Mysore Sandalwood, Golden Resin, Creamy Musk',
    imageUrl: placeholderImage(400, 530, 'Golden Sandalwood Blossom', 'bottle'),
    featured: false,
    visible: true,
    sortOrder: 11,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'frag-12',
    name: 'Sultanate Spice Reserve',
    description: 'A lavish oriental tapestry of royal cloves, black coriander, roasted cumin, and rich amber resins. Full-bodied, intense, and lasting.',
    family: 'Spicy',
    gender: 'Men',
    notesTop: 'Coriander Seed, Blood Orange, Allspice',
    notesHeart: 'Clove Bud, Cumin Seed, Nutmeg, Rose',
    notesBase: 'Rich Frankincense, Benzoin, Dark Amber',
    imageUrl: placeholderImage(400, 530, 'Sultanate Spice Reserve', 'bottle'),
    featured: false,
    visible: true,
    sortOrder: 12,
    createdAt: new Date().toISOString(),
  },
];

export default async function FragrancesPage() {
  const [fragrances, settings] = await Promise.all([
    process.env.NODE_ENV === 'development' && isDesignPreview ? SEED_FRAGRANCES : getPublicFragrances(),
    loadPublicSettings(),
  ]);

  return (
    <PublicLayout initialSettings={settings}>
      <div className="py-10 sm:py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title and Intro */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs font-semibold tracking-[0.25em] text-[var(--color-accent-ink)] uppercase">
            Private Label Olfactory Library
          </span>
          <h1 className="mt-3 brand-page-title font-serif text-primary-text tracking-tight">
            Curated Fragrance Collection
          </h1>
          <span aria-hidden="true" className="brand-divider mx-auto mt-6 mb-6" />
          <p className="text-base text-[var(--color-secondary-text)] leading-relaxed">
            Select from our master formulation archive to brand under your own name. Every scent is formulated with high perfume oil concentration (EDP / EDT) for projection, longevity, and timeless appeal.
          </p>
        </div>

        {fragrances.length > 0 ? (
          <FragranceLibrary fragrances={fragrances} whatsappNumber={settings.whatsapp} />
        ) : (
          <div className="text-center py-12 rounded-2xl border border-[var(--color-borders)] bg-white/60">
            <p className="text-sm text-[var(--color-secondary-text)]">The fragrance library is currently unavailable.</p>
            <Link href="/contact" className="mt-4 inline-block text-sm font-semibold text-[var(--color-accent-ink)] underline">
              Ask about our fragrances
            </Link>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
