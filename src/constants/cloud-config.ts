// IMPORTANT: Replace these with your actual OAuth client IDs.
// Google: Create at https://console.cloud.google.com/apis/credentials
//   - Application type: iOS
//   - Bundle ID: com.snaproute.app
// Microsoft: Register at https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps
//   - Redirect URI: com.snaproute.app://oauth
//   - Platform: Mobile and desktop applications

export const GOOGLE_CLIENT_ID = 'REPLACE_WITH_GOOGLE_CLIENT_ID';
export const MICROSOFT_CLIENT_ID = 'REPLACE_WITH_MICROSOFT_CLIENT_ID';

export const GOOGLE_CONFIG = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
  scopes: [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile',
  ],
};

export const MICROSOFT_CONFIG = {
  authorizationEndpoint:
    'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenEndpoint:
    'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scopes: ['Files.ReadWrite', 'User.Read', 'offline_access'],
};
