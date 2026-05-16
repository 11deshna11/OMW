import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView
} from 'react-native';

const PLACES = [
  { id: 1, name: 'Fabric', type: 'Nightclub', area: 'Farringdon', color: '#F97316', emoji: '🎵', rating: 4.9, going: 847, events: 3, tag: 'Hot' },
  { id: 2, name: 'Avant Gallery', type: 'Art Gallery', area: 'Soho', color: '#8B5CF6', emoji: '🎨', rating: 4.7, going: 124, events: 2, tag: 'Trending' },
  { id: 3, name: 'The Yard', type: 'Rooftop Bar', area: 'Shoreditch', color: '#14B8A6', emoji: '🌿', rating: 4.6, going: 56, events: 1, tag: 'Chill' },
  { id: 4, name: 'Spiritland', type: 'Music Bar', area: 'Kings Cross', color: '#FBBF24', emoji: '🎧', rating: 4.8, going: 203, events: 2, tag: 'Live' },
  { id: 5, name: 'The Barbican', type: 'Arts Centre', area: 'City', color: '#F43F5E', emoji: '🏛️', rating: 4.9, going: 412, events: 5, tag: 'Featured' },
  { id: 6, name: 'Brilliant Corners', type: 'Jazz Bar', area: 'Dalston', color: '#3B82F6', emoji: '🎺', rating: 4.7, going: 88, events: 1, tag: 'Intimate' },
];

const CATEGORIES = ['All', 'Clubs', 'Bars', 'Art', 'Music', 'Food'];

export default function PlacesScreen({ isDark }) {
  const [activecat, setActivecat] = useState('All');
  const [activePlace, setActivePlace] = useState(null);

  const bg = isDark ? '#0D0F16' : '#F5F3EE';
  const card = isDark ? 'rgba(255,255,255,0.04)' : 'white';
  const cardBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const textPrimary = isDark ? 'white' : '#0D0D0D';
  const textSub = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
  const pillBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const pillBorder = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>

      {/* ── HEADER ── */}
      <View style={[styles.header, { borderBottomColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)' }]}>
        <Text style={[styles.eyebrow, { color: textSub }]}>LONDON · TONIGHT</Text>
        <Text style={[styles.title, { color: textPrimary }]}>Places</Text>

        {/* Search */}
        <View style={[styles.search, { backgroundColor: card, borderColor: cardBorder }]}>
          <Text style={{ fontSize: 14, color: textSub }}>⌖  Search places...</Text>
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catsRow}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              onPress={() => setActivecat(cat)}
              style={[
                styles.catChip,
                { backgroundColor: pillBg, borderColor: pillBorder },
                activecat === cat && styles.catChipOn,
              ]}
            >
              <Text style={[styles.catChipText, { color: textSub }, activecat === cat && { color: 'white' }]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── FEATURED CARD ── */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>

        {/* Big featured */}
        <TouchableOpacity style={[styles.featured, { backgroundColor: PLACES[0].color + '18', borderColor: PLACES[0].color + '30' }]} activeOpacity={0.8}>
          <View style={styles.featuredTop}>
            <View style={[styles.featuredIcon, { backgroundColor: PLACES[0].color + '22' }]}>
              <Text style={{ fontSize: 32 }}>{PLACES[0].emoji}</Text>
            </View>
            <View style={[styles.featuredBadge, { backgroundColor: PLACES[0].color }]}>
              <Text style={styles.featuredBadgeText}>⚡ MOST ACTIVE</Text>
            </View>
          </View>
          <Text style={[styles.featuredName, { color: textPrimary }]}>{PLACES[0].name}</Text>
          <Text style={[styles.featuredType, { color: textSub }]}>{PLACES[0].type} · {PLACES[0].area}</Text>
          <View style={styles.featuredRow}>
            <Text style={[styles.featuredStat, { color: PLACES[0].color }]}>★ {PLACES[0].rating}</Text>
            <View style={[styles.featuredDot, { backgroundColor: textSub }]} />
            <Text style={[styles.featuredStat, { color: textSub }]}>{PLACES[0].going} going tonight</Text>
            <View style={[styles.featuredDot, { backgroundColor: textSub }]} />
            <Text style={[styles.featuredStat, { color: textSub }]}>{PLACES[0].events} events</Text>
          </View>
        </TouchableOpacity>

        {/* Section label */}
        <Text style={[styles.sectionLabel, { color: textSub }]}>ALL PLACES</Text>

        {/* Place list */}
        {PLACES.map(place => (
          <TouchableOpacity
            key={place.id}
            style={[styles.placeRow, { borderBottomColor: cardBorder }]}
            activeOpacity={0.7}
          >
            {/* Icon */}
            <View style={[styles.placeIcon, { backgroundColor: place.color + '18' }]}>
              <Text style={{ fontSize: 22 }}>{place.emoji}</Text>
            </View>

            {/* Info */}
            <View style={styles.placeInfo}>
              <View style={styles.placeNameRow}>
                <Text style={[styles.placeName, { color: textPrimary }]}>{place.name}</Text>
                <View style={[styles.placeBadge, { backgroundColor: place.color + '18', borderColor: place.color + '30' }]}>
                  <Text style={[styles.placeBadgeText, { color: place.color }]}>{place.tag}</Text>
                </View>
              </View>
              <Text style={[styles.placeType, { color: textSub }]}>{place.type} · {place.area}</Text>
              <View style={styles.placeStats}>
                <Text style={[styles.placeStat, { color: place.color }]}>★ {place.rating}</Text>
                <Text style={[styles.placeStatSep, { color: textSub }]}>·</Text>
                <Text style={[styles.placeStat, { color: textSub }]}>{place.going} going</Text>
                <Text style={[styles.placeStatSep, { color: textSub }]}>·</Text>
                <Text style={[styles.placeStat, { color: textSub }]}>{place.events} events</Text>
              </View>
            </View>

            {/* Arrow */}
            <Text style={[styles.placeArrow, { color: textSub }]}>›</Text>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // header
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4, borderBottomWidth: 1 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -1.5, marginBottom: 14 },
  search: { borderWidth: 1, borderRadius: 14, padding: 13, marginBottom: 14 },
  catsRow: { gap: 8, paddingBottom: 14 },
  catChip: { borderWidth: 1, borderRadius: 100, paddingHorizontal: 16, paddingVertical: 8 },
  catChipOn: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  catChipText: { fontSize: 12, fontWeight: '600' },

  // featured
  list: { flex: 1, paddingHorizontal: 20 },
  featured: { marginTop: 16, borderWidth: 1, borderRadius: 20, padding: 18, marginBottom: 8 },
  featuredTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  featuredIcon: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  featuredBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  featuredBadgeText: { fontSize: 9, fontWeight: '800', color: 'white', letterSpacing: 1 },
  featuredName: { fontSize: 26, fontWeight: '800', letterSpacing: -1, marginBottom: 4 },
  featuredType: { fontSize: 13, marginBottom: 12 },
  featuredRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featuredStat: { fontSize: 13, fontWeight: '600' },
  featuredDot: { width: 3, height: 3, borderRadius: 2, opacity: 0.4 },

  // section
  sectionLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginTop: 20, marginBottom: 4 },

  // place row
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1 },
  placeIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  placeInfo: { flex: 1 },
  placeNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  placeName: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
  placeBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  placeBadgeText: { fontSize: 8, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  placeType: { fontSize: 12, marginBottom: 5 },
  placeStats: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  placeStat: { fontSize: 12, fontWeight: '600' },
  placeStatSep: { fontSize: 10, opacity: 0.4 },
  placeArrow: { fontSize: 22, fontWeight: '300' },
});