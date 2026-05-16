import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { registerGoToEvent, registerSetDark } from './nav';
import LoginScreen from './LoginScreen';
import MapScreen from './MapScreen';
import FriendsScreen from './FriendsScreen';
import EventDetailScreen from './EventDetailScreen';
import CreateEventScreen from './CreateEventScreen';
import PlacesScreen from './PlacesScreen';
import YouScreen from './YouScreen';
import MessagesScreen from './MessagesScreen';
import DMScreen from './DMScreen';

export default function App() {
  const [screen, setScreen] = useState('login');
  const [activeTab, setActiveTab] = useState('map');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isDark, setIsDark] = useState(true);
  const [selectedConv, setSelectedConv] = useState(null);
  const [dmUser, setDmUser] = useState(null);
  const [dmColor, setDmColor] = useState('#3B82F6');
  const [dmInitial, setDmInitial] = useState('?');

  useEffect(() => {
    registerGoToEvent((ev) => {
      setSelectedEvent(ev);
      setScreen('event');
    });
    registerSetDark(setIsDark);
  }, []);

  const navBg = isDark ? '#0A0C14' : '#F5F3EE';
  const navBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)';
  const ic = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.3)';

  if (screen === 'login') return <LoginScreen onLogin={() => setScreen('main')} />;
  if (screen === 'create') return <CreateEventScreen onBack={() => setScreen('main')} />;
  if (screen === 'event' && selectedEvent) {
    return (
      <EventDetailScreen
        event={selectedEvent}
        isDark={isDark}
        onBack={() => { setSelectedEvent(null); setScreen('main'); }}
      />
    );
  }
  if (screen === 'dm' && selectedConv) {
    return (
      <DMScreen
        conversation={selectedConv}
        otherUser={dmUser}
        otherColor={dmColor}
        otherInitial={dmInitial}
        isDark={isDark}
        onBack={() => { setSelectedConv(null); setScreen('main'); }}
      />
    );
  }

  const openDM = (conv, user, color, initial) => {
    setSelectedConv(conv);
    setDmUser(user);
    setDmColor(color);
    setDmInitial(initial);
    setScreen('dm');
  };

  return (
    <View style={[styles.root, { backgroundColor: navBg }]}>
      <View style={styles.screens}>
        {activeTab === 'map'      && <MapScreen isDark={isDark} />}
        {activeTab === 'friends'  && <FriendsScreen isDark={isDark} />}
        {activeTab === 'messages' && <MessagesScreen isDark={isDark} onOpenDM={openDM} />}
        {activeTab === 'places'   && <PlacesScreen isDark={isDark} />}
        {activeTab === 'you'      && <YouScreen isDark={isDark} />}
      </View>

      <View style={[styles.nav, { backgroundColor: navBg, borderTopColor: navBorder }]}>
        <TouchableOpacity style={styles.ni} onPress={() => setActiveTab('map')}>
          <Text style={[styles.icon, { color: ic }, activeTab === 'map' && styles.on]}>⊕</Text>
          <Text style={[styles.label, { color: ic }, activeTab === 'map' && styles.on]}>MAP</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.ni} onPress={() => setActiveTab('friends')}>
          <Text style={[styles.icon, { color: ic }, activeTab === 'friends' && styles.on]}>◎</Text>
          <Text style={[styles.label, { color: ic }, activeTab === 'friends' && styles.on]}>FRIENDS</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.ni} onPress={() => setScreen('create')}>
          <View style={styles.plus}>
            <Text style={styles.plusText}>＋</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.ni} onPress={() => setActiveTab('messages')}>
          <Text style={[styles.icon, { color: ic }, activeTab === 'messages' && styles.on]}>💬</Text>
          <Text style={[styles.label, { color: ic }, activeTab === 'messages' && styles.on]}>DMs</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.ni} onPress={() => setActiveTab('you')}>
          <Text style={[styles.icon, { color: ic }, activeTab === 'you' && styles.on]}>○</Text>
          <Text style={[styles.label, { color: ic }, activeTab === 'you' && styles.on]}>YOU</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screens: { flex: 1 },
  nav: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop: 8, paddingBottom: 20,
    paddingHorizontal: 8,
  },
  ni: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  icon: { fontSize: 22 },
  label: { fontSize: 9, fontWeight: '600', letterSpacing: 0.8 },
  on: { color: '#3B82F6' },
  plus: {
    width: 52, height: 52, borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#3B82F6', shadowOpacity: 0.5, shadowRadius: 14,
    marginBottom: 4,
  },
  plusText: { fontSize: 28, color: 'white', fontWeight: '300', lineHeight: 34 },
});

