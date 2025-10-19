import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TripProvider } from '@/context/TripContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SafeAreaProvider>
        <TripProvider>
          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen
              name="create-trip"
              options={{
                title: 'New Trip',
                headerBackTitle: 'Back',
              }}
            />
            <Stack.Screen
              name="trip/[id]"
              options={{
                title: 'Trip Details',
                headerBackTitle: 'Back',
              }}
            />
            <Stack.Screen
              name="trip/[id]/add-members"
              options={{
                title: 'Manage Members',
                headerBackTitle: 'Back',
              }}
            />
            <Stack.Screen
              name="trip/[id]/take-photo"
              options={{
                title: 'Photographic Attendance',
                headerBackTitle: 'Back',
              }}
            />
            <Stack.Screen
              name="trip/[id]/attendance-log"
              options={{
                title: 'Attendance Log',
                headerBackTitle: 'Back',
              }}
            />
          </Stack>
          <StatusBar style="auto" />
        </TripProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
