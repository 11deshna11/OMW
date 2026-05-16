import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  ScrollView, StyleSheet, SafeAreaView
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import { goToEvent, toggleDark } from './nav';

const FALLBACK = [
  { id: '1', name: 'Fabric', going_count: 847, color: '#F97316', emoji: '🎵', latitude: 51.5194, longitude: -0.1028 },
  { id: '2', name: 'Avant Gallery', going_count: 124, color: '#8B5CF6', emoji: '🎨', latitude: 51.5112, longitude: -0.1343 },
  { id: '3', name: 'The Yard', going_count: 56, color: '#14B8A6', emoji: '🌿', latitude: 51.5155, longitude: -0.1050 },
];

export default function MapScreen({ isDark }) {
  const [filter, setFilter] = useState('All');
  const [events, setEvents] = useState(FALLBACK);

  useEffect(() => {
    try {
      const { supabase } = require('./supabase');
      supabase
        .from('events')
        .select('*')
        .eq('is_live', true)
        .then(({ data }) => {
          if (data && data.length > 0) setEvents(data);
        });
    } catch (e) {}
  }, []);

  const bg     = isDark ? 'rgba(13,17,23,0.93)' : 'rgba(255,255,255,0.93)';
  const bdr    = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const dim    = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
  const trayBg = isDark ? '#0D1020' : '#FFFFFF';
  const cardBg = isDark ? 'rgba(255,255,255,0.06)' : '#F5F3EE';
  const cardBdr= isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const title  = isDark ? '#FFFFFF' : '#0D0D0D';

  return (
    <View style={styles.container}>

      {/* MAP — fills entire container */}
      <MapView
        style={StyleSheet.absoluteFillObject}
        userInterfaceStyle={isDark ? 'dark' : 'light'}
        initialRegion={{
          latitude: 51.5141, longitude: -0.1269,
          latitudeDelta: 0.025, longitudeDelta: 0.025,
        }}
        showsUserLocation
        showsCompass={false}
        showsPointsOfInterest={false}
        showsBuildings={false}
        showsTraffic={false}
      >
        {events.map(ev => (
          <React.Fragment key={ev.id}>
            <Circle
              center={{ latitude: ev.latitude, longitude: ev.longitude }}
              radius={200}
              fillColor={ev.color + '22'}
              strokeColor={ev.color + '55'}
              strokeWidth={1.5}
            />
            <Marker
              coordinate={{ latitude: ev.latitude, longitude: ev.longitude }}
              onPress={() => goToEvent(ev)}
            >
              <View style={styles.pin}>
                <View style={[styles.pinBox, { borderColor: ev.color }]}>
                  <Text style={styles.pinEmoji}>{ev.emoji}</Text>
                  <View>
                    <Text style={styles.pinName}>{ev.name}</Text>
                    <Text style={[styles.pinSub, { color: ev.color }]}>
                      {ev.going_count} going
                    </Text>
                  </View>
                </View>
                <View style={[styles.pinTail, { borderTopColor: ev.color }]} />
              </View>
            </Marker>
          </React.Fragment>
        ))}
      </MapView>

      {/* TOP — absolute on map */}
      <SafeAreaView style={styles.top}>
        <View style={styles.topRow}>
          <View style={[styles.searchBar, { backgroundColor: bg, borderColor: bdr }]}>
            <Text style={{ color: dim, fontSize: 13 }}>⌖  Search events, places...</Text>
          </View>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: bg, borderColor: bdr }]}
            onPress={toggleDark}
          >
            <Text style={{ fontSize: 18 }}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <View style={[styles.btn, { backgroundColor: bg, borderColor: bdr }]}>
            <Text style={{ fontSize: 17 }}>🔔</Text>
            <View style={styles.dot} />
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {['All', 'Nightlife', 'Arts', 'Food', 'Music'].map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.pill,
                { backgroundColor: bg, borderColor: bdr },
                filter === f && styles.pillOn,
              ]}
            >
              <Text style={[
                { fontSize: 12, fontWeight: '600', color: dim },
                filter === f && { color: 'white' },
              ]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>

      {/* TRAY — absolute, anchored to bottom of MapScreen container */}
      <View style={[styles.tray, { backgroundColor: trayBg }]}>
        <View style={[styles.handle, {
          backgroundColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'
        }]} />
        <View style={styles.trayRow}>
          <Text style={[styles.trayTitle, { color: title }]}>Nearby now</Text>
          <Text style={styles.trayCount}>{events.length} events live</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingRight: 16 }}
        >
          {events.map(ev => (
            <TouchableOpacity
              key={ev.id}
              style={[styles.card, { backgroundColor: cardBg, borderColor: cardBdr }]}
              onPress={() => goToEvent(ev)}
              activeOpacity={0.5}
            >
              <View style={styles.cardTop}>
                <View style={[styles.cardDot, { backgroundColor: ev.color }]} />
                <Text style={[styles.live, { color: dim }]}>LIVE</Text>
              </View>
              <Text style={[styles.cardName, { color: title }]}>{ev.name}</Text>
              <Text style={[styles.cardSub, { color: dim }]}>{ev.going_count} going</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  top: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 10,
  },
  topRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 14,
    paddingTop: 6, paddingBottom: 8,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1, borderWidth: 1,
    borderRadius: 15, padding: 12,
  },
  btn: {
    width: 44, height: 44, borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  dot: {
    position: 'absolute', top: 8, right: 8,
    width: 7, height: 7, borderRadius: 4,
    backgroundColor: '#F43F5E',
  },
  filters: { gap: 7, paddingHorizontal: 14, paddingBottom: 6 },
  pill: {
    borderWidth: 1, borderRadius: 100,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  pillOn: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },

  pin: { alignItems: 'center' },
  pinBox: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(10,12,20,0.95)',
    borderWidth: 1.5, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 7,
  },
  pinEmoji: { fontSize: 14 },
  pinName: { fontSize: 12, fontWeight: '700', color: 'white' },
  pinSub: { fontSize: 9, fontWeight: '600', marginTop: 1 },
  pinTail: {
    width: 0, height: 0,
    borderLeftWidth: 4, borderRightWidth: 4, borderTopWidth: 6,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },

  tray: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 150,
    borderTopLeftRadius: 22, borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  handle: {
    width: 34, height: 3, borderRadius: 2,
    alignSelf: 'center', marginBottom: 10,
  },
  trayRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  trayTitle: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
  trayCount: { fontSize: 12, color: '#3B82F6', fontWeight: '600' },
  card: {
    width: 145, borderWidth: 1,
    borderRadius: 14, padding: 11,
  },
  cardTop: {
    flexDirection: 'row', alignItems: 'center',
    gap: 5, marginBottom: 5,
  },
  cardDot: { width: 6, height: 6, borderRadius: 3 },
  live: { fontSize: 9, letterSpacing: 1.2, fontWeight: '700' },
  cardName: { fontSize: 13, fontWeight: '700', letterSpacing: -0.3, marginBottom: 2 },
  cardSub: { fontSize: 11 },
});