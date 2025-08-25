import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const API_URL = "https://68aa3d4b909a5835049beae1.mockapi.io/appChat/messages";

// detecta se é pc ou mobile
const CURRENT_USER =
  Platform.OS === "web"
    ? "pc"
    : "mobile";

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}?sortBy=createdAt&order=desc`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error("Erro ao buscar mensagens:", err);
    }
  }, []);

  const sendMessage = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, user: CURRENT_USER }),
      });
      setText("");
      fetchMessages();
    } catch (err) {
      console.error("Erro ao enviar:", err);
    }
    setSending(false);
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <Text style={styles.title}>💬 Chat</Text>
        </View>

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Digite sua mensagem..."
            placeholderTextColor="#94a3b8"
            value={text}
            onChangeText={setText}
          />
          <TouchableOpacity
            onPress={sendMessage}
            disabled={sending}
            style={styles.sendBtn}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de mensagens */}
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View
              style={[
                styles.message,
                item.user === CURRENT_USER
                  ? styles.myMessage
                  : styles.otherMessage,
              ]}
            >
              <Text style={styles.messageText}>{item.text}</Text>
              <Text style={styles.userTag}>({item.user})</Text>
            </View>
          )}
          contentContainerStyle={{ padding: 10 }}
          inverted
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: {
    padding: 15,
    backgroundColor: "#2563eb",
    alignItems: "center",
  },
  title: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  inputRow: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 20,
    paddingHorizontal: 15,
    marginRight: 10,
    backgroundColor: "#f3f4f6",
  },
  sendBtn: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 20,
  },
  sendIcon: { color: "#fff", fontSize: 16 },
  message: {
    padding: 15,
    marginVertical: 5,
    borderRadius: 12,
    maxWidth: "70%",
  },
  myMessage: {
    backgroundColor: "#44cef8ff",
    alignSelf: "flex-end",
  },
  otherMessage: {
    backgroundColor: "#e5e7eb",
    alignSelf: "flex-start",
  },
  messageText: { color: "#111", fontSize: 17 },
  userTag: { fontSize: 15, color: "#6b7280", marginTop: 3 },
});
