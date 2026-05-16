import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, SafeAreaView, ScrollView,
  Switch, Alert, ActivityIndicator
} from 'react-native';
import { supabase } from './supabase';

const GOOGLE_API_KEY = 'AIzaSyCKm_1_jbDTDajEL0639BRIBICO3l_zK3s';
const CATEGORIES = ['Nightlife', 'Arts', 'Music', 'Food', 'Sports', 'Social', 'Private'];
const EMOJIS = ['🎵', '🎨', '🌿', '🎧', '🏛️', '🎉', '🍕', '⭐', '🔥', '💜'];
const COLORS = ['#F97316', '#8B5CF6', '#14B8A6', '#FBBF24', '#F43F5E', '#3B82F6'];

export default function CreateEventScreen({ onBack }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [locationText, setLocationText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [price, setPrice] = useState('Free');
  const [category, setCategory] = useState('Nightlife');
  const [emoji, setEmoji] = useState('🎵');
  const [color, setColor] = useState('#F97316');
  const [privacy, setPrivacy] = useState('public');
  const [groupChat, setGroupChat] = useState(true);
  const [loading, setLoading] = useState(false);
  const timer = useRef(null);

  const searchPlaces = (text) => {
    setLocationText(text);
    setSelectedLocation(null);

    if (text.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setLoadingPlaces(true);
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&key=${GOOGLE_API_KEY}&language=en`
        );
        const data = await response.json();
        if (data.status === 'OK' && data.predictions) {
          setSuggestions(data.predictions);
          setShowSuggestions(true);
        } else {
          console.log('Places API status:', data.status, data.error_message);
          setSuggestions([]);
        }
      } catch (e) {
        console.log('Places fetch error:', e);
      }
      setLoadingPlaces(false);
    }, 350);
  };

  const selectPlace = async (place) => {
    setLocationText(place.description);
    setShowSuggestions(false);
    setSuggestions([]);
    setLoadingPlaces(true);

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=geometry,formatted_address,name&key=${GOOGLE_API_KEY}`
      );
      const data = await response.json();
      if (data.result?.geometry?.location) {
        setSelectedLocation({
          name: place.description,
          address: data.result.formatted_address,
          latitude: data.result.geometry.location.lat,
          longitude: data.result.geometry.location.lng,
        });
      }
    } catch (e) {
      console.log('Place details error:', e);
    }
    setLoadingPlaces(false);
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Give your event a name!');
      return;
    }
    if (!selectedLocation && !locationText.trim()) {
      Alert.alert('Location required', 'Search and select a location!');
      return;
    }

    setLoading(true);

    const lat = selectedLocation?.latitude ?? (51.5141 + (Math.random() - 0.5) * 0.02);
    const lng = selectedLocation?.longitude ?? (-0.1269 + (Math.random() - 0.5) * 0.02);
    const locName = selectedLocation?.address ?? locationText;

    const { error } = await supabase.from('events').insert({
      name: name.trim(),
      description: description.trim(),
      location_name: locName,
      latitude: lat,
      longitude: lng,
      color,
      emoji,
      category,
      going_count: 1,
      is_live: true,
      verified: false,
      group_chat_enabled: groupChat,
      price: price.trim() || 'Free',
      starts_at: new Date().toISOString(),
      ends_at: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    });

    setLoading(false);

    if (!error) {
      Alert.alert('🎉 Event is live!', 'Your event is now on the map.', [
        { text: "Let's go!", onPress: onBack }
      ]);
    } else {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Event</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {/* BASICS */}
          <Text style={styles.sectionLabel}>BASICS</Text>

          <View style={styles.field}>
            <Text style={styles.fieldLbl}>EVENT NAME *</Text>
            <TextInput
              style={styles.fieldInput}
              placeholder="What's happening?"
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLbl}>DESCRIPTION</Text>
            <TextInput
              style={[styles.fieldInput, { height: 70, textAlignVertical: 'top' }]}
              placeholder="Tell people what to expect..."
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>

          {/* LOCATION */}
          <Text style={styles.sectionLabel}>LOCATION</Text>

          <View style={[styles.field, showSuggestions && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderBottomWidth: 0 }]}>
            <Text style={styles.fieldLbl}>SEARCH ANYWHERE IN THE WORLD</Text>
            <View style={styles.locationRow}>
              <TextInput
                style={[styles.fieldInput, { flex: 1 }]}
                placeholder="Type a place, venue, city, address..."
                placeholderTextColor="rgba(255,255,255,0.2)"
                value={locationText}
                onChangeText={searchPlaces}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {loadingPlaces
                ? <ActivityIndicator color="#3B82F6" size="small" style={{ marginLeft: 8 }} />
                : selectedLocation
                  ? <Text style={styles.tick}>✓</Text>
                  : <Text style={styles.searchIc}>🔍</Text>
              }
            </View>

            {/* Selected location confirmed */}
            {selectedLocation && (
              <View style={styles.confirmed}>
                <Text style={{ fontSize: 16 }}>📍</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.confirmedName} numberOfLines={1}>
                    {selectedLocation.address}
                  </Text>
                  <Text style={styles.confirmedCoords}>
                    {selectedLocation.latitude.toFixed(5)}, {selectedLocation.longitude.toFixed(5)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => {
                  setSelectedLocation(null);
                  setLocationText('');
                }}>
                  <Text style={styles.confirmedClear}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Suggestions dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <View style={styles.dropdown}>
              {suggestions.map((place, i) => (
                <TouchableOpacity
                  key={place.place_id}
                  style={[
                    styles.suggestionRow,
                    i < suggestions.length - 1 && styles.suggestionDivider
                  ]}
                  onPress={() => selectPlace(place)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.suggestionPin}>📍</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.suggestionMain} numberOfLines={1}>
                      {place.structured_formatting?.main_text || place.description}
                    </Text>
                    {place.structured_formatting?.secondary_text ? (
                      <Text style={styles.suggestionSec} numberOfLines={1}>
                        {place.structured_formatting.secondary_text}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* CATEGORY */}
          <Text style={styles.sectionLabel}>CATEGORY</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
            style={{ marginBottom: 10 }}
          >
            {CATEGORIES.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.chip, category === c && styles.chipOn]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.chipText, category === c && { color: 'white' }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* EMOJI */}
          <View style={styles.field}>
            <Text style={styles.fieldLbl}>EMOJI</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {EMOJIS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[
                    styles.emojiBtn,
                    emoji === e && { borderColor: 'rgba(255,255,255,0.5)', backgroundColor: 'rgba(255,255,255,0.1)' }
                  ]}
                  onPress={() => setEmoji(e)}
                >
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* COLOR */}
          <View style={styles.field}>
            <Text style={styles.fieldLbl}>COLOR</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {COLORS.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorBtn,
                    { backgroundColor: c },
                    color === c && { borderWidth: 3, borderColor: 'white' }
                  ]}
                  onPress={() => setColor(c)}
                />
              ))}
            </View>
          </View>

          {/* DETAILS */}
          <Text style={styles.sectionLabel}>DETAILS</Text>

          <View style={styles.field}>
            <Text style={styles.fieldLbl}>PRICE</Text>
            <TextInput
              style={styles.fieldInput}
              placeholder="e.g. Free, £10, $5-15"
              placeholderTextColor="rgba(255,255,255,0.2)"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          {/* VISIBILITY */}
          <View style={styles.field}>
            <Text style={styles.fieldLbl}>VISIBILITY</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[
                { key: 'public', label: 'PUBLIC', icon: '🌍' },
                { key: 'private', label: 'PRIVATE', icon: '🔒' },
                { key: 'link', label: 'LINK ONLY', icon: '🔗' },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.tog,
                    privacy === opt.key && styles.togOn
                  ]}
                  onPress={() => setPrivacy(opt.key)}
                >
                  <Text style={{ fontSize: 18 }}>{opt.icon}</Text>
                  <Text style={[
                    styles.togLbl,
                    privacy === opt.key && { color: '#14B8A6' }
                  ]}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* GROUP CHAT */}
          <View style={[styles.field, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
            <View>
              <Text style={{ fontSize: 15, fontWeight: '600', color: 'white', marginBottom: 3 }}>
                Enable Group Chat
              </Text>
              <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
                Let attendees chat in real-time
              </Text>
            </View>
            <Switch
              value={groupChat}
              onValueChange={setGroupChat}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#14B8A6' }}
              thumbColor="white"
            />
          </View>

          {/* CREATE BUTTON */}
          <TouchableOpacity
            style={[
              styles.createBtn,
              { backgroundColor: color },
              loading && { opacity: 0.6 }
            ]}
            onPress={handleCreate}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="white" />
              : <Text style={styles.createBtnText}>🚀 Put it on the Map</Text>
            }
          </TouchableOpacity>

          <View style={{ height: 60 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090B12' },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { fontSize: 16, color: 'white' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: 'white', letterSpacing: -0.3 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionLabel: {
    fontSize: 10, fontWeight: '700',
    color: 'rgba(255,255,255,0.28)',
    letterSpacing: 2, textTransform: 'uppercase',
    marginBottom: 10, marginTop: 20,
  },
  field: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16, padding: 14, marginBottom: 10,
  },
  fieldLbl: {
    fontSize: 9, fontWeight: '700',
    color: 'rgba(255,255,255,0.28)',
    letterSpacing: 1.5, marginBottom: 8,
  },
  fieldInput: { fontSize: 15, fontWeight: '500', color: 'white', padding: 0 },
  locationRow: { flexDirection: 'row', alignItems: 'center' },
  tick: { fontSize: 16, color: '#14B8A6', fontWeight: '700', marginLeft: 8 },
  searchIc: { fontSize: 16, marginLeft: 8, opacity: 0.4 },
  confirmed: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 10,
    backgroundColor: 'rgba(20,184,166,0.08)',
    borderWidth: 1, borderColor: 'rgba(20,184,166,0.2)',
    borderRadius: 10, padding: 10,
  },
  confirmedName: { fontSize: 13, fontWeight: '600', color: 'white', marginBottom: 2 },
  confirmedCoords: { fontSize: 10, color: 'rgba(255,255,255,0.35)' },
  confirmedClear: { fontSize: 14, color: 'rgba(255,255,255,0.3)', padding: 4 },
  dropdown: {
    backgroundColor: '#12141E',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderTopWidth: 0,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    marginBottom: 10,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, padding: 13,
  },
  suggestionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  suggestionPin: { fontSize: 15 },
  suggestionMain: { fontSize: 14, fontWeight: '600', color: 'white', marginBottom: 2 },
  suggestionSec: { fontSize: 11, color: 'rgba(255,255,255,0.4)' },
  chip: {
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 100, paddingHorizontal: 16, paddingVertical: 8,
  },
  chipOn: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  chipText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.4)' },
  emojiBtn: {
    width: 44, height: 44, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  colorBtn: { width: 32, height: 32, borderRadius: 16 },
  tog: {
    flex: 1, paddingVertical: 12, borderRadius: 13,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center', gap: 5,
  },
  togOn: {
    borderColor: 'rgba(20,184,166,0.4)',
    backgroundColor: 'rgba(20,184,166,0.06)',
  },
  togLbl: {
    fontSize: 9, fontWeight: '700',
    color: 'rgba(255,255,255,0.3)', letterSpacing: 0.8,
  },
  createBtn: { borderRadius: 18, padding: 18, alignItems: 'center', marginTop: 20 },
  createBtnText: { fontSize: 17, fontWeight: '800', color: 'white', letterSpacing: -0.3 },
});