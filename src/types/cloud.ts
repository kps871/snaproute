export type CloudProvider = 'google_drive' | 'onedrive' | 'icloud';

export interface ConnectedAccount {
  id: string;
  provider: CloudProvider;
  email: string;
  displayName: string;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: string;
  connectedAt: string;
}

export interface CloudFolder {
  id: string;
  name: string;
  parentId: string | null;
  path: string;
}
