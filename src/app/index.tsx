import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";

const BASE = "https://md-api.up.railway.app"; // ← double check this

export default function App() {
  const [log, setLog] = useState<string[]>(["App started..."]);
  const [vix, setVix] = useState<any>(null);
  const [fg,  setFg]  = useState<any>(null);
  const [news, setNews] = useState<any[]>([]);

  const addLog = (msg: string) => setLog(prev => [...prev, msg]);

  const load = async () => {
    addLog("Fetching data from: " + BASE);
    try {
      addLog("Calling /vix ...");
      const v = await fetch(`${BASE}/vix`).then(r => r.json());
      addLog("VIX response: " + JSON.stringify(v).slice(0, 80));
      setVix(v);

      addLog("Calling /fear-greed ...");
      const f = await fetch(`${BASE}/fear-greed`).then(r => r.json());
      addLog("Fear/Greed response: " + JSON.stringify(f));
      setFg(f);

      addLog("Calling /news ...");
      const n = await fetch(`${BASE}/news`).then(r => r.json());
      addLog("News response: " + JSON.stringify(n).slice(0, 80));
      setNews(n.items ?? []);

      addLog("✅ All data loaded!");
    } catch (e: any) {
      addLog("❌ ERROR: " + e.message);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔍 Debug Mode</Text>

      {/* Debug log */}
      <View style={styles.logBox}>
        {log.map((line, i) => (
          <Text key={i} style={styles.logLine}>{line}</Text>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={load}>
        <Text style={styles.buttonText}>Retry</Text>
      </TouchableOpacity>

      {/* Show data if loaded */}
      {vix?.current !== undefined && (
        <View style={styles.card}>
          <Text style={styles.label}>VIX</Text>
          <Text style={styles.value}>{vix.current.toFixed(2)}</Text>
        </View>
      )}

      {fg?.value !== undefined && (
        <View style={styles.card}>
          <Text style={styles.label}>Fear & Greed</Text>
          <Text style={styles.value}>{fg.value} / 100 — {fg.label}</Text>
        </View>
      )}

      {news.map((item, i) => (
        <View key={i} style={styles.card}>
          <Text style={styles.newsTitle}>{item.title}</Text>
          <Text style={styles.newsBody}>{item.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: "#0f0f14", padding: 16, paddingTop: 60 },
  title:      { color: "#fff", fontSize: 20, fontWeight: "600", marginBottom: 12 },
  logBox:     { backgroundColor: "#111827", borderRadius: 10, padding: 12, marginBottom: 16 },
  logLine:    { color: "#86efac", fontSize: 12, fontFamily: "monospace", marginBottom: 4 },
  button:     { backgroundColor: "#7c3aed", borderRadius: 10, padding: 14, alignItems: "center", marginBottom: 16 },
  buttonText: { color: "#fff", fontWeight: "600" },
  card:       { backgroundColor: "#1c1c26", borderRadius: 12, padding: 16, marginBottom: 12 },
  label:      { color: "#888", fontSize: 13 },
  value:      { color: "#fff", fontSize: 26, fontWeight: "700" },
  newsTitle:  { color: "#fff", fontWeight: "600", marginBottom: 4 },
  newsBody:   { color: "#aaa", fontSize: 13 },
});