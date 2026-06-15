# CLAUDE.md — SnapRoute

## Project Overview

SnapRoute is a mobile camera app that lets users select a destination (local Photos album or cloud storage folder) **before** taking a photo. The photo routes directly to that destination on capture, eliminating the take-then-copy workflow.

**Platform:** iOS first (App Store release), Android second.
**Framework:** React Native with Expo (managed workflow).
**Language:** TypeScript (strict mode, no `any` types).

---

## Tech Stack

### Core

| Dependency | Purpose | Version Constraint |
|---|---|---|
| `expo` | Framework | `~52.x` (latest stable) |
| `expo-camera` | Camera access and capture | latest compatible |
| `expo-media-library` | Save to Photos albums | latest compatible |
| `expo-file-system` | Local file staging before upload | latest compatible |
| `expo-image-picker` | Fallback photo selection from existing library | latest compatible |
| `expo-auth-session` | OAuth2 flows (Google, Microsoft) | latest compatible |
| `expo-secure-store` | Secure token storage (refresh tokens) | latest compatible |
| `expo-background-fetch` | Background upload processing | latest compatible |
| `expo-task-manager` | Background task registration | latest compatible |
| `expo-notifications` | Upload status notifications | latest compatible |
| `@react-navigation/native` | Navigation | `^7.x` |
| `@react-navigation/bottom-tabs` | Tab navigation | `^7.x` |
| `@react-navigation/native-stack` | Stack navigation | `^7.x` |
| `zustand` | State management | `^5.x` |
| `zustand/middleware` | Persist middleware for destination configs | included with zustand |
| `expo-splash-screen` | Splash screen control | latest compatible |
| `expo-haptics` | Tactile feedback on capture | latest compatible |

### Dev Dependencies

| Dependency | Purpose |
|---|---|
| `typescript` | Type safety |
| `@types/react` | React type definitions |
| `eslint` + `@typescript-eslint/*` | Linting |
| `prettier` | Code formatting |
| `jest` + `@testing-library/react-native` | Unit/integration tests |
| `eas-cli` | Expo Application Services (builds + submissions) |

---

## Project Structure

```
snaproute/
├── CLAUDE.md                    # This file — CC reads this on entry
├── app.json                     # Expo config (name, slug, icons, permissions)
├── eas.json                     # EAS Build profiles (dev, preview, production)
├── tsconfig.json                # TypeScript config (strict: true)
├── babel.config.js              # Babel config for Expo
├── package.json
├── App.tsx                      # Root — providers, navigation container
├── src/
│   ├── navigation/
│   │   └── RootNavigator.tsx    # Tab navigator + stack navigators
│   ├── screens/
│   │   ├── CameraScreen.tsx     # Main camera screen with destination selector
│   │   ├── DestinationsScreen.tsx # Manage destinations (CRUD)
│   │   ├── AddDestinationScreen.tsx # Add/edit a single destination
│   │   ├── UploadQueueScreen.tsx # View pending/failed uploads
│   │   └── SettingsScreen.tsx   # App settings, connected accounts
│   ├── components/
│   │   ├── DestinationPicker.tsx # Horizontal pill bar for destination selection
│   │   ├── CaptureButton.tsx    # Shutter button with haptic feedback
│   │   ├── DestinationCard.tsx  # Card for destination list items
│   │   ├── CloudFolderBrowser.tsx # Browse cloud folder hierarchy
│   │   ├── UploadQueueItem.tsx  # Single item in upload queue
│   │   ├── AccountConnector.tsx # OAuth connect/disconnect UI
│   │   └── Toast.tsx            # Confirmation toast after capture
│   ├── services/
│   │   ├── camera.ts            # Camera capture logic
│   │   ├── local-save.ts        # Save to Photos albums via expo-media-library
│   │   ├── upload-queue.ts      # Queue management, retry logic, background upload
│   │   ├── google-drive.ts      # Google Drive API client (upload, list folders)
│   │   ├── onedrive.ts          # Microsoft Graph API client (upload, list folders)
│   │   ├── icloud.ts            # iCloud Drive integration (if feasible, else stub)
│   │   └── auth.ts              # OAuth2 token management (acquire, refresh, revoke)
│   ├── store/
│   │   ├── destinations.ts      # Zustand store: destination configs
│   │   ├── upload-queue.ts      # Zustand store: upload queue state
│   │   ├── accounts.ts          # Zustand store: connected cloud accounts
│   │   └── settings.ts          # Zustand store: app preferences
│   ├── types/
│   │   ├── destination.ts       # Destination types and interfaces
│   │   ├── upload.ts            # Upload queue item types
│   │   └── cloud.ts             # Cloud provider types
│   ├── constants/
│   │   ├── colors.ts            # Color palette
│   │   ├── layout.ts            # Spacing, sizing constants
│   │   └── cloud-config.ts      # OAuth client IDs, scopes, endpoints
│   ├── hooks/
│   │   ├── useCamera.ts         # Camera permission + capture hook
│   │   ├── useDestinations.ts   # Destination CRUD hook
│   │   └── useUploadQueue.ts    # Upload queue operations hook
│   └── utils/
│       ├── file.ts              # File path helpers, MIME type detection
│       ├── image.ts             # Image resizing/compression before upload
│       └── retry.ts             # Exponential backoff retry utility
├── assets/
│   ├── icon.png                 # App icon (1024x1024, no alpha, no transparency)
│   ├── splash.png               # Splash screen image
│   ├── adaptive-icon.png        # Android adaptive icon (future)
│   └── favicon.png              # Web favicon (if needed)
└── __tests__/
    ├── services/
    │   ├── upload-queue.test.ts
    │   ├── google-drive.test.ts
    │   └── auth.test.ts
    └── components/
        ├── DestinationPicker.test.tsx
        └── CaptureButton.test.tsx
```

