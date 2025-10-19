import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Member } from '@/context/TripContext';
import { TripUtils, useTripStore } from '@/context/TripContext';

const avatarForName = (name: string) =>
  `https://api.dicebear.com/7.x/initials/png?seed=${encodeURIComponent(name)}&background=%23B8C4A9&radius=50`;

export default function AddMembersScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTripById, updateTrip } = useTripStore();

  const trip = getTripById(id);

  const [members, setMembers] = useState<Member[]>(trip?.members ?? []);
  const [pendingName, setPendingName] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (trip) {
      setMembers(trip.members);
    }
  }, [trip]);

  const hasChanges = useMemo(() => {
    if (!trip) return false;
    if (members.length !== trip.members.length) return true;

    return members.some((member, index) => {
      const original = trip.members[index];
      return !original || original.id !== member.id || original.name !== member.name || original.photoUri !== member.photoUri;
    });
  }, [members, trip]);

  const resetPending = () => {
    setPendingName('');
    setPendingPhoto(null);
  };

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== ImagePicker.PermissionStatus.GRANTED) {
      Alert.alert('Permission needed', 'We need media library access to pick a photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setPendingPhoto(result.assets[0].uri ?? null);
    }
  };

  const handleAddMember = () => {
    const trimmedName = pendingName.trim();

    if (!trimmedName) {
      Alert.alert('Name required', 'Please enter a member name.');
      return;
    }

    const newMember: Member = {
      id: TripUtils.generateId(),
      name: trimmedName,
      photoUri: pendingPhoto ?? avatarForName(trimmedName),
    };

    setMembers(prev => [...prev, newMember]);
    resetPending();
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers(prev => prev.filter(member => member.id !== memberId));
  };

  const handleSave = () => {
    if (!trip) return;

    updateTrip({ ...trip, members });
    router.back();
  };

  if (!trip) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.missingContainer}>
          <Text style={styles.missingTitle}>Trip not found</Text>
          <Text style={styles.missingBody}>Return to the list and create a new trip.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: 'padding', android: undefined })}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={styles.title}>Manage companions</Text>
            <Text style={styles.subtitle}>Add portraits and names to keep everyone accounted for.</Text>
          </View>

          <View style={styles.formCard}>
            <Pressable style={styles.avatarPicker} onPress={handlePickPhoto} accessibilityRole="button">
              <Image
                source={{ uri: pendingPhoto ?? avatarForName(pendingName || 'Companion') }}
                style={styles.avatarPreview}
              />
              <Text style={styles.avatarHint}>Tap to choose photo</Text>
            </Pressable>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full name</Text>
              <TextInput
                value={pendingName}
                onChangeText={setPendingName}
                placeholder="Name"
                style={styles.input}
                returnKeyType="done"
              />
            </View>

            <Text style={styles.addButton} onPress={handleAddMember}>
              Add companion
            </Text>
          </View>

          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Company ({members.length})</Text>
          </View>

          <View style={styles.memberList}>
            {members.map(member => (
              <View key={member.id} style={styles.memberRow}>
                <Image source={{ uri: member.photoUri ?? avatarForName(member.name) }} style={styles.memberAvatar} />
                <Text style={styles.memberLabel}>{member.name}</Text>
                <Text style={styles.removeButton} onPress={() => handleRemoveMember(member.id)}>
                  Remove
                </Text>
              </View>
            ))}

            {members.length === 0 && (
              <Text style={styles.emptyCopy}>No companions yet. Add your first member above.</Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {hasChanges && (
        <View style={styles.footer}>
          <Text style={styles.saveButton} onPress={handleSave}>
            Preserve changes
          </Text>
        </View>
      )}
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
  content: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 120,
    gap: 24,
  },
  intro: {
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2d3436',
  },
  subtitle: {
    fontSize: 15,
    color: '#636e72',
    lineHeight: 22,
  },
  formCard: {
    borderRadius: 24,
    backgroundColor: '#ffffffcc',
    padding: 24,
    gap: 20,
    borderWidth: 1,
    borderColor: '#2d343610',
    shadowColor: '#2d3436',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  avatarPicker: {
    alignItems: 'center',
    gap: 12,
  },
  avatarPreview: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#B8C4A9',
  },
  avatarHint: {
    fontSize: 13,
    color: '#636e72',
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2d3436',
  },
  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#2d343620',
    fontSize: 16,
    color: '#2d3436',
  },
  addButton: {
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: '#6FA4AF',
    color: '#fff',
    textAlign: 'center',
    paddingVertical: 16,
    fontSize: 16,
    fontWeight: '600',
    overflow: 'hidden',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d3436',
  },
  memberList: {
    gap: 12,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffffcc',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2d343610',
    gap: 12,
  },
  memberAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#B8C4A9',
  },
  memberLabel: {
    flex: 1,
    fontSize: 16,
    color: '#2d3436',
    fontWeight: '500',
  },
  removeButton: {
    color: '#D97D55',
    fontWeight: '600',
  },
  emptyCopy: {
    marginTop: 12,
    fontSize: 14,
    color: '#636e72',
  },
  footer: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 32,
  },
  saveButton: {
    borderRadius: 18,
    backgroundColor: '#B8C4A9',
    textAlign: 'center',
    paddingVertical: 18,
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
  },
  missingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  missingTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2d3436',
  },
  missingBody: {
    fontSize: 16,
    color: '#636e72',
    textAlign: 'center',
  },
});
