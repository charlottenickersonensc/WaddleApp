# Waddle — Trip Member Counter 📸

This Expo app ports the Trip Member Counter wireframes into a fully native experience. Manage expeditions, capture attendance with photo verification, and browse historical records—all powered by Expo Router and React Native.

## Features

- **Trip management** – create journeys, track dates, and view companion counts.
- **Member roster** – attach portraits from the device library or use auto-generated avatars.
- **Photographic attendance** – capture photos with the device camera, simulate member recognition, and log GPS metadata.
- **Attendance history** – review past records with present/absent breakdowns and stored imagery.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Launch the development server:

   ```bash
   npx expo start
   ```

3. Open the project in Expo Go, an emulator, or a development build. Camera and location permissions are required for the photographic attendance workflow.

### Environment notes

- The app relies on `expo-camera`, `expo-image-picker`, and `expo-location`. Ensure simulators/emulators have these capabilities enabled.
- On web, camera and location APIs depend on browser support; use a desktop browser with HTTPS for best results.

## Project structure

The interface lives inside the [`app`](./app) directory using file-based routing. Shared state is managed by a context provider in [`context/TripContext.tsx`](./context/TripContext.tsx).

## Scripts

- `npm run lint` – run Expo's lint command.
- `npm run reset-project` – generate a fresh `app` directory if you want to start over.

## Learn more

- [Expo Router docs](https://docs.expo.dev/router/introduction/)
- [Camera guide](https://docs.expo.dev/versions/latest/sdk/camera/)
- [Location guide](https://docs.expo.dev/versions/latest/sdk/location/)
