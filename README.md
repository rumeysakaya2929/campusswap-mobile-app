# CampusSwap

CampusSwap is a mobile marketplace concept for university students to list, discover, buy, and exchange second-hand items within their university community.

## Features

- Email and password registration and sign-in
- University email-domain check for `@usr.aku.edu.tr` accounts
- Real-time listing updates with Cloud Firestore
- Create, edit, and delete listing flows
- Search suggestions and category filtering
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
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env.example
└── .gitignore
```

## Getting Started

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the Firebase configuration values for your own Firebase project.

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

The Expo configuration references app icon, splash screen, and favicon files under `assets/`. Add the corresponding project assets before building or running a platform configuration that requires them.

## Current Implementation Notes

- Product images are currently converted to Base64 data URLs and stored with listing documents in Firestore.
- Exchange proposals are prepared in the device's email application; they are not stored as an in-app messaging workflow.
- The university email-domain check is implemented in the client application. Production access control must also be enforced with Firebase Authentication settings and Firestore Security Rules.

## Security

Environment files containing local configuration are excluded from Git. The `EXPO_PUBLIC_*` variables are bundled into the client application and must not be treated as server-side secrets. Configure Firebase API-key restrictions and Firestore Security Rules before using the application with real users or data.
