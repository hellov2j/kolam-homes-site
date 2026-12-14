// Project data. Copy is taken from the live source site, lightly tidied; specs are as published there.
// Ongoing projects get their own page (`page: true`). Completed ones are shown in lists only, as on the source.
import media from './media.js'

export const imageSrc = (name, w = 2560) => `/media/img/${name}@${w}.webp`
export const imageSize = (name) => media[name] ?? [1280, 853]

const AMENITIES = [
  'Gypsum false ceiling in living areas',
  'Piped gas from the ground floor to the kitchen',
  'Modular switches: Legrand, Anchor or equivalent',
  'Sanitary ware and faucets: Jaguar or equivalent',
  'UPVC windows',
  'ABS doors for toilets',
  'Special elevation features',
  'Four-passenger auto-door lift',
  'Access control',
  'LED lights in common areas',
  'CCTV cameras',
  'M.S. railing for the staircase and M.S. main gate',
]

export const projects = [
  // —— residential, ongoing
  {
    slug: 'villa-49', name: 'Villa 49', area: 'Kattupakkam', category: 'residential', status: 'ongoing', page: true,
    cover: 'katupakkam-wide', portrait: 'katupakkam-tall', film: 'daynight',
    blurb: 'Contemporary design that works hard: a triplex villament and two apartments, planned for comfort and quiet.',
    specs: [
      ['Building', 'Stilt + 3 floors · 5,646 sq ft'],
      ['Villament', '3,096 sq ft · 3 BHK triplex with internal lift and private terrace'],
      ['Apartments', '850 sq ft · 2 BHK'],
      ['Homes', '4 in total'],
    ],
    brochure: '/media/brochure/villa-49.pdf', amenities: AMENITIES, keyMap: 'kat-keymap',
    plans: [
      { label: 'Ground floor', img: 'kat-plan-1' }, { label: 'First floor', img: 'kat-plan-2' },
      { label: 'Second floor', img: 'kat-plan-3' }, { label: 'Third floor', img: 'kat-plan-4' },
    ],
    gallery: [
      { label: 'Living room', img: 'kat-gallery-2' }, { label: 'Kitchen', img: 'kat-gallery-1' },
      { label: 'Dining', img: 'kat-gallery-3' }, { label: 'Bedroom', img: 'kat-gallery-5' },
      { label: 'Wardrobe', img: 'kat-gallery-6' }, { label: 'Bathroom', img: 'kat-gallery-4' },
    ],
  },
  {
    slug: 'serene', name: 'Serene', area: 'Anna Nagar', category: 'residential', status: 'ongoing', page: true,
    cover: 'anna-front', portrait: 'anna-front-tall', video: 'anna',
    blurb: 'Modern brick architecture with practical planning: spacious interiors in a calm, tree-lined street.',
    specs: [
      ['Building', 'Stilt + 3 floors · 6,627 sq ft'],
      ['Duplex', '2,258 sq ft · 4 BHK duplex apartment with internal lift'],
      ['Apartments', '1,080 sq ft · 2 BHK'],
      ['Homes', '5 in total'],
    ],
    brochure: '/media/brochure/serene-3bhk.pdf', amenities: AMENITIES, keyMap: 'anna-keymap',
    plans: [{ label: 'Typical floor', img: 'anna-plan-1' }],
    gallery: [
      { label: 'Kitchen', img: 'anna-gallery-3' }, { label: 'Dining', img: 'anna-gallery-4' },
      { label: 'Master bedroom', img: 'anna-gallery-6' }, { label: 'Guest room', img: 'anna-gallery-2' },
      { label: 'Kids’ bedroom', img: 'anna-gallery-1' }, { label: 'Kids’ bedroom', img: 'anna-gallery-5' },
    ],
  },
  {
    slug: 'sasthiri-street', name: 'Sasthiri Street', area: 'Ambattur', category: 'residential', status: 'ongoing', page: true,
    blurb: 'Modern design for practical living: spacious interiors and a peaceful setting, balancing comfort with everyday convenience.',
    specs: [
      ['Building', 'Stilt + 3 floors'],
      ['Apartments', '2 and 4 bedroom premium duplexes · 1,008 and 2,205 sq ft'],
      ['Homes', '9 in total'],
    ],
    amenities: AMENITIES,
  },
  {
    slug: 'besant-nagar', name: 'Besant Nagar', area: 'Besant Nagar', category: 'residential', status: 'ongoing', page: true,
    blurb: 'Elegant design with a coastal ease: airy interiors a few streets from the sea.',
    specs: [
      ['Building', 'Stilt + 5 floors · 10,400 sq ft'],
      ['Suites', '2,630 sq ft · 1.5 BHK suite-style, two per floor'],
      ['Apartments', '725 sq ft · 2 BHK'],
      ['Homes', '7 in total'],
    ],
    amenities: AMENITIES,
  },
  // —— commercial, ongoing
  {
    slug: 'peters-road', name: 'Peters Road', area: 'Royapettah', category: 'commercial', status: 'ongoing', page: true,
    cover: 'royapettah',
    blurb: 'Compact offices on one of central Chennai’s busiest roads, planned for small firms that want a front door of their own.',
    specs: [
      ['Building', 'Basement + ground + 2 floors · 11,440 sq ft'],
      ['Offices', '250–350 sq ft compact office spaces'],
      ['Units', '39 in total'],
    ],
  },
  // —— residential, completed
  { slug: 'al-block', name: 'AL Block', area: 'Anna Nagar', category: 'residential', status: 'completed', cover: 'alblock',
    blurb: 'Contemporary style with city convenience: spacious interiors in a well-connected block.' },
  { slug: 't-block-villa', name: 'T Block Villa', area: 'Anna Nagar', category: 'residential', status: 'completed', cover: 't-block',
    blurb: 'A villa project set behind old trees, with generous rooms and a quiet street front.' },
  { slug: 'mgr-road', name: 'M.G.R Road', area: 'Besant Nagar', category: 'residential', status: 'completed', cover: 'besant-nagar',
    blurb: 'Elegance with coastal charm: airy interiors and calm surroundings near the beach.' },
  { slug: 'gill-nagar', name: 'Gill Nagar', area: 'Choolaimedu', category: 'residential', status: 'completed', cover: 'gill-nagar',
    blurb: 'Modern elegance with everyday comfort, in a peaceful neighbourhood.' },
  { slug: 'perungudi', name: 'Perungudi', area: 'OMR', category: 'residential', status: 'completed', cover: 'perungudi',
    blurb: 'Contemporary design with tranquil surroundings, made for relaxed living.' },
  { slug: 'v-block', name: 'V Block', area: 'Anna Nagar', category: 'residential', status: 'completed', cover: 'v-block',
    blurb: 'Modern design and serene living, close to everything the city offers.' },
  { slug: 'z-block', name: 'Z Block', area: 'Anna Nagar', category: 'residential', status: 'completed', cover: 'z-block',
    blurb: 'Spacious interiors and a calm setting, built with Jaya Signatures Pvt Ltd.' },
  { slug: 'w-block', name: 'W Block', area: 'Anna Nagar', category: 'residential', status: 'completed', cover: 'w-block',
    blurb: 'Contemporary style and calm, spacious homes for modern city life.' },
  // —— commercial, completed
  { slug: 'village-road', name: 'Village Road', area: 'Nungambakkam', category: 'commercial', status: 'completed', cover: 'nun',
    blurb: 'Glass-fronted offices above street retail.' },
  { slug: 'mahalingapuram', name: 'Mahalingapuram', area: 'Nungambakkam', category: 'commercial', status: 'completed', cover: 'maha',
    blurb: 'Retail floors and a showroom front on a main road.' },
  { slug: 'cenotaph-road', name: 'Cenotaph Road', area: 'Teynampet', category: 'commercial', status: 'completed', cover: 'cent',
    blurb: 'A glazed office building with ground-floor showrooms.' },
  { slug: 'mandaveli', name: 'Mandaveli', area: 'Mandaveli', category: 'commercial', status: 'completed', cover: 'man',
    blurb: 'Bank and retail frontage with offices above.' },
]

export const getProject = (slug) => projects.find(p => p.slug === slug && p.page)
export const byCategory = (category, status) => projects.filter(p => p.category === category && (!status || p.status === status))
export const ongoing = () => projects.filter(p => p.status === 'ongoing')
export const nextProject = (slug) => { const list = ongoing(); const i = list.findIndex(p => p.slug === slug); return list[(i + 1) % list.length] }
