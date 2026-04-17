import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, Linking, RefreshControl
} from "react-native";
import { useRouter } from "expo-router";

const BASE = "https://your-app.up.railway.app"; // ← replace with your Railway URL

type NewsItem = {
  title: string;
  body: string;
  link: string;
  pubDate: string;
  source: string;
};

function formatDate(raw: string) {
  try {
    const d = new Date(raw);
    return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return raw;
  }
}

export default function NewsPage() {
  const router = useRouter();
  const [news,      setNews]      = useState<NewsItem[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [lastUpdate,setLastUpdate]= useState("");

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    try {
      const n = await fetch(`${BASE}/news`).then(r => r.json());
      if (Array.isArray(n?.items)) {
        setNews(n.items);
        setLastUpdate(new Date().toLocaleTimeString());
      }
    } catch (e: any) {
      setError("Could not load headlines.\n" + e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openLink = (url: string) => {
    if (url) Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>CNBC Headlines</Text>
          {lastUpdate ? <Text style={styles.updateText}>Updated {lastUpdate}</Text> : null}
        </View>
        <View style={{ width: 60 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#00d4aa" />
          <Text style={styles.loadingText}>Fetching headlines...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={{ fontSize: 36, marginBottom: 12 }}>📡</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => load()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor="#00d4aa" />}
        >
          <Text style={styles.count}>{news.length} headlines · pull to refresh</Text>
          {news.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.card}
              activeOpacity={0.75}
              onPress={() => openLink(item.link)}
            >
              <View style={styles.cardTop}>
                <View style={styles.sourcePill}>
                  <Text style={styles.sourceText}>{item.source}</Text>
                </View>
                {item.pubDate ? (
                  <Text style={styles.dateText}>{formatDate(item.pubDate)}</Text>
                ) : null}
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.body ? (
                <Text style={styles.cardBody} numberOfLines={3}>{item.body}</Text>
              ) : null}
              {item.link ? (
                <Text style={styles.readMore}>Read on CNBC →</Text>
              ) : null}
            </TouchableOpacity>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: "#080c14" },
  center:       { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText:  { color: "#888", marginTop: 14, fontSize: 14 },
  errorText:    { color: "#f87171", textAlign: "center", marginBottom: 20, lineHeight: 22 },
  retryBtn:     { backgroundColor: "#00d4aa22", borderWidth: 1, borderColor: "#00d4aa55", borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12 },
  retryBtnText: { color: "#00d4aa", fontWeight: "600" },

  header:       { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "#1a2030" },
  backBtn:      { width: 60 },
  backText:     { color: "#00d4aa", fontSize: 15 },
  headerCenter: { alignItems: "center" },
  title:        { color: "#fff", fontSize: 17, fontWeight: "600" },
  updateText:   { color: "#374151", fontSize: 11, marginTop: 2 },

  list:         { padding: 16 },
  count:        { color: "#374151", fontSize: 12, marginBottom: 14, textAlign: "center" },

  card:         { backgroundColor: "#0f1520", borderWidth: 1, borderColor: "#1e2535", borderRadius: 14, padding: 16, marginBottom: 12 },
  cardTop:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sourcePill:   { backgroundColor: "#c53030", borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  sourceText:   { color: "#fff", fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  dateText:     { color: "#374151", fontSize: 11 },
  cardTitle:    { color: "#e5e7eb", fontSize: 15, fontWeight: "600", lineHeight: 22, marginBottom: 8 },
  cardBody:     { color: "#6b7280", fontSize: 13, lineHeight: 19, marginBottom: 10 },
  readMore:     { color: "#00d4aa", fontSize: 12, fontWeight: "500" },
});
