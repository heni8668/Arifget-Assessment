export type Role = 'client' | 'freelancer' | 'admin';

/** The authenticated caller, as attached to req.user. */
export interface Viewer {
  id: string;
  role: Role;
}