---

## Data Models

### Destination

```typescript
// src/types/destination.ts

type DestinationType = 'local' | 'google_drive' | 'onedrive' | 'icloud';

interface Destination {
  id: string;                    // UUID
  name: string;                  // User-facing label, e.g. "Church A/V"
  type: DestinationType;
  color: string;                 // Hex color for the pill badge
  icon: string;                  // Icon name from Expo vector icons
  isDefault: boolean;            // One destination is always default
  createdAt: string;             // ISO 8601
  updatedAt: string;             // ISO 8601

  // Local destination config
  local?: {
    albumName: string;           // Photos app album name to create/save to
  };

  // Cloud destination config
  cloud?: {
    provider: 'google_drive' | 'onedrive' | 'icloud';
    accountId: string;           // References ConnectedAccount.id
    folderId: string;            // Provider-specific folder ID
    folderPath: string;          // Human-readable path, e.g. "/Church/AV Photos"
  };
}
```

### ConnectedAccount

```typescript
// src/types/cloud.ts

interface ConnectedAccount {
  id: string;                    // UUID
  provider: 'google_drive' | 'onedrive' | 'icloud';
  email: string;                 // Display email for the account
  displayName: string;           // User's display name
  accessToken: string;           // Current access token (stored in SecureStore)
  refreshToken: string;          // Refresh token (stored in SecureStore)
  tokenExpiresAt: string;        // ISO 8601 expiration
  connectedAt: string;           // ISO 8601
}
```

### UploadQueueItem

```typescript
// src/types/upload.ts

type UploadStatus = 'pending' | 'uploading' | 'completed' | 'failed';

interface UploadQueueItem {
  id: string;                    // UUID
  localUri: string;              // file:// URI of the staged image
  destinationId: string;         // References Destination.id
  status: UploadStatus;
  progress: number;              // 0-100
  retryCount: number;            // Number of retry attempts
  maxRetries: number;            // Default 3
  error?: string;                // Last error message if failed
  createdAt: string;             // ISO 8601
  completedAt?: string;          // ISO 8601
}
```

---

## Screen Specifications

### 1. CameraScreen (Main Screen — Tab 1)

This is the primary screen. Users will spend 90% of their time here.

