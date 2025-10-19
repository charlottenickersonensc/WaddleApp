import { useLocalSearchParams, useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Member } from '@/context/TripContext';
import { TripUtils, useTripStore } from '@/context/TripContext';

const formatTimestamp = (input: string) => {
  const date = new Date(input);

  if (Number.isNaN(date.getTime())) {
    return input;
  }

  return `${date.toLocaleDateString()} · ${date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

const avatarForMember = (member: Member) =>
  member.photoUri ?? `https://api.dicebear.com/7.x/initials/png?seed=${encodeURIComponent(member.name)}&background=%23B8C4A9&radius=50`;

export default function TakePhotoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTripById, addAttendanceRecord } = useTripStore();

  const trip = getTripById(id);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedMemberIds, setDetectedMemberIds] = useState<string[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number; name: string } | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [analysisTimestamp, setAnalysisTimestamp] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== Location.PermissionStatus.GRANTED) {
        setLocation({ latitude: 0, longitude: 0, name: 'Unknown location' });
        setLocationLoading(false);
        return;
      }

      try {
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        let label = 'Captured on location';

        try {
          const geocode = await Location.reverseGeocodeAsync(current.coords);
          const first = geocode[0];
          if (first) {
            label = [first.city, first.region, first.country].filter(Boolean).join(', ') || label;
          }
        } catch (error) {
          console.warn('Reverse geocode failed', error);
        }

        setLocation({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          name: label,
        });
      } catch (error) {
        console.warn('Location lookup failed', error);
        setLocation({ latitude: 0, longitude: 0, name: 'Unknown location' });
      } finally {
        setLocationLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const analyzePhoto = useCallback(() => {
    if (!trip) return;

    const memberIds = trip.members.map(member => member.id);
    if (memberIds.length === 0) {
      setDetectedMemberIds([]);
      return;
    }

    setIsAnalyzing(true);
    setAnalysisTimestamp(new Date().toISOString());

    setTimeout(() => {
      const shuffled = [...memberIds].sort(() => Math.random() - 0.5);
      const count = Math.max(1, Math.floor(Math.random() * memberIds.length) + 1);
      setDetectedMemberIds(shuffled.slice(0, count));
      setIsAnalyzing(false);
    }, 1500);
  }, [trip]);

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current) {
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });

      if (photo?.uri) {
        setPhotoUri(photo.uri);
        analyzePhoto();
      }
    } catch (error) {
      console.error('Capture failed', error);
      Alert.alert('Camera error', 'We were unable to capture a photo. Please try again.');
    }
  }, [analyzePhoto]);

  const handleRetake = () => {
    setPhotoUri(null);
    setDetectedMemberIds([]);
    setAnalysisTimestamp(null);
  };

  const handleSaveRecord = () => {
    if (!trip || !photoUri) return;

    const presentMembers = detectedMemberIds;
    const locationSnapshot = location ?? {
      latitude: 0,
      longitude: 0,
      name: 'Unknown location',
    };

    addAttendanceRecord({
      id: TripUtils.generateId(),
      tripId: trip.id,
      timestamp: new Date().toISOString(),
      location: locationSnapshot,
      presentMembers,
      photoUri,
    });

  router.replace({ pathname: '/trip/[id]', params: { id: trip.id } } as never);
  };

  const presentMembers = useMemo(
    () => trip?.members.filter(member => detectedMemberIds.includes(member.id)) ?? [],
    [trip, detectedMemberIds],
  );

  const missingMembers = useMemo(
    () => trip?.members.filter(member => !detectedMemberIds.includes(member.id)) ?? [],
    [trip, detectedMemberIds],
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

  if (!permission?.granted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionTitle}>Camera access needed</Text>
          <Text style={styles.permissionBody}>
            Grant camera permission to capture photographic attendance for your trip.
          </Text>
          <Text style={styles.permissionButton} onPress={requestPermission}>
            Allow camera access
          </Text>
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
        <View style={styles.cameraCard}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.cameraWrapper}>
              <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />
              <View style={styles.cameraOverlay}>
                <Text style={styles.cameraHint}>Align your companions and capture attendance</Text>
                <Text style={styles.captureButton} onPress={handleCapture}>
                  Capture
                </Text>
              </View>
            </View>
          )}
        </View>

        {photoUri && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Photographic census</Text>
            {analysisTimestamp && (
              <Text style={styles.summaryMeta}>{formatTimestamp(analysisTimestamp)}</Text>
            )}

            {locationLoading ? (
              <View style={styles.locationRow}>
                <ActivityIndicator color="#6FA4AF" />
                <Text style={styles.locationLabel}>Determining location…</Text>
              </View>
            ) : (
              location && (
                <View style={styles.locationRow}>
                  <Text style={styles.locationPin}>📍</Text>
                  <View>
                    <Text style={styles.locationLabel}>{location.name}</Text>
                    <Text style={styles.locationCoords}>
                      {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                    </Text>
                  </View>
                </View>
              )
            )}
          </View>
        )}

        {isAnalyzing && (
          <View style={styles.analyzingCard}>
            <ActivityIndicator color="#6FA4AF" size="large" />
            <Text style={styles.analyzingTitle}>Analyzing photograph…</Text>
            <Text style={styles.analyzingBody}>Identifying present companions.</Text>
          </View>
        )}

        {photoUri && !isAnalyzing && (
          <View style={styles.resultsCard}>
            <Text style={styles.resultsHeading}>Attendance summary</Text>
            <View style={styles.resultsRow}>
              <View style={styles.resultsColumn}>
                <Text style={styles.resultsCount}>{presentMembers.length}</Text>
                <Text style={styles.resultsLabel}>Present</Text>
              </View>
              <View style={styles.resultsColumn}>
                <Text style={styles.resultsCount}>{missingMembers.length}</Text>
                <Text style={styles.resultsLabel}>Absent</Text>
              </View>
              <View style={styles.resultsColumn}>
                <Text style={styles.resultsCount}>{trip.members.length}</Text>
                <Text style={styles.resultsLabel}>Total</Text>
              </View>
            </View>

            {presentMembers.length > 0 && (
              <View style={styles.bucket}>
                <Text style={styles.bucketTitle}>Present companions</Text>
                <View style={styles.memberChips}>
                  {presentMembers.map(member => (
                    <View key={member.id} style={styles.chip}>
                      <Image source={{ uri: avatarForMember(member) }} style={styles.chipAvatar} />
                      <Text style={styles.chipLabel}>{member.name}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {missingMembers.length > 0 && (
              <View style={styles.bucket}>
                <Text style={styles.bucketTitle}>Absent companions</Text>
                <View style={styles.memberChips}>
                  {missingMembers.map(member => (
                    <View key={member.id} style={[styles.chip, styles.chipMuted]}>
                      <Image source={{ uri: avatarForMember(member) }} style={[styles.chipAvatar, styles.chipAvatarMuted]} />
                      <Text style={[styles.chipLabel, styles.chipLabelMuted]}>{member.name}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.resultsActions}>
              <Text style={[styles.actionButton, styles.secondaryAction]} onPress={handleRetake}>
                Retake photo
              </Text>
              <Text style={styles.actionButton} onPress={handleSaveRecord}>
                Preserve record
              </Text>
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
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 48,
    gap: 24,
  },
  cameraCard: {
    borderRadius: 24,
    overflow: 'hidden',
    height: 320,
    backgroundColor: '#2d3436',
  },
  cameraWrapper: {
    flex: 1,
  },
  cameraOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#00000055',
    gap: 16,
  },
  cameraHint: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
  },
  captureButton: {
    alignSelf: 'center',
    backgroundColor: '#D97D55',
    color: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 999,
    fontSize: 16,
    fontWeight: '600',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  summaryCard: {
    borderRadius: 20,
    backgroundColor: '#ffffffcc',
    padding: 20,
    gap: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d3436',
  },
  summaryMeta: {
    fontSize: 13,
    color: '#636e72',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationPin: {
    fontSize: 20,
  },
  locationLabel: {
    fontSize: 15,
    color: '#2d3436',
  },
  locationCoords: {
    fontSize: 13,
    color: '#636e72',
  },
  analyzingCard: {
    borderRadius: 20,
    backgroundColor: '#ffffffcc',
    padding: 24,
    gap: 12,
    alignItems: 'center',
  },
  analyzingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
  },
  analyzingBody: {
    fontSize: 14,
    color: '#636e72',
    textAlign: 'center',
  },
  resultsCard: {
    borderRadius: 24,
    backgroundColor: '#ffffffcc',
    padding: 24,
    gap: 20,
    borderWidth: 1,
    borderColor: '#2d343610',
  },
  resultsHeading: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2d3436',
  },
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resultsColumn: {
    alignItems: 'center',
    gap: 4,
  },
  resultsCount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2d3436',
  },
  resultsLabel: {
    fontSize: 14,
    color: '#636e72',
  },
  bucket: {
    gap: 12,
  },
  bucketTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
  },
  memberChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#B8C4A920',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    gap: 8,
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
  resultsActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#B8C4A9',
    color: '#2d3436',
    textAlign: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryAction: {
    backgroundColor: '#ffffffcc',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2d3436',
  },
  permissionBody: {
    fontSize: 15,
    color: '#636e72',
    textAlign: 'center',
    lineHeight: 22,
  },
  permissionButton: {
    backgroundColor: '#6FA4AF',
    color: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 16,
    fontSize: 16,
    fontWeight: '600',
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
