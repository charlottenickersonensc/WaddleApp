import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

type CreateTripInput = {
  name: string;
  date: string;
};

export type Member = {
  id: string;
  name: string;
  photoUri?: string | null;
};

export type Trip = {
  id: string;
  name: string;
  date: string;
  members: Member[];
};

export type AttendanceRecord = {
  id: string;
  tripId: string;
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  presentMembers: string[];
  photoUri: string;
};

export type TripContextValue = {
  trips: Trip[];
  attendanceRecords: AttendanceRecord[];
  createTrip: (input: CreateTripInput) => Trip;
  updateTrip: (trip: Trip) => void;
  addAttendanceRecord: (record: AttendanceRecord) => void;
  getTripById: (id: string) => Trip | undefined;
  getRecordsForTrip: (tripId: string) => AttendanceRecord[];
};

const TripContext = createContext<TripContextValue | undefined>(undefined);

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const TripProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

  const createTrip = useCallback((input: CreateTripInput) => {
    const newTrip: Trip = {
      id: generateId(),
      name: input.name.trim(),
      date: input.date,
      members: [],
    };

    setTrips(prev => [...prev, newTrip]);
    return newTrip;
  }, []);

  const updateTrip = useCallback((updatedTrip: Trip) => {
    setTrips(prev => prev.map(trip => (trip.id === updatedTrip.id ? updatedTrip : trip)));
  }, []);

  const addAttendanceRecord = useCallback((record: AttendanceRecord) => {
    setAttendanceRecords(prev => [...prev, record]);
  }, []);

  const getTripById = useCallback(
    (id: string) => trips.find(trip => trip.id === id),
    [trips],
  );

  const getRecordsForTrip = useCallback(
    (tripId: string) => attendanceRecords.filter(record => record.tripId === tripId),
    [attendanceRecords],
  );

  const value = useMemo(
    () => ({
      trips,
      attendanceRecords,
      createTrip,
      updateTrip,
      addAttendanceRecord,
      getTripById,
      getRecordsForTrip,
    }),
    [trips, attendanceRecords, createTrip, updateTrip, addAttendanceRecord, getTripById, getRecordsForTrip],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
};

export function useTripStore() {
  const context = useContext(TripContext);

  if (!context) {
    throw new Error('useTripStore must be used within a TripProvider');
  }

  return context;
}

export const TripUtils = {
  generateId,
};