**Layout (top to bottom):**

1. **Status bar area** — transparent overlay on camera preview
2. **Destination picker** — horizontal scrollable pill bar, pinned to top safe area
   - Each pill shows: colored dot + destination name
   - Active pill is highlighted (filled background)
   - Tapping a pill selects that destination
   - Last pill is a "+" to add new destination (navigates to AddDestinationScreen)
   - Persist last-used destination across app sessions
3. **Camera preview** — full-screen viewfinder (fills remaining space)
   - Use back camera by default
   - Support pinch-to-zoom
   - Tap-to-focus with visual focus indicator
4. **Bottom control bar** — translucent overlay
   - Camera flip button (front/back toggle) — left
   - **Capture button** — center, large, circular
     - White ring, inner circle fills on press
     - Haptic feedback on tap (`expo-haptics` impactMedium)
     - Brief scale animation on press
   - Flash toggle (auto/on/off cycle) — right
5. **Toast notification** — appears at bottom after capture for 2 seconds
   - Shows: "Saved to {destination name}" with checkmark icon
   - For cloud destinations: "Queued for {destination name}" with upload icon

**Behavior on capture:**

```
1. User taps capture button
2. Camera captures photo (JPEG, max quality)
3. Photo saved to expo-file-system cache as staging file
4. If destination is LOCAL:
   a. Create album if it doesn't exist (expo-media-library)
   b. Save photo to album
   c. Delete staging file
   d. Show "Saved to {name}" toast
5. If destination is CLOUD:
   a. Add UploadQueueItem with status 'pending'
   b. Show "Queued for {name}" toast
   c. Upload service picks it up (foreground or background)
   d. On success: update status to 'completed', delete staging file
   e. On failure: increment retryCount, schedule retry with backoff
```

### 2. DestinationsScreen (Tab 2)

List of all configured destinations.

**Layout:**
- Section: "Local Destinations" — destinations with type 'local'
- Section: "Cloud Destinations" — destinations with type 'google_drive' | 'onedrive' | 'icloud'
- Each item shows: DestinationCard with color dot, name, type badge, folder path
- Swipe-to-delete with confirmation
- Tap to edit (navigates to AddDestinationScreen in edit mode)
- FAB or header "+" button to add new destination
- If no destinations exist, show empty state with setup prompt

### 3. AddDestinationScreen (Stack — pushed from DestinationsScreen)

Form to create or edit a destination.

**Fields:**
1. Name (text input) — required
2. Color (horizontal color picker — 8 preset colors)
3. Type selector (segmented control): Local | Google Drive | OneDrive | iCloud
4. **If Local:** Album name input (text, defaults to destination name)
5. **If Cloud:**
   a. Account selector (dropdown of connected accounts for that provider)
      - If no accounts connected, show "Connect {Provider}" button → OAuth flow
   b. Folder browser (CloudFolderBrowser component)
      - Fetches folder tree from provider API
      - Expandable/collapsible folder hierarchy
      - Tap to select folder
      - Shows full path of selected folder
6. "Set as Default" toggle
7. Save button

### 4. UploadQueueScreen (Tab 3)

Shows all pending, active, and failed uploads.

**Layout:**
- Segment control: All | Pending | Failed
- List of UploadQueueItem cards showing:
  - Thumbnail of the photo
  - Destination name + folder path
  - Status badge (pending/uploading/failed)
  - Progress bar (if uploading)
  - Error message (if failed)
  - Retry button (if failed)
  - Cancel/delete button
- Batch actions: "Retry All Failed" button in header
- Empty state when queue is clear: "All uploads complete" with checkmark

### 5. SettingsScreen (Tab 4)

**Sections:**

1. **Connected Accounts**
   - List of ConnectedAccount entries
   - Each shows: provider icon, email, "Connected" badge
   - Tap to disconnect (with confirmation)
   - "Add Account" button → account type picker → OAuth flow

