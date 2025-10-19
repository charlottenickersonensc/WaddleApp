import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Member } from '@/context/TripContext';
import { useTripStore } from '@/context/TripContext';

const formatLongDate = (input: string) => {
  const date = new Date(input);

  if (Number.isNaN(date.getTime())) {
    return input;
  }

  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const avatarForName = (name: string) =>
  `https://api.dicebear.com/7.x/initials/png?seed=${encodeURIComponent(name)}&background=%23B8C4A9&radius=50`;

const MemberGridItem = ({ member }: { member: Member }) => {
  const imageSource = member.photoUri ? { uri: member.photoUri } : { uri: avatarForName(member.name) };

  return (
    <View style={styles.memberCard}>
      <Image source={imageSource} style={styles.memberImage} />
      <Text style={styles.memberName} numberOfLines={1}>
        {member.name}
      </Text>
    </View>
  );
};

const ActionButton = ({ label, onPress, tone = 'primary' }: { label: string; onPress: () => void; tone?: 'primary' | 'secondary' | 'outline'; }) => {
  const palette = {
    primary: {
      backgroundColor: '#D97D55',
      color: '#fff',
      borderColor: '#D97D55',
    },
    secondary: {
      backgroundColor: '#6FA4AF',
      color: '#fff',
      borderColor: '#6FA4AF',
    },
    outline: {
      backgroundColor: '#ffffffcc',
      color: '#2d3436',
      borderColor: '#2d343640',
    },
  } as const;

  const colors = palette[tone];

  return (
    <Text style={[styles.actionButton, colors]} onPress={onPress}>
      {label}
    </Text>
  );
};

export default function TripDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trips } = useTripStore();

  const trip = useMemo(() => trips.find(item => item.id === id), [trips, id]);

  if (!trip) {
    return (
      <SafeAreaView style={styles.safeArea}> 
        <View style={styles.missingContainer}>
          <Text style={styles.missingTitle}>Trip not found</Text>
          <Text style={styles.missingBody}>Return to the list and create a new trip.</Text>
          <ActionButton label="Return home" onPress={() => router.replace('/' as never)} tone="outline" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <Text style={styles.tripName}>{trip.name}</Text>
          <Text style={styles.tripDate}>{formatLongDate(trip.date)}</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countLabel}>Companions</Text>
            <Text style={styles.countValue}>{trip.members.length}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Companions</Text>
            {trip.members.length > 0 && (
              <Text
                onPress={() =>
                  router.push({ pathname: '/trip/[id]/add-members', params: { id: trip.id } } as never)
                }
                style={styles.sectionAction}
              >
                Manage
              </Text>
            )}
          </View>

          {trip.members.length === 0 ? (
            <View style={styles.emptyMembersCard}>
              <Text style={styles.emptyMembersTitle}>No companions yet</Text>
              <Text style={styles.emptyMembersBody}>Add members to begin tracking attendance.</Text>
              <ActionButton
                label="Add companions"
                onPress={() =>
                  router.push({ pathname: '/trip/[id]/add-members', params: { id: trip.id } } as never)
                }
                tone="secondary"
              />
            </View>
          ) : (
            <View style={styles.membersGrid}>
              {trip.members.map(member => (
                <MemberGridItem key={member.id} member={member} />
              ))}
            </View>
          )}
        </View>

        {trip.members.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsGrid}>
              <ActionButton
                label="Photographic Attendance"
                onPress={() =>
                  router.push({ pathname: '/trip/[id]/take-photo', params: { id: trip.id } } as never)
                }
              />
              <ActionButton
                label="Attendance Log"
                onPress={() =>
                  router.push({ pathname: '/trip/[id]/attendance-log', params: { id: trip.id } } as never)
                }
                tone="outline"
              />
              <ActionButton
                label="Manage Companions"
                onPress={() =>
                  router.push({ pathname: '/trip/[id]/add-members', params: { id: trip.id } } as never)
                }
                tone="secondary"
              />
            </View>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 64,
    paddingTop: 32,
    gap: 32,
  },
  headerCard: {
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#6FA4AF',
    gap: 12,
    shadowColor: '#6FA4AF',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  tripName: {
    fontSize: 30,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.3,
  },
  tripDate: {
    fontSize: 15,
    color: '#ffffffc0',
    lineHeight: 22,
  },
  countBadge: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  countLabel: {
    fontSize: 13,
    color: '#ffffffd0',
    letterSpacing: 1.5,
  },
  countValue: {
    fontSize: 40,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  section: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2d3436',
  },
  sectionAction: {
    fontSize: 15,
    color: '#6FA4AF',
    fontWeight: '600',
  },
  membersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  memberCard: {
    width: 96,
    borderRadius: 20,
    backgroundColor: '#ffffffcc',
    paddingVertical: 12,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#2d343610',
    shadowColor: '#2d3436',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  memberImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#B8C4A9',
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2d3436',
  },
  emptyMembersCard: {
    borderRadius: 20,
    backgroundColor: '#ffffffcc',
    padding: 24,
    gap: 12,
    borderWidth: 1,
    borderColor: '#2d343610',
    alignItems: 'flex-start',
  },
  emptyMembersTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d3436',
  },
  emptyMembersBody: {
    fontSize: 15,
    color: '#636e72',
    lineHeight: 22,
  },
  actionsGrid: {
    gap: 12,
  },
  actionButton: {
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    overflow: 'hidden',
  },
  missingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
    backgroundColor: '#F4E9D7',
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
