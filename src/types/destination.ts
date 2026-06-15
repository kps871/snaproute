export type DestinationType = 'local' | 'google_drive' | 'onedrive' | 'icloud';

export interface LocalConfig {
  albumName: string;
}

export interface CloudConfig {
  provider: 'google_drive' | 'onedrive' | 'icloud';
  accountId: string;
  folderId: string;
  folderPath: string;
}

export interface Destination {
  id: string;
  name: string;
  type: DestinationType;
  color: string;
  icon: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  local?: LocalConfig;
  cloud?: CloudConfig;
}