2. **Photo Settings**
   - Image quality slider (0.5 — 1.0, default 0.8)
   - Save to Camera Roll toggle (also save a copy locally, default: off)
   - Include location data toggle (default: on, requires location permission)

3. **Upload Settings**
   - Upload on cellular toggle (default: off — WiFi only)
   - Max retry attempts stepper (1-5, default: 3)
   - Auto-delete local staging files after upload (default: on)

4. **About**
   - App version
   - Privacy policy link
   - Terms of service link
   - "Rate SnapRoute" link (App Store deep link)

---

## Service Layer Details

### auth.ts — OAuth2 Token Management

**Google Drive OAuth2:**
```
Authorization endpoint: https://accounts.google.com/o/oauth2/v2/auth
Token endpoint: https://oauth2.googleapis.com/token
Scopes: https://www.googleapis.com/auth/drive.file
         https://www.googleapis.com/auth/userinfo.email
         https://www.googleapis.com/auth/userinfo.profile
Grant type: authorization_code with PKCE
```

**Microsoft OneDrive OAuth2:**
```
Authorization endpoint: https://login.microsoftonline.com/common/oauth2/v2.0/authorize
Token endpoint: https://login.microsoftonline.com/common/oauth2/v2.0/token
Scopes: Files.ReadWrite
         User.Read
         offline_access
Grant type: authorization_code with PKCE
```

**Token refresh logic:**
- Check token expiration before every API call
- If expired or within 5 minutes of expiry, refresh using refresh token
- If refresh fails (revoked, expired), mark account as disconnected, notify user
- Store tokens in `expo-secure-store`, NEVER in AsyncStorage or Zustand persist

**Key function signatures:**
```typescript
async function authenticateGoogle(): Promise<ConnectedAccount>
async function authenticateMicrosoft(): Promise<ConnectedAccount>
async function refreshToken(account: ConnectedAccount): Promise<ConnectedAccount>
async function revokeAccount(accountId: string): Promise<void>
async function getValidToken(accountId: string): Promise<string>  // auto-refreshes
```

### google-drive.ts — Google Drive API Client

**Endpoints used:**
```
List folders:  GET https://www.googleapis.com/drive/v3/files
               ?q=mimeType='application/vnd.google-apps.folder' and '{parentId}' in parents and trashed=false
               &fields=files(id,name,mimeType)
               &orderBy=name

Upload file:   POST https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart
               Content-Type: multipart/related
               Part 1: JSON metadata (name, parents: [folderId])
               Part 2: Binary image data

Create folder: POST https://www.googleapis.com/drive/v3/files
               Body: { name, mimeType: 'application/vnd.google-apps.folder', parents: [parentId] }
```

**Key function signatures:**
```typescript
async function listFolders(accountId: string, parentId?: string): Promise<CloudFolder[]>
async function uploadFile(accountId: string, folderId: string, fileUri: string, fileName: string): Promise<string>
async function createFolder(accountId: string, parentId: string, name: string): Promise<CloudFolder>
```

### onedrive.ts — Microsoft Graph API Client

**Endpoints used:**
```
List folders:  GET https://graph.microsoft.com/v1.0/me/drive/items/{parentId}/children
               ?$filter=folder ne null
               &$select=id,name,folder
               &$orderby=name

Upload file:   PUT https://graph.microsoft.com/v1.0/me/drive/items/{folderId}:/{fileName}:/content
               Content-Type: image/jpeg
               Body: Binary image data
               (for files < 4MB — use simple upload)

               POST https://graph.microsoft.com/v1.0/me/drive/items/{folderId}:/{fileName}:/createUploadSession
               (for files > 4MB — use resumable upload)

Create folder: POST https://graph.microsoft.com/v1.0/me/drive/items/{parentId}/children
               Body: { name, folder: {}, "@microsoft.graph.conflictBehavior": "rename" }
```

**Key function signatures:**
```typescript
async function listFolders(accountId: string, parentId?: string): Promise<CloudFolder[]>
async function uploadFile(accountId: string, folderId: string, fileUri: string, fileName: string): Promise<string>
async function createFolder(accountId: string, parentId: string, name: string): Promise<CloudFolder>
```

