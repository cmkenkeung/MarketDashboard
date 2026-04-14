import React, { useEffect, useState } from "react";
import { View, Text, FlatList, RefreshControl, StyleSheet } from "react-native";
import { fetchVix, fetchFearGreed, fetchNews } from "./api";

export default function App() {
  const [vix, setVix]         = useState(null);
  const [fg, setFg]           = useState(null);
  const [news, setNews]       = useState([]);
  const [refreshing, setRef]  = useState(false);

  const load = async () => {
    const [v, f, n] = await Promise.all([fetchVix(), fetchFearGreed(), fetchNews()]);
    setVix(v);  setFg(f);  setNews(n.items);
  };

  useEffect(() => { load(); }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <FlatList
      style={styles.container}
      data={news}
      keyExtractor={(_, i) => String(i)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load}/>}
      ListHeaderComponent={() => (
        <View>
          <Text style={styles.title}>📊 Market Dashboard</Text>
          {vix && (
            <View style={styles.card}>
              <Text style={styles.label}>VIX</Text>
              <Text style={styles.value}>{vix.current.toFixed(2)}</Text>
              <Text style={styles.delta}>{vix.change > 0 ? "▲" : "▼"} {Math.abs(vix.change).toFixed(2)}</Text>
            </View>
          )}
          {fg && (
            <View style={styles.card}>
              <Text style={styles.label}>Fear & Greed</Text>
              <Text style={styles.value}>{fg.value} / 100</Text>
              <Text style={styles.delta}>{fg.label}</Text>
            </View>
          )}
          <Text style={styles.sectionHeader}>🌐 Macro News</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.newsTitle}>{item.title}</Text>
          <Text style={styles.newsBody}>{item.body}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: "#0f0f14", padding: 16 },
  title:         { fontSize: 22, fontWeight: "600", color: "#fff", marginBottom: 16 },
  card:          { backgroundColor: "#1c1c26", borderRadius: 12, padding: 16, marginBottom: 12 },
  label:         { color: "#888", fontSize: 13 },
  value:         { color: "#fff", fontSize: 28, fontWeight: "700" },
  delta:         { color: "#4ade80", fontSize: 14, marginTop: 4 },
  sectionHeader: { color: "#fff", fontSize: 16, fontWeight: "600", marginVertical: 12 },
  newsTitle:     { color: "#fff", fontWeight: "600", marginBottom: 4 },
  newsBody:      { color: "#aaa", fontSize: 13 },
});