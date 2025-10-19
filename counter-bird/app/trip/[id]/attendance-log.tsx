import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTripStore } from '@/context/TripContext';

const formatTimestamp = (input: string) => {
  const date = new Date(input);

  if (Number.isNaN(date.getTime())) {
    return input;
  }

  return `${date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })} · ${date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

const avatarForName = (name: string) =>
  `https://api.dicebear.com/7.x/initials/png?seed=${encodeURIComponent(name)}&background=%23B8C4A9&radius=50`;

export default function AttendanceLogScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTripById, getRecordsForTrip } = useTripStore();

  const trip = getTripById(id);
  const records = getRecordsForTrip(id);

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [records],
  );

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
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Historical records</Text>
          <Text style={styles.subtitle}>{trip.name}</Text>
        </View>

        {sortedRecords.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No attendance records yet</Text>
            <Text style={styles.emptyBody}>Capture your first photographic census to see it here.</Text>
          </View>
        ) : (
          <View style={styles.recordsList}>
            {sortedRecords.map(record => {
              const presentMembers = trip.members.filter(member => record.presentMembers.includes(member.id));
              const missingMembers = trip.members.filter(member => !record.presentMembers.includes(member.id));

              return (
                <View key={record.id} style={styles.recordCard}>
                  <Image source={{ uri: record.photoUri }} style={styles.recordImage} />

                  <View style={styles.recordBody}>
                    <Text style={styles.recordTimestamp}>{formatTimestamp(record.timestamp)}</Text>
                    <Text style={styles.recordLocation}>{record.location.name}</Text>
                    <Text style={styles.recordCoordinates}>
                      {record.location.latitude.toFixed(5)}, {record.location.longitude.toFixed(5)}
                    </Text>

                    {presentMembers.length > 0 && (
                      <View style={styles.bucket}>
                        <Text style={styles.bucketTitle}>Present</Text>
                        <View style={styles.chips}>
                          {presentMembers.map(member => (
                            <View key={member.id} style={styles.chip}>
                              <Image
                                source={{ uri: member.photoUri ?? avatarForName(member.name) }}
                                style={styles.chipAvatar}
                              />
                              <Text style={styles.chipLabel}>{member.name}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                    {missingMembers.length > 0 && (
                      <View style={styles.bucket}>
                        <Text style={styles.bucketTitle}>Absent</Text>
                        <View style={styles.chips}>
                          {missingMembers.map(member => (
                            <View key={member.id} style={[styles.chip, styles.chipMuted]}>
                              <Image
                                source={{ uri: member.photoUri ?? avatarForName(member.name) }}
                                style={[styles.chipAvatar, styles.chipAvatarMuted]}
                              />
                              <Text style={[styles.chipLabel, styles.chipLabelMuted]}>{member.name}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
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
    paddingTop: 24,
    paddingBottom: 32,
    gap: 24,
  },
  header: {
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2d3436',
  },
  subtitle: {
    fontSize: 16,
    color: '#636e72',
  },
  emptyState: {
    marginTop: 80,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d3436',
  },
  emptyBody: {
    fontSize: 15,
    color: '#636e72',
    textAlign: 'center',
  },
  recordsList: {
    gap: 20,
  },
  recordCard: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#ffffffcc',
    borderWidth: 1,
    borderColor: '#2d343610',
    shadowColor: '#2d3436',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  recordImage: {
    width: '100%',
    height: 200,
  },
  recordBody: {
    padding: 20,
    gap: 12,
  },
  recordTimestamp: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
  },
  recordLocation: {
    fontSize: 15,
    color: '#636e72',
  },
  recordCoordinates: {
    fontSize: 12,
    color: '#636e72',
    letterSpacing: 0.5,
  },
  bucket: {
    gap: 12,
  },
  bucketTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2d3436',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#B8C4A920',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipMuted: {
    backgroundColor: '#D97D5520',
  },
  chipAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  chipAvatarMuted: {
    opacity: 0.45,
  },
  chipLabel: {
    fontSize: 14,
    color: '#2d3436',
  },
  chipLabelMuted: {
    color: '#2d343690',
  },
  missingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 24,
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