### upload-queue.ts — Upload Queue Service

**Behavior:**
1. Queue items are persisted to Zustand store (with `persist` middleware using `expo-secure-store` or `AsyncStorage`)
2. When a new item is added, attempt immediate upload if app is in foreground and network is available
3. If upload fails, schedule retry with exponential backoff: `Math.min(1000 * 2^retryCount, 30000)` ms
4. Register background task via `expo-task-manager` + `expo-background-fetch` to process queue when app is backgrounded
5. On app resume (foreground), process any pending items
6. Emit notifications for failed uploads that exhaust retries

**Key function signatures:**
```typescript
async function enqueue(localUri: string, destinationId: string): Promise<UploadQueueItem>
async function processQueue(): Promise<void>             // Process all pending items
async function retryItem(itemId: string): Promise<void>  // Retry a single failed item
async function retryAllFailed(): Promise<void>            // Retry all failed items
async function cancelItem(itemId: string): Promise<void>  // Cancel and remove from queue
async function clearCompleted(): Promise<void>            // Remove completed items
```

### local-save.ts — Local Save Service

```typescript
async function saveToAlbum(fileUri: string, albumName: string): Promise<void> {
  // 1. Request media library permissions (expo-media-library)
  // 2. Check if album exists — MediaLibrary.getAlbumAsync(albumName)
  // 3. If album doesn't exist, create asset first, then create album with that asset
  //    - MediaLibrary.createAssetAsync(fileUri)
  //    - MediaLibrary.createAlbumAsync(albumName, asset, false)
  // 4. If album exists, create asset and add to album
  //    - MediaLibrary.createAssetAsync(fileUri)
  //    - MediaLibrary.addAssetsToAlbumAsync([asset], album, false)
  // 5. Delete staging file from cache
}
```

---

## App Configuration (app.json / app.config.ts)

Use `app.config.ts` for dynamic configuration. Key fields:

```typescript
export default {
  expo: {
    name: "SnapRoute",
    slug: "snaproute",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",  // Support light + dark mode
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#1A1A2E"     // Dark splash background
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.snaproute.app",  // MUST be registered in Apple Developer Portal
      buildNumber: "1",
      infoPlist: {
        NSCameraUsageDescription: "SnapRoute needs camera access to take photos and route them to your selected destination.",
        NSPhotoLibraryUsageDescription: "SnapRoute needs photo library access to save photos to your selected albums.",
        NSPhotoLibraryAddUsageDescription: "SnapRoute needs permission to add photos to your photo library albums.",
        NSLocationWhenInUseUsageDescription: "SnapRoute can include location data in your photos if you choose.",
        UIBackgroundModes: ["fetch", "processing"]
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#1A1A2E"
      },
      package: "com.snaproute.app",
      permissions: [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "READ_MEDIA_IMAGES",
        "ACCESS_FINE_LOCATION"
      ]
    },
    plugins: [
      [
        "expo-camera",
        { "cameraPermission": "SnapRoute needs camera access to take photos." }
      ],
      [
        "expo-media-library",
        {
          "photosPermission": "SnapRoute needs access to save photos to your albums.",
          "savePhotosPermission": "SnapRoute needs permission to save photos.",
          "isAccessMediaLocationEnabled": true
        }
      ],
      "expo-secure-store",
      "expo-background-fetch"
    ]
  }
};
```

---

## EAS Build Configuration (eas.json)

```json
{
  "cli": {
    "version": ">= 14.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "production": {
      "ios": {
        "autoIncrement": true
      },
      "android": {
        "autoIncrement": true
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "REPLACE_WITH_APPLE_ID",
        "ascAppId": "REPLACE_WITH_ASC_APP_ID",
        "appleTeamId": "REPLACE_WITH_TEAM_ID"
      }
    }
  }
}
```

---

## App Store Submission Requirements

### Before First Build

These require manual action in Apple Developer Portal / App Store Connect. CC cannot do these, but the code must be structured to support them.

