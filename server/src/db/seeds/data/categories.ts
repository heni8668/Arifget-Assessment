export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  /** lucide-react icon name */
  icon: string;
}

export const categories: SeedCategory[] = [
  { name: 'Development & IT', slug: 'development', description: 'Web, mobile and backend engineering', icon: 'code' },
  { name: 'Design & Creative', slug: 'design', description: 'UI/UX, branding, logos and illustration', icon: 'palette' },
  { name: 'Writing', slug: 'writing', description: 'Copywriting, articles and editing', icon: 'pen-line' },
  { name: 'Sales & Marketing', slug: 'marketing', description: 'SEO, ads and social media growth', icon: 'megaphone' },
  { name: 'Video & Animation', slug: 'video', description: 'Editing, motion graphics and animation', icon: 'clapperboard' },
  { name: 'Translation', slug: 'translation', description: 'Amharic, English, Afaan Oromo and more', icon: 'languages' },
  { name: 'Data & Analytics', slug: 'data', description: 'Dashboards, reporting and data science', icon: 'chart-column' },
  { name: 'Admin Support', slug: 'admin-support', description: 'Virtual assistance and customer support', icon: 'headset' },
];
