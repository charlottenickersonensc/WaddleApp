import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTripStore } from '@/context/TripContext';

export default function CreateTripScreen() {
  const router = useRouter();
  const { createTrip } = useTripStore();

  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleCreateTrip = () => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      Alert.alert('Trip name required', 'Please enter a name for your trip.');
      return;
    }

    const trip = createTrip({ name: trimmedName, date });
  router.replace(`/trip/${trip.id}` as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>New Expedition</Text>
            <Text style={styles.subtitle}>Establish the basics for your journey.</Text>
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Expedition Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Summer Sojourn"
              style={styles.input}
              returnKeyType="done"
            />
          </View>

          <View style={styles.formField}>
            <Text style={styles.label}>Departure Date</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              style={styles.input}
              keyboardType="numbers-and-punctuation"
              returnKeyType="done"
            />
            <Text style={styles.helper}>Enter an ISO date (YYYY-MM-DD).</Text>
          </View>

          <View style={styles.actions}>
            <Text style={styles.note}>
              Add companions on the next screen and capture photographic attendance later.
            </Text>

            <Text style={styles.createButton} onPress={handleCreateTrip}>
              Establish Expedition
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4E9D7',
  },
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 48,
    paddingTop: 32,
    gap: 24,
  },
  header: {
    gap: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#2d3436',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#636e72',
    lineHeight: 22,
  },
  formField: {
    gap: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
    letterSpacing: 0.3,
  },
  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffffdd',
    borderWidth: 1,
    borderColor: '#2d343620',
    fontSize: 16,
    color: '#2d3436',
  },
  helper: {
    fontSize: 12,
    color: '#636e72',
  },
  actions: {
    marginTop: 16,
    gap: 16,
  },
  note: {
    fontSize: 14,
    color: '#636e72',
    lineHeight: 20,
  },
  createButton: {
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: '#6FA4AF',
    color: '#fff',
    textAlign: 'center',
    paddingVertical: 16,
    fontSize: 17,
    fontWeight: '600',
    overflow: 'hidden',
  },
});