1. **Apple Developer Account** ($99/year) — must be active
2. **Bundle Identifier** registered: `com.snaproute.app`
3. **App Store Connect listing** created with:
   - App name: "SnapRoute"
   - Primary category: Photo & Video
   - Secondary category: Utilities
   - Age rating: 4+
   - Pricing: Free (or set your price)

### Assets CC Must Generate or Stub

| Asset | Specification | Notes |
|---|---|---|
| App icon | 1024x1024 PNG, no alpha channel, no rounded corners (iOS applies mask) | Required. Design should convey camera + routing concept. |
| Splash screen | 1284x2778 PNG (iPhone 14 Pro Max native) | Use app logo centered on brand color background |
| Screenshots | 6.7" (1290x2796), 6.5" (1284x2778), 5.5" (1242x2208) minimum | At least 3 per size. Can be generated after app is functional. |
| Privacy policy | Hosted URL | Required. Must cover: camera data, photo storage, cloud account tokens, no data selling. |
| Support URL | Hosted URL | Required. Can be a simple webpage or mailto link. |

### App Review Guidelines Compliance

The app must comply with these Apple review guidelines:

1. **2.1 App Completeness** — App must be fully functional at review time. No placeholder screens, no "coming soon" features. If iCloud Drive isn't ready, don't include it in the UI.
2. **2.3.3 Screenshots** — Must accurately represent the app. No misleading screenshots.
3. **5.1.1 Data Collection and Storage** — Privacy policy must disclose all data collected. App Privacy nutrition label must be accurate.
4. **5.1.2 Data Use and Sharing** — Cloud tokens are sensitive data. Must use Keychain (expo-secure-store uses Keychain on iOS).

### App Privacy Nutrition Label

For App Store Connect, declare the following:

| Data Type | Collected | Linked to User | Used for Tracking |
|---|---|---|---|
| Photos or Videos | Yes | No | No |
| Precise Location | Yes (optional) | No | No |
| Email Address | Yes (from cloud auth) | Yes | No |
| Name | Yes (from cloud auth) | Yes | No |

---

## Build Phases for CC

### Phase 1: Project Scaffold + Camera + Local Save

**Goal:** Working camera app that saves to named local Photos albums.

**CC should execute these commands first:**
```bash
npx create-expo-app@latest snaproute --template blank-typescript
cd snaproute
npx expo install expo-camera expo-media-library expo-file-system expo-haptics expo-splash-screen
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack react-native-screens react-native-safe-area-context zustand
```

**Build order:**
1. TypeScript types (`src/types/`)
2. Constants (`src/constants/`)
3. Zustand stores — destinations store with persist, settings store
4. `local-save.ts` service
5. `CaptureButton` component
6. `DestinationPicker` component
7. `Toast` component
8. `CameraScreen` — wire up camera preview, destination picker, capture → local save flow
9. `DestinationsScreen` — list destinations, add/edit local destinations
10. `AddDestinationScreen` — form for local destinations only in this phase
11. `SettingsScreen` — minimal: photo quality, save-to-camera-roll toggle
12. `RootNavigator` — tab navigation with all screens
13. `App.tsx` — providers, navigation container

**Definition of done for Phase 1:**
- App launches in Expo Go on a physical iPhone
- User can create a destination named "Test Album"
- User can take a photo with "Test Album" selected
- Photo appears in iOS Photos app under "Test Album" album
- Destination persists across app restarts
- Multiple destinations can be created and switched between

### Phase 2: Google Drive Integration

**Additional installs:**
```bash
npx expo install expo-auth-session expo-crypto expo-web-browser expo-secure-store
```

