import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Trip } from '@/context/TripContext';
import { useTripStore } from '@/context/TripContext';

const formatDate = (isoDate: string) => {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const TripCard = ({ trip, onPress }: { trip: Trip; onPress: () => void }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.tripCard, pressed && styles.tripCardPressed]}>
    <View style={styles.tripCardContent}>
      <Text style={styles.tripTitle} numberOfLines={1}>
        {trip.name}
      </Text>
      <View style={styles.tripMetaRow}>
        <Text style={styles.tripMeta}>{formatDate(trip.date)}</Text>
        <View style={styles.metaSeparator} />
        <Text style={styles.tripMeta}>
          {trip.members.length} {trip.members.length === 1 ? 'member' : 'members'}
        </Text>
      </View>
    </View>
  </Pressable>
);

export default function TripListScreen() {
  const router = useRouter();
  const { trips } = useTripStore();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Waddle</Text>
          <Text style={styles.subtitle}>Elegant attendance tracking for discerning groups</Text>
        </View>

        {trips.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No expeditions yet</Text>
            <Text style={styles.emptyBody}>Start by creating your first trip.</Text>
          </View>
        ) : (
          <FlatList
            data={trips}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TripCard
                trip={item}
                onPress={() =>
                  router.push({ pathname: '/trip/[id]', params: { id: item.id } } as never)
                }
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}

        <Pressable
          onPress={() => router.push('/create-trip' as never)}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          accessibilityRole="button"
          accessibilityLabel="Create a new trip"
        >
          <Text style={styles.fabLabel}>＋</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4E9D7',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 16,
  },
  title: {
    fontSize: 40,
    fontWeight: '700',
    color: '#2d3436',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 16,
    color: '#636e72',
    textAlign: 'center',
    lineHeight: 22,
  },
  listContent: {
    paddingBottom: 140,
    gap: 12,
  },
  tripCard: {
    borderRadius: 16,
    padding: 20,
    backgroundColor: '#ffffffcc',
    borderWidth: 1,
    borderColor: '#2d343610',
    shadowColor: '#2d3436',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  tripCardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  tripCardContent: {
    gap: 12,
  },
  tripTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2d3436',
  },
  tripMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaSeparator: {
    width: 1,
    height: 16,
    backgroundColor: '#2d343610',
  },
  tripMeta: {
    fontSize: 14,
    color: '#636e72',
  },
  emptyState: {
    marginTop: 120,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2d3436',
  },
  emptyBody: {
    fontSize: 15,
    color: '#636e72',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 40,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6FA4AF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6FA4AF',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  fabLabel: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '700',
    lineHeight: 32,
  },
});
