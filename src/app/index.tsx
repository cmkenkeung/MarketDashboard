import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";

const BASE = "https://md-api.up.railway.app"; // ← replace with your Railway URL

type VixData = {
  current: number;
  prev: number;
  change: number;
  history: { date: string; close: number }[];
};

type FgData = {
  value: number;
  prev_value: number;
  label: string;
};

type NewsItem = {
  title: string;
  body: string;
};

function pctDiff(current: number, prev: number) {
  if (!prev || prev === 0) return null;
  return ((current - prev) / prev) * 100;
}

function DeltaBadge({ current, prev }: { current: number; prev: number }) {
  const pct = pctDiff(current, prev);
  if (pct === null) return null;
  const up = pct >= 0;
  return (
    <View style={[styles.badge, up ? styles.badgeUp : styles.badgeDown]}>
      <Text style={[styles.badgeText, up ? styles.badgeTextUp : styles.badgeTextDown]}>
        {up ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
      </Text>
    </View>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [vix, setVix]         = useState<VixData | null>(null);
  const [fg, setFg]           = useState<FgData | null>(null);
  const [news, setNews]       = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [debugLog, setDebugLog] = useState<string[]>([]);

  const addLog = (msg: string) => setDebugLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    setError(null);
    addLog("Starting data fetch from " + BASE);
    try {
      addLog("Fetching /vix ...");
      const v = await fetch(`${BASE}/vix`).then(r => r.json());
      addLog("VIX OK: current=" + v?.current);
      if (v?.current !== undefined) setVix(v);

      addLog("Fetching /fear-greed ...");
      const f = await fetch(`${BASE}/fear-greed`).then(r => r.json());
      addLog("Fear/Greed OK: value=" + f?.value);
      if (f?.value !== undefined) setFg(f);

      addLog("Fetching /news ...");
      const n = await fetch(`${BASE}/news`).then(r => r.json());
      addLog("News OK: " + (n?.items?.length ?? 0) + " items");
      if (Array.isArray(n?.items)) setNews(n.items);

      addLog("✅ All data loaded successfully");
    } catch (e: any) {
      const msg = "❌ ERROR: " + e.message;
      addLog(msg);
      setError("Could not load market data.\nCheck your API connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setInterval(() => load(), 60000);
    return () => clearInterval(t);
  }, []);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#00d4aa"/>
      <Text style={styles.loadingText}>Loading market data...</Text>
    </View>
  );

  if (error) return (
    <View style={styles.center}>
      <Text style={styles.errorIcon}>⚠️</Text>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={() => load()}>
        <Text style={styles.retryBtnText}>Retry</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.debugBtn} onPress={() => router.push({ pathname: "/debug", params: { log: JSON.stringify(debugLog) } })}>
        <Text style={styles.debugBtnText}>🔍 View Debug Log</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor="#00d4aa"/>}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Market Dashboard</Text>
          <Text style={styles.subtitle}>Pull down to refresh · Auto updates every 60s</Text>
        </View>
        <TouchableOpacity
          style={styles.debugBtn}
          onPress={() => router.push({ pathname: "/debug", params: { log: JSON.stringify(debugLog) } })}
        >
          <Text style={styles.debugBtnText}>🔍 Log</Text>
        </TouchableOpacity>
      </View>

      {/* VIX Card */}
      {vix && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>VIX Volatility Index</Text>
            <Text style={styles.cardTag}>CBOE</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardValue}>{vix.current.toFixed(2)}</Text>
            {vix.prev !== undefined && (
              <DeltaBadge current={vix.current} prev={vix.prev}/>
            )}
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardFooterText}>
              Prev close: {vix.prev !== undefined ? vix.prev.toFixed(2) : "—"}
            </Text>
            <Text style={styles.cardFooterText}>
              Day change: {vix.change >= 0 ? "+" : ""}{vix.change.toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      {/* Fear & Greed Card */}
      {fg && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Fear & Greed Index</Text>
            <Text style={styles.cardTag}>CNN</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardValue}>{fg.value}<Text style={styles.cardValueSub}> / 100</Text></Text>
            {fg.prev_value !== undefined && (
              <DeltaBadge current={fg.value} prev={fg.prev_value}/>
            )}
          </View>
          {/* Gauge bar */}
          <View style={styles.gaugeTrack}>
            <View style={[styles.gaugeFill, { width: `${fg.value}%` as any, backgroundColor: fg.value < 30 ? "#f87171" : fg.value < 50 ? "#fb923c" : fg.value < 70 ? "#facc15" : "#4ade80" }]}/>
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardFooterText}>Sentiment: {fg.label}</Text>
            <Text style={styles.cardFooterText}>
              Prev: {fg.prev_value !== undefined ? fg.prev_value : "—"}
            </Text>
          </View>
        </View>
      )}

      {/* News Section */}
      {news.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>🌐 Macro News</Text>
          {news.map((item, i) => (
            <View key={i} style={styles.newsCard}>
              <Text style={styles.newsTitle}>{item.title}</Text>
              <Text style={styles.newsBody}>{item.body}</Text>
            </View>
          ))}
        </>
      )}

      <View style={{ height: 40 }}/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: "#080c14" },
  content:         { padding: 20, paddingTop: 60 },
  center:          { flex: 1, backgroundColor: "#080c14", justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText:     { color: "#888", marginTop: 14, fontSize: 14, letterSpacing: 0.5 },
  errorIcon:       { fontSize: 44, marginBottom: 12 },
  errorText:       { color: "#f87171", fontSize: 15, textAlign: "center", marginBottom: 20, lineHeight: 22 },
  retryBtn:        { backgroundColor: "#00d4aa22", borderWidth: 1, borderColor: "#00d4aa55", borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12, marginBottom: 12 },
  retryBtnText:    { color: "#00d4aa", fontWeight: "600" },

  header:          { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
  title:           { color: "#fff", fontSize: 24, fontWeight: "700", letterSpacing: -0.5 },
  subtitle:        { color: "#444", fontSize: 11, marginTop: 4 },

  debugBtn:        { backgroundColor: "#1a1f2e", borderWidth: 1, borderColor: "#2a3040", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  debugBtnText:    { color: "#6b7280", fontSize: 12, fontWeight: "500" },

  card:            { backgroundColor: "#0f1520", borderWidth: 1, borderColor: "#1e2535", borderRadius: 16, padding: 18, marginBottom: 14 },
  cardHeader:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardLabel:       { color: "#6b7280", fontSize: 13, fontWeight: "500", letterSpacing: 0.3 },
  cardTag:         { color: "#374151", fontSize: 10, fontWeight: "600", letterSpacing: 1, backgroundColor: "#1a2030", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  cardRow:         { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  cardValue:       { color: "#fff", fontSize: 36, fontWeight: "700", letterSpacing: -1 },
  cardValueSub:    { color: "#4b5563", fontSize: 18, fontWeight: "400" },
  cardFooter:      { flexDirection: "row", justifyContent: "space-between" },
  cardFooterText:  { color: "#374151", fontSize: 12 },

  badge:           { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  badgeUp:         { backgroundColor: "#052e1a" },
  badgeDown:       { backgroundColor: "#2d0a0a" },
  badgeText:       { fontSize: 14, fontWeight: "700" },
  badgeTextUp:     { color: "#4ade80" },
  badgeTextDown:   { color: "#f87171" },

  gaugeTrack:      { height: 6, backgroundColor: "#1a2030", borderRadius: 3, marginBottom: 10, overflow: "hidden" },
  gaugeFill:       { height: 6, borderRadius: 3 },

  sectionTitle:    { color: "#fff", fontSize: 16, fontWeight: "600", marginBottom: 12, marginTop: 8 },
  newsCard:        { backgroundColor: "#0f1520", borderWidth: 1, borderColor: "#1e2535", borderRadius: 12, padding: 16, marginBottom: 10 },
  newsTitle:       { color: "#d1d5db", fontWeight: "600", fontSize: 14, marginBottom: 6 },
  newsBody:        { color: "#6b7280", fontSize: 13, lineHeight: 19 },
});
