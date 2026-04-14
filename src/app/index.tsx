import React, { useEffect, useState } from "react";
import { View, Text, FlatList, RefreshControl, StyleSheet, ActivityIndicator } from "react-native";

const BASE = "https://your-app.up.railway.app"; // your Railway URL

export default function App() {
  const [vix, setVix]        = useState<any>(null);
  const [fg, setFg]          = useState<any>(null);
  const [news, setNews]      = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [v, f, n] = await Promise.all([
        fetch(`${BASE}/vix`).then(r => r.json()),
        fetch(`${BASE}/fear-greed`).then(r => r.json()),
        fetch(`${BASE}/news`).then(r => r.json()),
      ]);
      setVix(v);
      setFg(f);
      setNews(n.items);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#7c3aed"/>
      <Text style={styles.loadingText}>Loading market data...</Text>
    </View>
  );

  return (
    <FlatList
      style={styles.container}
      data={news}
      keyExtractor={(_, i) => String(i)}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load}/>}
      ListHeaderComponent={() => (
        <View>
          <Text style={styles.title}>📊 Market Dashboard</Text>

          {vix && (
            <View style={styles.card}>
              <Text style={styles.label}>VIX Volatility Index</Text>
              <Text style={styles.value}>{vix.current.toFixed(2)}</Text>
              <Text style={vix.change > 0 ? styles.deltaUp : styles.deltaDown}>
                {vix.change > 0 ? "▲" : "▼"} {Math.abs(vix.change).toFixed(2)}
              </Text>
            </View>
          )}

          {fg && (
            <View style={styles.card}>
              <Text style={styles.label}>CNN Fear & Greed Index</Text>
              <Text style={styles.value}>{fg.value} / 100</Text>
              <Text style={styles.deltaDown}>{fg.label}</Text>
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
  center:        { flex: 1, backgroundColor: "#0f0f14", justifyContent: "center", alignItems: "center" },
  loadingText:   { color: "#888", marginTop: 12, fontSize: 14 },
  title:         { fontSize: 22, fontWeight: "600", color: "#fff", marginBottom: 16, marginTop: 40 },
  card:          { backgroundColor: "#1c1c26", borderRadius: 12, padding: 16, marginBottom: 12 },
  label:         { color: "#888", fontSize: 13, marginBottom: 4 },
  value:         { color: "#fff", fontSize: 28, fontWeight: "700" },
  deltaUp:       { color: "#f87171", fontSize: 14, marginTop: 4 },
  deltaDown:     { color: "#4ade80", fontSize: 14, marginTop: 4 },
  sectionHeader: { color: "#fff", fontSize: 16, fontWeight: "600", marginVertical: 12 },
  newsTitle:     { color: "#fff", fontWeight: "600", marginBottom: 4 },
  newsBody:      { color: "#aaa", fontSize: 13 },
});