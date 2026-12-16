import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../_layout';
import { addMessage, getMessagesByOrderId } from '../../../services/database';
import { ChatMessage } from '../../../types/chat';

export default function ChatScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    if (!orderId) return;
    const data = await getMessagesByOrderId(String(orderId));
    setMessages(data);
  }, [orderId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || !orderId || !user) return;
    setSending(true);
    try {
      await addMessage({
        order_id: String(orderId),
        sender_name: user.name,
        sender_role: user.role === 'client' ? 'client' : 'driver',
        message: trimmed,
      });
      setText('');
      await load();
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Chat do Pedido</Text>
      <Text style={styles.sub}>Pedido #{orderId} • Motorista ↔ Remetente (local)</Text>

      <FlatList
        data={messages}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma mensagem ainda.</Text>}
        renderItem={({ item }) => {
          const mine = item.sender_name === user?.name;
          return (
            <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
              <Text style={styles.sender}>
                {item.sender_name} ({item.sender_role === 'client' ? 'Remetente' : 'Motorista'})
              </Text>
              <Text style={styles.msg}>{item.message}</Text>
            </View>
          );
        }}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Digite uma mensagem..."
            placeholderTextColor="#718096"
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={sending}>
            <Text style={styles.sendText}>{sending ? '...' : 'Enviar'}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F1E' },
  header: { color: 'white', fontSize: 24, fontWeight: 'bold', paddingHorizontal: 16, paddingTop: 16 },
  sub: { color: '#A0AEC0', paddingHorizontal: 16, paddingBottom: 8 },
  list: { padding: 16, gap: 8 },
  empty: { color: '#A0AEC0', textAlign: 'center', marginTop: 24 },
  bubble: { maxWidth: '85%', padding: 10, borderRadius: 10 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#1F6F5C' },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#1A202C' },
  sender: { color: '#A0AEC0', fontSize: 11, marginBottom: 4 },
  msg: { color: 'white', fontSize: 15 },
  inputRow: { flexDirection: 'row', padding: 12, gap: 8, borderTopWidth: 1, borderTopColor: '#1A202C' },
  input: {
    flex: 1,
    backgroundColor: '#1A202C',
    color: 'white',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sendBtn: { backgroundColor: '#34D399', borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: '#0A0F1E', fontWeight: 'bold' },
});
