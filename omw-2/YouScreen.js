import React from 'react';
import {
  View, Text, ScrollView,
  TouchableOpacity, StyleSheet, SafeAreaView
} from 'react-native';

const STATS = [
  { label: 'Events Attended', value: '24' },
  { label: 'Places Saved', value: '12' },
  { label: 'Friends', value: '38' },
];

const PAST_EVENTS = [
  { id: 1, name: 'Fabric Saturday', date: 'Sat 10 May', color: '#F97316', emoji: '🎵' },
  { id: 2, name: 'Avant Gallery Opening', date: 'Fri 2 May', color: '#8B5CF6', emoji: '🎨' },
  { id: 3, name: 'The Yard Rooftop', date: 'Sat 26 Apr', color: '#14B8A6', emoji: '🌿' },
  { id: 4, name: 'Spiritland Live', date: 'Thu 17 Apr', color: '#FBBF24', emoji: '🎧' },
];

export default function YouScreen({ isDark }) {
  const bg = isDark ? '#0D0F16' : '#F5F3EE';
  const card = isDark ? 'rgba(255,255,255,0.04)' : 'white';
  const cardBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const textPrimary = isDark ? 'white' : '#0D0D0D';
  const textSub = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
  const divider = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── PROFILE HEADER ── */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: '#3B82F6' }]}>
            <Text style={styles.avatarText}>D</Text>
            <View style={styles.avatarOnline} />
          </View>
          <Text style={[styles.name, { color: textPrimary }]}>deshna</Text>
          <Text style={[styles.handle, { color: textSub }]}>@deshnashah · London</Text>

          {/* Edit profile */}
          <TouchableOpacity style={[styles.editBtn, { borderColor: cardBorder, backgroundColor: card }]}>
            <Text style={[styles.editBtnText, { color: textPrimary }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* ── STATS ROW ── */}
        <View style={[styles.statsRow, { backgroundColor: card, borderColor: cardBorder }]}>
          {STATS.map((s, i) => (
            <View key={i} style={[styles.stat, i < STATS.length - 1 && { borderRightWidth: 1, borderRightColor: divider }]}>
              <Text style={[styles.statValue, { color: textPrimary }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: textSub }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── SETTINGS BLOCK ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: textSub }]}>ACCOUNT</Text>
          {[
            { icon: '🔔', label: 'Notifications' },
            { icon: '🔒', label: 'Privacy' },
            { icon: '📍', label: 'Location Settings' },
            { icon: '👥', label: 'Friend Requests', badge: '3' },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.settingRow, { borderBottomColor: divider, backgroundColor: card }]}
              activeOpacity={0.7}
            >
              <Text style={styles.settingIcon}>{item.icon}</Text>
              <Text style={[styles.settingLabel, { color: textPrimary }]}>{item.label}</Text>
              <View style={styles.settingRight}>
                {item.badge && (
                  <View style={styles.badgePill}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
                <Text style={[styles.settingArrow, { color: textSub }]}>›</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── PAST EVENTS ── */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: textSub }]}>YOUR HISTORY</Text>
          {PAST_EVENTS.map(ev => (
            <TouchableOpacity
              key={ev.id}
              style={[styles.historyRow, { borderBottomColor: divider }]}
              activeOpacity={0.7}
            >
              <View style={[styles.historyIcon, { backgroundColor: ev.color + '18' }]}>
                <Text style={{ fontSize: 20 }}>{ev.emoji}</Text>
              </View>
              <View style={styles.historyInfo}>
                <Text style={[styles.historyName, { color: textPrimary }]}>{ev.name}</Text>
                <Text style={[styles.historyDate, { color: textSub }]}>{ev.date}</Text>
              </View>
              <View style={[styles.attendedBadge, { backgroundColor: ev.color + '18', borderColor: ev.color + '30' }]}>
                <Text style={[styles.attendedText, { color: ev.color }]}>Attended</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── SIGN OUT ── */}
        <TouchableOpacity style={[styles.signOut, { borderColor: 'rgba(244,63,94,0.2)', backgroundColor: 'rgba(244,63,94,0.06)' }]}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // profile
  profileHeader: { alignItems: 'center', paddingTop: 28, paddingBottom: 24, paddingHorizontal: 20 },
  avatar: {
    width: 80, height: 80, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14, position: 'relative',
  },
  avatarText: { fontSize: 32, fontWeight: '800', color: 'white' },
  avatarOnline: {
    position: 'absolute', bottom: 2, right: 2,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: '#4ADE80', borderWidth: 2, borderColor: '#0D0F16',
  },
  name: { fontSize: 24, fontWeight: '800', letterSpacing: -0.8, marginBottom: 4 },
  handle: { fontSize: 13, marginBottom: 16 },
  editBtn: {
    borderWidth: 1, borderRadius: 12,
    paddingHorizontal: 24, paddingVertical: 10,
  },
  editBtnText: { fontSize: 14, fontWeight: '600', letterSpacing: -0.2 },

  // stats
  statsRow: {
    flexDirection: 'row', marginHorizontal: 20, borderRadius: 16,
    borderWidth: 1, overflow: 'hidden', marginBottom: 28,
  },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statValue: { fontSize: 22, fontWeight: '800', letterSpacing: -0.8, marginBottom: 3 },
  statLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.3, textAlign: 'center' },

  // sections
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 },

  // settings
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 13,
    paddingVertical: 14, paddingHorizontal: 14,
    borderBottomWidth: 1, borderRadius: 0,
  },
  settingIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  settingLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingArrow: { fontSize: 22, fontWeight: '300' },
  badgePill: { backgroundColor: '#3B82F6', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700', color: 'white' },

  // history
  historyRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 13, paddingVertical: 13, borderBottomWidth: 1,
  },
  historyIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  historyInfo: { flex: 1 },
  historyName: { fontSize: 14, fontWeight: '700', letterSpacing: -0.3, marginBottom: 3 },
  historyDate: { fontSize: 12 },
  attendedBadge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  attendedText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },

  // sign out
  signOut: {
    marginHorizontal: 20, borderWidth: 1,
    borderRadius: 14, padding: 16, alignItems: 'center',
  },
  signOutText: { fontSize: 15, fontWeight: '700', color: '#F43F5E' },
});