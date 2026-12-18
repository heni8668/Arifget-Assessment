export interface SeedUser {
  email: string;
  fullName: string;
}

/** The first entry is the public client demo account. */
export const clients: SeedUser[] = [
  { email: 'client@demo.example.com', fullName: 'Hana Desta' },
  { email: 'mikias.tefera@demo.example.com', fullName: 'Mikias Tefera' },
  { email: 'saron.abebe@demo.example.com', fullName: 'Saron Abebe' },
  { email: 'eyob.negash@demo.example.com', fullName: 'Eyob Negash' },
  { email: 'tsion.kassa@demo.example.com', fullName: 'Tsion Kassa' },
  { email: 'robel.yilma@demo.example.com', fullName: 'Robel Yilma' },
];

export const admin: SeedUser = { email: 'admin@demo.example.com', fullName: 'Demo Admin' };

/** Shared by every seeded account. Public on purpose: this is a demo. */
export const DEMO_PASSWORD = 'Demo@12345';