**Build order:**
1. `src/constants/cloud-config.ts` — Google OAuth client ID, scopes, endpoints (use placeholder client ID that user will replace)
2. `auth.ts` — Google OAuth2 flow with PKCE, token storage, refresh logic
3. `google-drive.ts` — folder listing, file upload, folder creation
4. `accounts.ts` Zustand store — connected account management
5. `upload-queue.ts` Zustand store — queue state
6. `upload-queue.ts` service — enqueue, process, retry, background task registration
7. `CloudFolderBrowser` component — folder tree with expand/collapse
8. `AccountConnector` component — connect/disconnect UI
9. `UploadQueueItem` component
10. Update `AddDestinationScreen` — add Google Drive destination type, folder browser
11. Update `CameraScreen` — cloud capture flow (enqueue instead of direct save)
12. `UploadQueueScreen` — full queue UI
13. Update `SettingsScreen` — connected accounts section, upload settings

**Definition of done for Phase 2:**
- User can connect a Google account via OAuth
- User can browse Google Drive folders and select one as a destination
- Capturing a photo with a Google Drive destination queues an upload
- Upload completes and photo appears in the selected Google Drive folder
- Failed uploads show in queue with retry option
- Token refresh works silently when token expires

### Phase 3: OneDrive Integration

**Build order:**
1. Update `cloud-config.ts` — Microsoft OAuth client ID, scopes, endpoints
2. `auth.ts` — add Microsoft OAuth2 flow (same PKCE pattern)
3. `onedrive.ts` — folder listing, file upload (simple + resumable), folder creation
4. Update `AddDestinationScreen` — add OneDrive destination type
5. Update `SettingsScreen` — Microsoft account connection
6. Test upload flow end-to-end

**Definition of done for Phase 3:**
- User can connect a Microsoft account
- User can browse OneDrive folders
- Photo upload to OneDrive works with same queue behavior as Google Drive

### Phase 4: Polish + App Store Prep

**Build order:**
1. Dark mode support — all screens respect system appearance
2. Empty states for all screens
3. Error boundaries and graceful error handling
4. Loading skeletons for folder browser
5. Onboarding flow (first launch) — brief 3-screen walkthrough explaining the concept
6. App icon design (generate or placeholder)
7. Splash screen
8. `app.config.ts` finalized with all permissions and descriptions
9. `eas.json` configured for production build
10. Run `eas build --platform ios --profile production` to generate IPA
11. Generate screenshots for App Store listing

**Definition of done for Phase 4:**
- App builds successfully with `eas build --platform ios --profile production`
- All screens render correctly in both light and dark mode
- No console warnings or errors
- App passes basic Apple review checklist (permissions justified, no crashes, complete UI)

### Phase 5: Android (Post-iOS Launch)

1. Test existing codebase with `eas build --platform android --profile development`
2. Fix platform-specific issues (permissions model, file paths)
3. Verify Photos album save works on Android (different API behavior)
4. Build and test on physical Android device
5. Prepare Google Play Store listing

---

## Coding Standards for CC

### General

- All files use TypeScript strict mode. No `any` types. No `@ts-ignore`.
- All components are functional components with hooks. No class components.
- All async operations must have try/catch with meaningful error handling.
- All user-facing strings should be defined as constants (prep for future i18n).
- Use `console.warn` for recoverable issues, `console.error` for failures. No `console.log` in production code (use it only in development, guarded by `__DEV__`).

### Naming Conventions

