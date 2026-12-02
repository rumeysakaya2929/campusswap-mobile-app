# CampusSwap

CampusSwap is a mobile marketplace concept for university students to list, discover, buy, and exchange second-hand items within their university community.

## Features

- Email and password registration and sign-in
- University email-domain check for `@usr.aku.edu.tr` accounts
- Real-time listing updates with Cloud Firestore
- Create, edit, and delete listing flows
- Search and category filtering
- Product photo selection from the device gallery
- Optional item exchange setting
- Contact sellers and prepare exchange offers through the device's email app

## Tech Stack

- **React Native** – Mobile application
- **Expo** – Development and runtime platform
- **TypeScript / TSX** – Application screens
- **Expo Router** – File-based navigation
- **Firebase Authentication** – User registration and sign-in
- **Cloud Firestore** – Listing data and real-time updates
- **AsyncStorage** – Persistent authentication state
- **Expo Image Picker** – Selecting product photos

## Project Structure

```text
.
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── home.tsx
│   │   ├── create.tsx
│   │   └── edit.tsx
│   └── firebaseConfig.js
├── app.json
├── firebase.json
├── firestore.rules
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env.example
└── .gitignore
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Firebase

Copy `.env.example` to `.env.local` and add the configuration values from your Firebase project.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

On macOS or Linux:

```bash
cp .env.example .env.local
```

The app reads these `EXPO_PUBLIC_FIREBASE_*` variables in `src/firebaseConfig.js`.

### 3. Configure Firestore security rules

The repository includes `firestore.rules` to restrict listing access to signed-in accounts using the university email domain and to allow only the listing owner to edit or delete their listing. These rules are version-controlled in GitHub; they become active in Firebase only after you deploy them to your Firebase project.

To deploy the rules with the Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules
```

When running `firebase use --add`, select the Firebase project that matches the values in your `.env.local` file.

### 4. Start the app

```bash
npx expo start
```

## Implementation Notes

- Product images are currently converted to Base64 data URLs and stored with listing documents in Firestore. Large images may exceed Firestore's document size limit.
- Exchange proposals are prepared in the device's email application; they are not stored as an in-app messaging workflow.
- The university email-domain check is implemented in the client and reinforced by the Firestore rules. A domain check alone does not verify that an email address belongs to an active student; enable and enforce email verification if that is required for real users.
- App icons and splash artwork are not included yet. The Expo configuration does not reference missing template image files, so the repository can be cloned without those assets.

## Security

- Do not commit `.env.local` or other files containing local Firebase configuration.
- `EXPO_PUBLIC_*` variables are bundled into the client application and must not be treated as server-side secrets.
- Configure Firebase API-key restrictions and review Firestore Security Rules before using the app with real users or data.
