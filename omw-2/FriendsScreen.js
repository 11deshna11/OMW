import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, ActivityIndicator
} from 'react-native';
import { supabase } from './supabase';

const FRIENDS = [
  { id: 1, name: 'kai', initial: 'K', color: '#F97316', status: 'At Fabric · Dancing', tag: 'Live', tagColor: '#F97316', online: true, time: 'now' },
  { id: 2, name: 'maya.s', initial: 'M', color: '#8B5CF6', status: 'Heading to Fabric', tag: 'OMW', tagColor: '#8B5CF6', online: true, time: '4m' },
  { id: 3, name: 'jamie', initial: 'J', color: '#14B8A6', status: 'At Avant Gallery', tag: 'Live', tagColor: '#14B8A6', online: true, time: 'now' },
  { id: 4, name: 'alex', initial: 'A', color: '#4B5563', status: 'Last seen 2h ago', tag: null, online: false, time: '2h' },
  { id: 5, name: 'priya', initial: 'P', color: '#F43F5E', status: 'At The Yard · Rooftop', tag: 'Live', tagColor: '#F43F5E', online: true, time: 'now' },
  { id: 6, name: 'sam', initial: 'S', color: '#FBBF24', status: 'Heading to Avant Gallery', tag: 'OMW', tagColor: '#FBBF24', online: true, time: '8m' },
];

const CONV_COLORS = {
  'kai': '#F97316', 'maya.s': '#8B5CF6',
  'jamie': '#14B8A6', 'priya': '#F43F5E', 'sam': '#FBBF24',
};
const CONV_INITIALS = {
  'kai': 'K', 'maya.s': 'M',
  'jamie': 'J', 'priya': 'P', 'sam': 'S',
};