- Files: `kebab-case.ts` for services/utils, `PascalCase.tsx` for components/screens
- Types/interfaces: `PascalCase`
- Functions: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE` for true constants, `camelCase` for config objects
- Zustand stores: named exports, e.g. `useDestinationStore`

### Component Structure

Each component file should follow this order:
1. Imports
2. Type definitions (Props interface)
3. Component function
4. Styles (StyleSheet.create at bottom of file)

### State Management

- Zustand for global state (destinations, accounts, queue, settings)
- React state (`useState`) for component-local UI state only
- Never mix — if two components need the same state, it goes in Zustand
- Use Zustand `persist` middleware for state that survives app restart
- Sensitive data (tokens) stored via `expo-secure-store`, NOT in Zustand persist

### Error Handling Pattern

```typescript
// Every service function follows this pattern
async function doThing(): Promise<Result> {
  try {
    // ... operation
    return result;
  } catch (error) {
    if (error instanceof AuthError) {
      // Token expired — attempt refresh
      await refreshToken(accountId);
      return doThing(); // One retry after refresh
    }
    if (error instanceof NetworkError) {
      // Queue for retry
      throw new RetryableError(error.message);
    }
    // Unexpected error — log and surface to user
    console.error('[doThing]', error);
    throw error;
  }
}
```

---

## Design Direction

### Color Palette

| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `background` | `#FFFFFF` | `#1A1A2E` | Screen backgrounds |
| `surface` | `#F5F5F7` | `#24243E` | Cards, input backgrounds |
| `primary` | `#3A86FF` | `#5FA8FF` | Active elements, buttons, selected pills |
| `text` | `#1A1A2E` | `#F5F5F7` | Primary text |
| `textSecondary` | `#6B7280` | `#9CA3AF` | Secondary/hint text |
| `success` | `#10B981` | `#34D399` | Upload complete, save confirmation |
| `error` | `#EF4444` | `#F87171` | Failed uploads, errors |
| `warning` | `#F59E0B` | `#FBBF24` | Pending/retry states |

### Typography

Use system fonts (`Platform.select({ ios: 'System', android: 'Roboto' })`).

| Style | Size | Weight | Usage |
|---|---|---|---|
| `title` | 28 | Bold (700) | Screen titles |
| `subtitle` | 20 | Semibold (600) | Section headers |
| `body` | 16 | Regular (400) | Body text |
| `caption` | 13 | Regular (400) | Timestamps, metadata |
| `pill` | 14 | Medium (500) | Destination picker pills |

### Destination Preset Colors

```typescript
const DESTINATION_COLORS = [
  '#3A86FF', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
] as const;
```

---

## OAuth Client ID Setup (User Must Do)

CC should create a `src/constants/cloud-config.ts` file with clearly marked placeholders:

```typescript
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
  authorizationEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  scopes: ['Files.ReadWrite', 'User.Read', 'offline_access'],
};
```

---

## Testing Requirements

### Unit Tests (required for Phase 1+)

- `upload-queue.ts` — enqueue, retry, cancel, backoff timing
- `auth.ts` — token refresh logic, expiration detection
- `google-drive.ts` — mock API responses, error handling
- `DestinationPicker` — renders destinations, responds to selection
- `CaptureButton` — fires capture callback, shows loading state

### Manual Test Checklist (before each App Store submission)

```
[ ] Camera preview loads without crash
[ ] Camera permission prompt shows correct description text
[ ] Photo captures and saves to selected local album
[ ] Multiple local albums can coexist
[ ] Google OAuth flow completes and returns to app
[ ] Google Drive folder browser loads folder tree
[ ] Photo uploads to correct Google Drive folder
[ ] Failed upload shows in queue with retry option
[ ] Retry succeeds after network restored
[ ] OneDrive OAuth flow completes
[ ] OneDrive folder browser works
[ ] OneDrive upload works
[ ] App handles "no network" gracefully (queues, doesn't crash)
[ ] App handles revoked OAuth token (prompts to reconnect)
[ ] Dark mode renders correctly on all screens
[ ] App survives background/foreground cycle without data loss
[ ] Destination selection persists across app restart
[ ] Upload queue survives app restart
```

---

## What CC Should NOT Do

1. **Do not set up Apple Developer Portal or App Store Connect.** These require browser-based account actions. Spec the requirements, stub the config values, and leave `REPLACE_WITH_*` placeholders.
2. **Do not generate real OAuth client IDs.** Use clearly marked placeholders. The user will create these in Google Cloud Console and Azure Portal.
3. **Do not implement iCloud Drive in Phase 1-3.** Stub `icloud.ts` with a `NotImplementedError`. iCloud integration via CloudKit requires native module configuration that adds complexity. Defer to Phase 5+.
4. **Do not use Expo Go for production testing.** EAS Development Client is required for native modules like `expo-secure-store`. Set up development build profile in `eas.json`.
5. **Do not skip error boundaries.** Every screen should be wrapped in an error boundary that shows a graceful fallback, not a crash.
