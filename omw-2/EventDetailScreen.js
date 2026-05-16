import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { supabase } from './supabase';

export default function EventDetailScreen({ event, onBack }) {
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [attendees, setAttendees] = useState([]);
  const [eventData, setEventData] = useState(event || {});
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const color = eventData.color || '#F97316';
  const name = eventData.name || 'Event';
  const going = eventData.going_count || 0;
  const verified = eventData.verified || false;
  const chatEnabled = eventData.group_chat_enabled !== false;
  const price = eventData.price || 'Free';
  const description = eventData.description || '';

  useEffect(() => {
    if (!event?.id) { setLoading(false); return; }
    fetchAll();

    // Real-time messages
    const sub = supabase
      .channel('messages_' + event.id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'event_messages',
        filter: `event_id=eq.${event.id}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => supabase.removeChannel(sub);
  }, [event?.id]);

  const fetchAll = async () => {
    setLoading(true);

    // Fetch fresh event data
    const { data: ev } = await supabase
      .from('events')
      .select('*')
      .eq('id', event.id)
      .single();
    if (ev) setEventData(ev);

    // Fetch attendees
    const { data: att } = await supabase
      .from('event_attendees')
      .select('*')
      .eq('event_id', event.id)
      .limit(8);
    if (att) setAttendees(att);

    // Fetch messages
    const { data: msgs } = await supabase
      .from('event_messages')
      .select('*')
      .eq('event_id', event.id)
      .order('created_at', { ascending: true })
      .limit(50);
    if (msgs) setMessages(msgs);

    setLoading(false);
  };

  const sendMessage = async () => {
    if (!newMsg.trim() || !event?.id) return;
    setSending(true);
    await supabase.from('event_messages').insert({
      event_id: event.id,
      user_name: 'you',
      user_initial: 'Y',
      user_color: '#3B82F6',
      message: newMsg.trim(),
    });
    setNewMsg('');
    setSending(false);
  };

  const markGoing = async () => {
    if (!event?.id) return;
    await supabase.from('event_attendees').insert({
      event_id: event.id,
      user_name: 'you',
      user_initial: 'Y',
      user_color: '#3B82F6',
    });
    await supabase
      .from('events')
      .update({ going_count: (going + 1) })
      .eq('id', event.id);
    setEventData(prev => ({ ...prev, going_count: (prev.going_count || 0) + 1 }));
  };

  const COLORS = ['#F97316', '#8B5CF6', '#14B8A6', '#FBBF24', '#F43F5E', '#3B82F6'];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* ── HERO ── */}
      <View style={styles.hero}>
        <View style={[styles.heroBg, { backgroundColor: '#100810' }]} />
        <View style={[styles.blob1, { backgroundColor: color + '88' }]} />
        <View style={styles.blob2} />
        <Text style={styles.heroArt}>{name.slice(0, 3).toUpperCase()}</Text>
        <View style={styles.heroFade} />
      </View>

      {/* ── CONTROLS ── */}
      <SafeAreaView style={styles.controls}>
        <TouchableOpacity style={styles.ctrlBtn} onPress={onBack}>
          <Text style={styles.ctrlIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.livePill}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>
            {eventData.is_live ? `LIVE · ${going} INSIDE` : 'UPCOMING'}
          </Text>
        </View>
        <TouchableOpacity style={styles.ctrlBtn}>
          <Text style={styles.ctrlIcon}>↗</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView
        style={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title + verified */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{name}</Text>
          {verified && (
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓ Verified</Text>
            </View>
          )}
        </View>

        {/* Tags */}
        <View style={styles.tags}>
          <View style={[styles.tag, { borderColor: color + '44' }]}>
            <Text style={[styles.tagText, { color }]}>{price}</Text>
          </View>
          {eventData.category && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{eventData.category.toUpperCase()}</Text>
            </View>
          )}
          {eventData.location_name && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>📍 {eventData.location_name}</Text>
            </View>
          )}
        </View>

        {/* Description */}
        {description !== '' && (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>ABOUT</Text>
            <Text style={styles.descText}>{description}</Text>
          </View>
        )}

        {/* Who's going */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>WHO'S GOING</Text>
            <Text style={[styles.cardCount, { color }]}>{going} confirmed</Text>
          </View>
          {loading ? (
            <ActivityIndicator color={color} />
          ) : (
            <View style={styles.avatarRow}>
              {attendees.length > 0 ? (
                attendees.map((a, i) => (
                  <View
                    key={a.id}
                    style={[
                      styles.avatar,
                      { backgroundColor: COLORS[i % COLORS.length], marginLeft: i === 0 ? 0 : -8 }
                    ]}
                  >
                    <Text style={styles.avatarText}>{a.user_initial || '?'}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>Be the first to go!</Text>
              )}
            </View>
          )}
          <TouchableOpacity
            style={[styles.goingBtn, { borderColor: color + '44' }]}
            onPress={markGoing}
          >
            <Text style={[styles.goingBtnText, { color }]}>＋ I'm Going</Text>
          </TouchableOpacity>
        </View>

        {/* Group Chat */}
        {chatEnabled && (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>GROUP CHAT</Text>
            {loading ? (
              <ActivityIndicator color={color} style={{ marginTop: 8 }} />
            ) : messages.length === 0 ? (
              <Text style={styles.emptyText}>No messages yet. Start the conversation!</Text>
            ) : (
              messages.map((m, i) => (
                <View
                  key={m.id || i}
                  style={[
                    styles.msgRow,
                    m.user_name === 'you' && styles.msgRowMe,
                    i > 0 && { marginTop: 10 }
                  ]}
                >
                  {m.user_name !== 'you' && (
                    <View style={[styles.msgAv, { backgroundColor: m.user_color || '#3B82F6' }]}>
                      <Text style={styles.msgAvText}>{m.user_initial || '?'}</Text>
                    </View>
                  )}
                  <View style={[
                    styles.msgBubble,
                    m.user_name === 'you' ? styles.msgBubbleMe : styles.msgBubbleThem
                  ]}>
                    {m.user_name !== 'you' && (
                      <Text style={styles.msgName}>{m.user_name}</Text>
                    )}
                    <Text style={[
                      styles.msgText,
                      m.user_name === 'you' && { color: 'white' }
                    ]}>{m.message}</Text>
                  </View>
                </View>
              ))
            )}

            {/* Message input */}
            <View style={styles.msgInput}>
              <TextInput
                style={styles.msgField}
                placeholder="Message the group..."
                placeholderTextColor="rgba(255,255,255,0.25)"
                value={newMsg}
                onChangeText={setNewMsg}
                onSubmitEditing={sendMessage}
                returnKeyType="send"
              />
              <TouchableOpacity
                style={[styles.sendBtn, { backgroundColor: color }]}
                onPress={sendMessage}
                disabled={sending}
              >
                <Text style={styles.sendIcon}>↑</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* CTA */}
        <TouchableOpacity
          style={[styles.cta, { backgroundColor: color }]}
          onPress={markGoing}
          activeOpacity={0.85}
        >
          <View>
            <Text style={styles.ctaPrice}>{price}</Text>
            <Text style={styles.ctaSub}>Tap to confirm you're going</Text>
          </View>
          <View style={styles.ctaBtn}>
            <Text style={styles.ctaBtnText}>I'm Going →</Text>
          </View>
        </TouchableOpacity>

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0F16' },

  hero: { height: 260, overflow: 'hidden', position: 'relative' },
  heroBg: { ...StyleSheet.absoluteFillObject },
  blob1: { position: 'absolute', width: 260, height: 260, borderRadius: 130, top: -60, right: -40, opacity: 0.55 },
  blob2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, bottom: -40, left: -30, backgroundColor: '#8B5CF666' },
  heroArt: { position: 'absolute', bottom: 10, left: 16, fontSize: 120, fontWeight: '900', color: 'rgba(255,255,255,0.04)', letterSpacing: -8 },
  heroFade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, backgroundColor: 'transparent' },

  controls: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, zIndex: 10 },
  ctrlBtn: { width: 38, height: 38, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  ctrlIcon: { fontSize: 16, color: 'white' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(244,63,94,0.15)', borderWidth: 1, borderColor: 'rgba(244,63,94,0.3)', borderRadius: 100, paddingHorizontal: 14, paddingVertical: 7 },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#F87171' },
  liveText: { fontSize: 9, color: '#F87171', letterSpacing: 1.5, fontWeight: '700' },

  body: { flex: 1, paddingHorizontal: 18, paddingTop: 16 },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' },
  title: { fontSize: 32, fontWeight: '800', color: 'white', letterSpacing: -1, lineHeight: 34 },
  verifiedBadge: { backgroundColor: 'rgba(59,130,246,0.15)', borderWidth: 1, borderColor: 'rgba(59,130,246,0.3)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  verifiedText: { fontSize: 11, color: '#3B82F6', fontWeight: '700' },

  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  tag: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.45)', letterSpacing: 0.5 },

  card: { backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 18, padding: 16, marginBottom: 12 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardLabel: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.28)', letterSpacing: 1.5, marginBottom: 8 },
  cardCount: { fontSize: 13, fontWeight: '700' },
  descText: { fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 22 },
  emptyText: { fontSize: 13, color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' },

  avatarRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#0D0F16', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 12, fontWeight: '800', color: 'white' },
  goingBtn: { borderWidth: 1, borderRadius: 12, padding: 10, alignItems: 'center', marginTop: 4 },
  goingBtnText: { fontSize: 13, fontWeight: '700' },

  msgRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgAv: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  msgAvText: { fontSize: 10, fontWeight: '800', color: 'white' },
  msgBubble: { maxWidth: '75%', borderRadius: 14, padding: 10 },
  msgBubbleThem: { backgroundColor: 'rgba(255,255,255,0.07)', borderTopLeftRadius: 4 },
  msgBubbleMe: { backgroundColor: '#3B82F6', borderTopRightRadius: 4 },
  msgName: { fontSize: 9, color: 'rgba(255,255,255,0.4)', fontWeight: '600', letterSpacing: 0.5, marginBottom: 3 },
  msgText: { fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 18 },

  msgInput: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 14 },
  msgField: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 11, fontSize: 13, color: 'white' },
  sendBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sendIcon: { fontSize: 16, color: 'white', fontWeight: '700' },

  cta: { borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  ctaPrice: { fontSize: 26, fontWeight: '800', color: 'white', letterSpacing: -1 },
  ctaSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  ctaBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', borderRadius: 13, paddingHorizontal: 20, paddingVertical: 12 },
  ctaBtnText: { fontSize: 14, fontWeight: '700', color: 'white' },
});