export default function FriendsScreen({ isDark, onOpenDM }) {
  const [mode, setMode] = useState('friends'); // 'friends' | 'messages'
  const [conversations, setConversations] = useState([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [friendFilter, setFriendFilter] = useState('All');

  const bg = isDark ? '#0D0F16' : '#F5F3EE';
  const card = isDark ? 'rgba(255,255,255,0.04)' : 'white';
  const cardBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
  const textPrimary = isDark ? 'white' : '#0D0D0D';
  const textSub = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
  const divider = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const switchBg = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  useEffect(() => {
    fetchConversations();
    const sub = supabase
      .channel('convs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, fetchConversations)
      .subscribe();
    return () => supabase.removeChannel(sub);
  }, []);

  const fetchConversations = async () => {
    const { data } = await supabase
      .from('conversations')
      .select('*, events(name, emoji, color)')
      .or('user_one.eq.you,user_two.eq.you')
      .order('last_message_at', { ascending: false });
    if (data) setConversations(data);
    setLoadingConvs(false);
  };

  const getOtherUser = (conv) =>
    conv.user_one === 'you' ? conv.user_two : conv.user_one;

  const formatTime = (ts) => {
    if (!ts) return '';
    const diff = new Date() - new Date(ts);
    if (diff < 60000) return 'now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return `${Math.floor(diff / 86400000)}d`;
  };

  const liveCount = FRIENDS.filter(f => f.tag === 'Live').length;
  const omwCount = FRIENDS.filter(f => f.tag === 'OMW').length;

  const filtered = FRIENDS.filter(f => {
    if (friendFilter === 'All') return true;
    if (friendFilter === 'Live') return f.tag === 'Live';
    if (friendFilter === 'OMW') return f.tag === 'OMW';
    if (friendFilter === 'Offline') return !f.online;
    return true;
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>

      {/* ── HEADER ── */}
      <View style={[styles.header, { borderBottomColor: divider }]}>
        <Text style={[styles.title, { color: textPrimary }]}>Social</Text>

        {/* Mode switcher */}
        <View style={[styles.switcher, { backgroundColor: switchBg }]}>
          <TouchableOpacity
            style={[styles.switchBtn, mode === 'friends' && styles.switchBtnOn]}
            onPress={() => setMode('friends')}
          >
            <Text style={[
              styles.switchText,
              { color: textSub },
              mode === 'friends' && styles.switchTextOn,
            ]}>Friends</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switchBtn, mode === 'messages' && styles.switchBtnOn]}
            onPress={() => setMode('messages')}
          >
            <Text style={[
              styles.switchText,
              { color: textSub },
              mode === 'messages' && styles.switchTextOn,
            ]}>Messages</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── FRIENDS MODE ── */}
      {mode === 'friends' && (
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* Live summary */}
          <View style={styles.summaryRow}>
            <View style={[styles.summaryPill, { backgroundColor: 'rgba(74,222,128,0.1)', borderColor: 'rgba(74,222,128,0.2)' }]}>
              <View style={[styles.summaryDot, { backgroundColor: '#4ADE80' }]} />
              <Text style={[styles.summaryText, { color: '#4ADE80' }]}>{liveCount} out right now</Text>
            </View>
            <View style={[styles.summaryPill, { backgroundColor: 'rgba(59,130,246,0.1)', borderColor: 'rgba(59,130,246,0.2)' }]}>
              <View style={[styles.summaryDot, { backgroundColor: '#3B82F6' }]} />
              <Text style={[styles.summaryText, { color: '#3B82F6' }]}>{omwCount} on the way</Text>
            </View>
          </View>

          {/* Filter pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {['All', 'Live', 'OMW', 'Offline'].map(f => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.filterPill,
                  { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                  friendFilter === f && styles.filterPillOn,
                ]}
                onPress={() => setFriendFilter(f)}
              >
                <Text style={[
                  styles.filterText,
                  { color: textSub },
                  friendFilter === f && { color: 'white' },
                ]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Friend list */}
          <View style={styles.list}>
            {filtered.map(friend => (
              <TouchableOpacity
                key={friend.id}
                style={[styles.friendRow, { borderBottomColor: divider }]}
                activeOpacity={0.7}
              >
                <View style={styles.avatarWrap}>
                  <View style={[styles.avatar, { backgroundColor: friend.color }]}>
                    <Text style={styles.avatarText}>{friend.initial}</Text>
                  </View>
                  <View style={[
                    styles.statusDot,
                    { backgroundColor: friend.online ? '#4ADE80' : '#6B7280' },
                    { borderColor: bg }
                  ]} />
                </View>
                <View style={styles.friendInfo}>
                  <Text style={[styles.friendName, { color: textPrimary }]}>{friend.name}</Text>
                  <Text style={[styles.friendStatus, { color: textSub }]}>{friend.status}</Text>
                  {friend.tag && (
                    <View style={[
                      styles.tag,
                      { backgroundColor: friend.tagColor + '18', borderColor: friend.tagColor + '30' }
                    ]}>
                      <Text style={[styles.tagText, { color: friend.tagColor }]}>{friend.tag}</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.friendTime, { color: textSub }]}>{friend.time}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Invite block */}
          <TouchableOpacity style={[styles.inviteBlock, { backgroundColor: isDark ? '#0D0D0D' : '#0D0D0D', }]}>
            <View>
              <Text style={styles.inviteTitle}>Invite friends</Text>
              <Text style={styles.inviteSub}>See where your crew is tonight</Text>
            </View>
            <View style={styles.inviteIcon}>
              <Text style={{ fontSize: 20, color: 'white' }}>＋</Text>
            </View>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* ── MESSAGES MODE ── */}
      {mode === 'messages' && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {loadingConvs ? (
            <ActivityIndicator color="#3B82F6" style={{ marginTop: 40 }} />
          ) : conversations.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyIcon}>💬</Text>
              <Text style={[styles.emptyTitle, { color: textPrimary }]}>No messages yet</Text>
              <Text style={[styles.emptySub, { color: textSub }]}>
                Attend an event and connect with people you meet
              </Text>
            </View>
          ) : (
            <View>
              <Text style={[styles.convSection, { color: textSub }]}>MET AT EVENTS</Text>
              {conversations.map(conv => {
                const other = getOtherUser(conv);
                const color = CONV_COLORS[other] || '#3B82F6';
                const initial = CONV_INITIALS[other] || other[0].toUpperCase();
                const event = conv.events;
                return (
                  <TouchableOpacity
                    key={conv.id}
                    style={[styles.convRow, { borderBottomColor: divider }]}
                    onPress={() => onOpenDM && onOpenDM(conv, other, color, initial)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.avatarWrap}>
                      <View style={[styles.avatar, { backgroundColor: color }]}>
                        <Text style={styles.avatarText}>{initial}</Text>
                      </View>
                      <View style={[styles.statusDot, { backgroundColor: '#4ADE80', borderColor: bg }]} />
                    </View>
                    <View style={styles.friendInfo}>
                      <View style={styles.convTopRow}>
                        <Text style={[styles.friendName, { color: textPrimary }]}>{other}</Text>
                        <Text style={[styles.friendTime, { color: textSub }]}>
                          {formatTime(conv.last_message_at)}
                        </Text>
                      </View>
                      <Text style={[styles.friendStatus, { color: textSub }]} numberOfLines={1}>
                        {conv.last_message}
                      </Text>
                      {event && (
                        <View style={[
                          styles.tag,
                          {
                            backgroundColor: (event.color || '#3B82F6') + '18',
                            borderColor: (event.color || '#3B82F6') + '30'
                          }
                        ]}>
                          <Text style={[styles.tagText, { color: event.color || '#3B82F6' }]}>
                            {event.emoji} Met at {event.name}
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28, fontWeight: '800', letterSpacing: -1,
  },

  // mode switcher
  switcher: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
  },
  switchBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 10,
  },
  switchBtnOn: { backgroundColor: '#3B82F6' },
  switchText: { fontSize: 13, fontWeight: '600' },
  switchTextOn: { color: 'white' },

  // summary
  summaryRow: {
    flexDirection: 'row', gap: 10,
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8,
  },
  summaryPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, borderRadius: 100,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  summaryDot: { width: 6, height: 6, borderRadius: 3 },
  summaryText: { fontSize: 12, fontWeight: '600' },

  // filters
  filtersRow: { gap: 8, paddingHorizontal: 20, paddingBottom: 12 },
  filterPill: {
    borderWidth: 1, borderRadius: 100,
    paddingHorizontal: 16, paddingVertical: 7,
  },
  filterPillOn: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  filterText: { fontSize: 12, fontWeight: '600' },

  // friends
  list: { paddingHorizontal: 20 },
  friendRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 13, paddingVertical: 13, borderBottomWidth: 1,
  },
  avatarWrap: { position: 'relative', flexShrink: 0 },
  avatar: {
    width: 46, height: 46, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: 'white' },
  statusDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 12, height: 12, borderRadius: 6, borderWidth: 2,
  },
  friendInfo: { flex: 1 },
  friendName: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3, marginBottom: 3 },
  friendStatus: { fontSize: 12, marginBottom: 4 },
  friendTime: { fontSize: 11, fontWeight: '500' },
  tag: {
    alignSelf: 'flex-start', borderWidth: 1,
    borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3,
  },
  tagText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },

  // invite
  inviteBlock: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20, marginTop: 16,
    borderRadius: 16, padding: 16,
  },
  inviteTitle: { fontSize: 15, fontWeight: '700', color: 'white', letterSpacing: -0.3 },
  inviteSub: { fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 },
  inviteIcon: {
    width: 36, height: 36, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },

  // messages
  convSection: {
    fontSize: 10, fontWeight: '700', letterSpacing: 2,
    textTransform: 'uppercase',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8,
  },
  convRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 13, paddingVertical: 13,
    paddingHorizontal: 20, borderBottomWidth: 1,
  },
  convTopRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 3,
  },

  // empty
  emptyWrap: {
    alignItems: 'center', paddingTop: 80, paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5, marginBottom: 8, textAlign: 'center' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
});