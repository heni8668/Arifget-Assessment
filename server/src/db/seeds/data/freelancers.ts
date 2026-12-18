export interface SeedService {
  title: string;
  description: string;
  price: number;
  deliveryDays: number;
}

export interface SeedFreelancer {
  email: string;
  fullName: string;
  slug: string;
  title: string;
  bio: string;
  avatarUrl: string;
  location: string;
  hourlyRate: number;
  isAvailable: boolean;
  languages: string[];
  categorySlug: string;
  skills: string[];
  services: SeedService[];
  /** How many reviews to generate (2–4). */
  reviewCount: number;
}

const portrait = (gender: 'men' | 'women', n: number) =>
  `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;

/** All people below are invented. The first entry is the public freelancer demo account. */
export const freelancers: SeedFreelancer[] = [
  {
    email: 'freelancer@demo.example.com',
    fullName: 'Abebe Kebede',
    slug: 'abebe-kebede',
    title: 'Full-Stack Developer',
    bio: 'I build fast, secure web applications with React and Node.js. Over six years I have shipped marketplaces, booking systems and internal tools for startups and NGOs across East Africa. I care about clean architecture, automated tests and clear communication.',
    avatarUrl: portrait('men', 32),
    location: 'Addis Ababa, Ethiopia',
    hourlyRate: 1500,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'development',
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'],
    services: [
      { title: 'Full-stack web application (MVP)', description: 'A production-ready React + Node.js app with authentication, database and deployment.', price: 85000, deliveryDays: 30 },
      { title: 'REST API development', description: 'A documented, tested Express API backed by PostgreSQL.', price: 35000, deliveryDays: 14 },
      { title: 'Code review and performance audit', description: 'An in-depth review of your codebase with a prioritised list of fixes.', price: 9000, deliveryDays: 3 },
    ],
    reviewCount: 4,
  },
  {
    email: 'selamawit.girma@demo.example.com',
    fullName: 'Selamawit Girma',
    slug: 'selamawit-girma',
    title: 'UI/UX Designer',
    bio: 'Product designer focused on simple, accessible interfaces. I run user interviews, turn insights into wireframes and deliver polished Figma design systems that developers love to build from.',
    avatarUrl: portrait('women', 44),
    location: 'Addis Ababa, Ethiopia',
    hourlyRate: 1200,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'design',
    skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping', 'Design Systems'],
    services: [
      { title: 'Mobile app UI design (10 screens)', description: 'High-fidelity Figma screens with a reusable component library.', price: 30000, deliveryDays: 10 },
      { title: 'UX audit of your website', description: 'Heuristic review with annotated recommendations.', price: 12000, deliveryDays: 5 },
    ],
    reviewCount: 3,
  },
  {
    email: 'dawit.tadesse@demo.example.com',
    fullName: 'Dawit Tadesse',
    slug: 'dawit-tadesse',
    title: 'Mobile App Developer',
    bio: 'Flutter developer building cross-platform apps for Android and iOS. I have published fintech, delivery and e-learning apps used by thousands of people in Ethiopia.',
    avatarUrl: portrait('men', 45),
    location: 'Bahir Dar, Ethiopia',
    hourlyRate: 1400,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'development',
    skills: ['Flutter', 'Dart', 'Firebase', 'Kotlin', 'REST APIs'],
    services: [
      { title: 'Cross-platform Flutter app', description: 'Android and iOS app from design to store submission.', price: 95000, deliveryDays: 40 },
      { title: 'Fix bugs in your Flutter app', description: 'Diagnose and fix up to five issues.', price: 8000, deliveryDays: 3 },
    ],
    reviewCount: 3,
  },
  {
    email: 'meron.alemayehu@demo.example.com',
    fullName: 'Meron Alemayehu',
    slug: 'meron-alemayehu',
    title: 'Content Writer & Copywriter',
    bio: 'Bilingual writer crafting persuasive copy in English and Amharic. Websites, blogs, product descriptions and newsletters that sound human and rank well.',
    avatarUrl: portrait('women', 65),
    location: 'Hawassa, Ethiopia',
    hourlyRate: 600,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'writing',
    skills: ['Copywriting', 'SEO Writing', 'Blogging', 'Editing', 'Amharic'],
    services: [
      { title: 'SEO blog article (1,500 words)', description: 'Researched, keyword-optimised article ready to publish.', price: 3500, deliveryDays: 4 },
      { title: 'Website copy (5 pages)', description: 'Clear, conversion-focused copy for your key pages.', price: 12000, deliveryDays: 7 },
    ],
    reviewCount: 2,
  },
  {
    email: 'yonas.bekele@demo.example.com',
    fullName: 'Yonas Bekele',
    slug: 'yonas-bekele',
    title: 'Digital Marketing Specialist',
    bio: 'I help local businesses grow online with SEO, paid ads and data-driven campaigns. Certified in Google Ads and Analytics.',
    avatarUrl: portrait('men', 22),
    location: 'Adama, Ethiopia',
    hourlyRate: 800,
    isAvailable: false,
    languages: ['Afaan Oromo', 'Amharic', 'English'],
    categorySlug: 'marketing',
    skills: ['SEO', 'Google Ads', 'Social Media Marketing', 'Analytics', 'Email Marketing'],
    services: [
      { title: 'Google Ads campaign setup', description: 'Keyword research, ad copy and conversion tracking.', price: 10000, deliveryDays: 5 },
      { title: 'Monthly SEO package', description: 'On-page fixes, content plan and a monthly report.', price: 18000, deliveryDays: 30 },
    ],
    reviewCount: 3,
  },
  {
    email: 'hiwot.mengistu@demo.example.com',
    fullName: 'Hiwot Mengistu',
    slug: 'hiwot-mengistu',
    title: 'Video Editor & Motion Designer',
    bio: 'Storytelling through video. I edit YouTube content, commercials and event films, and add motion graphics that make brands stand out.',
    avatarUrl: portrait('women', 12),
    location: 'Addis Ababa, Ethiopia',
    hourlyRate: 1000,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'video',
    skills: ['Premiere Pro', 'After Effects', 'Motion Graphics', 'Color Grading', 'YouTube'],
    services: [
      { title: 'YouTube video edit (up to 15 min)', description: 'Cuts, captions, music and colour correction.', price: 5000, deliveryDays: 3 },
      { title: 'Animated logo intro', description: 'A 5–10 second animated logo reveal.', price: 6500, deliveryDays: 4 },
    ],
    reviewCount: 3,
  },
  {
    email: 'kidus.haile@demo.example.com',
    fullName: 'Kidus Haile',
    slug: 'kidus-haile',
    title: 'Amharic–English Translator',
    bio: 'Certified translator with eight years of experience in legal, medical and technical documents. Accurate, confidential and always on time.',
    avatarUrl: portrait('men', 67),
    location: 'Gondar, Ethiopia',
    hourlyRate: 500,
    isAvailable: true,
    languages: ['Amharic', 'English', 'Tigrinya'],
    categorySlug: 'translation',
    skills: ['Translation', 'Amharic', 'English', 'Tigrinya', 'Localization'],
    services: [
      { title: 'Document translation (per 1,000 words)', description: 'Amharic ⇄ English translation with proofreading.', price: 1800, deliveryDays: 2 },
      { title: 'App or website localisation', description: 'Translate and adapt your product strings for Ethiopian users.', price: 9000, deliveryDays: 6 },
    ],
    reviewCount: 2,
  },
  {
    email: 'bethlehem.assefa@demo.example.com',
    fullName: 'Bethlehem Assefa',
    slug: 'bethlehem-assefa',
    title: 'Data Analyst',
    bio: 'I turn messy spreadsheets into clear dashboards and decisions. Python, SQL and Power BI for NGOs, banks and growing companies.',
    avatarUrl: portrait('women', 30),
    location: 'Addis Ababa, Ethiopia',
    hourlyRate: 1300,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'data',
    skills: ['Python', 'SQL', 'Power BI', 'Excel', 'Data Visualization'],
    services: [
      { title: 'Interactive Power BI dashboard', description: 'Connect your data and get a dashboard your team will use.', price: 22000, deliveryDays: 8 },
      { title: 'Data cleaning and analysis report', description: 'Clean your dataset and summarise the key findings.', price: 9500, deliveryDays: 4 },
    ],
    reviewCount: 4,
  },
  {
    email: 'natnael.worku@demo.example.com',
    fullName: 'Natnael Worku',
    slug: 'natnael-worku',
    title: 'Backend Engineer',
    bio: 'Backend engineer specialising in scalable APIs, payments integration and cloud infrastructure on AWS. I have integrated Telebirr and Chapa for several local platforms.',
    avatarUrl: portrait('men', 76),
    location: 'Mekelle, Ethiopia',
    hourlyRate: 1600,
    isAvailable: true,
    languages: ['Tigrinya', 'Amharic', 'English'],
    categorySlug: 'development',
    skills: ['Node.js', 'Python', 'PostgreSQL', 'AWS', 'Microservices'],
    services: [
      { title: 'Payment gateway integration', description: 'Integrate a local payment provider into your app, with webhooks and tests.', price: 25000, deliveryDays: 7 },
      { title: 'Cloud deployment on AWS', description: 'Containerised deployment with CI/CD and monitoring.', price: 30000, deliveryDays: 10 },
    ],
    reviewCount: 3,
  },
  {
    email: 'rahel.tesfaye@demo.example.com',
    fullName: 'Rahel Tesfaye',
    slug: 'rahel-tesfaye',
    title: 'Brand & Logo Designer',
    bio: 'Brand identity designer helping businesses look as good as they are. Logos, colour palettes and brand guidelines rooted in Ethiopian visual culture.',
    avatarUrl: portrait('women', 52),
    location: 'Dire Dawa, Ethiopia',
    hourlyRate: 900,
    isAvailable: true,
    languages: ['Amharic', 'English', 'Afaan Oromo'],
    categorySlug: 'design',
    skills: ['Logo Design', 'Branding', 'Illustrator', 'Photoshop', 'Typography'],
    services: [
      { title: 'Logo design (3 concepts)', description: 'Three original concepts and two rounds of revisions.', price: 7000, deliveryDays: 5 },
      { title: 'Complete brand identity kit', description: 'Logo, colours, typography and a brand guideline PDF.', price: 20000, deliveryDays: 12 },
    ],
    reviewCount: 3,
  },
  {
    email: 'samuel.getachew@demo.example.com',
    fullName: 'Samuel Getachew',
    slug: 'samuel-getachew',
    title: 'Virtual Assistant',
    bio: 'Organised and dependable virtual assistant. I manage inboxes, calendars, data entry and customer support so you can focus on growing your business.',
    avatarUrl: portrait('men', 11),
    location: 'Hawassa, Ethiopia',
    hourlyRate: 400,
    isAvailable: false,
    languages: ['Amharic', 'English'],
    categorySlug: 'admin-support',
    skills: ['Customer Support', 'Data Entry', 'Scheduling', 'Google Workspace', 'Research'],
    services: [
      { title: 'Virtual assistance (20 hours)', description: 'Email, calendar and admin tasks over one week.', price: 7500, deliveryDays: 7 },
      { title: 'Data entry project', description: 'Accurate data entry into spreadsheets or your CRM.', price: 3000, deliveryDays: 3 },
    ],
    reviewCount: 2,
  },
  {
    email: 'liya.mulugeta@demo.example.com',
    fullName: 'Liya Mulugeta',
    slug: 'liya-mulugeta',
    title: 'Social Media Manager',
    bio: 'I grow engaged communities on Instagram, TikTok and Facebook with content calendars, eye-catching posts and honest monthly reporting.',
    avatarUrl: portrait('women', 21),
    location: 'Bahir Dar, Ethiopia',
    hourlyRate: 700,
    isAvailable: true,
    languages: ['Amharic', 'English'],
    categorySlug: 'marketing',
    skills: ['Social Media Marketing', 'Content Strategy', 'Canva', 'Instagram', 'TikTok'],
    services: [
      { title: 'Monthly social media management', description: '12 posts, community replies and a monthly report.', price: 15000, deliveryDays: 30 },
      { title: 'Content calendar (1 month)', description: 'A month of post ideas, captions and hashtags.', price: 4500, deliveryDays: 4 },
    ],
    reviewCount: 2,
  },
];
