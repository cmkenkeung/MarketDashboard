import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";

const BASE = "https://md-api.up.railway.app"; // ← replace with your Railway URL

type VixData      = { current: number; prev: number; change: number };
type FgData       = { value: number; prev_value: number; label: string };
type SentimentData = { overall: string; color: string; icon: string; summary: string };

function pct(current: number, prev: number) {
  if (!prev) return null;
  return ((current - prev) / prev) * 100;
}

function DeltaBadge({ current, prev }: { current: number; prev: number }) {
  const p = pct(current, prev);
  if (p === null) return null;
  const up = p >= 0;
  return (
    <View style={[styles.badge, up ? styles.badgeUp : styles.badgeDown]}>
      <Text style={[styles.badgeText, { color: up ? "#4ade80" : "#f87171" }]}>
        {up ? "▲" : "▼"} {Math.abs(p).toFixed(2)}%
      </Text>
    </View>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [vix,       setVix]       = useState<VixData | null>(null);
  const [fg,        setFg]        = useState<FgData | null>(null);
  const [sentiment, setSentiment] = useState<SentimentData | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [debugLog,  setDebugLog]  = useState<string[]>([]);

  const addLog = (msg: string) =>
    setDebugLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    addLog("Starting fetch from " + BASE);
    try {
      addLog("Fetching /vix ...");
      const v = await fetch(`${BASE}/vix`).then(r => r.json());
      addLog(`VIX OK: ${v?.current}`);
      if (v?.current !== undefined) setVix(v);

      addLog("Fetching /fear-greed ...");
      const f = await fetch(`${BASE}/fear-greed`).then(r => r.json());
      addLog(`Fear/Greed OK: ${f?.value}`);
      if (f?.value !== undefined) setFg(f);

      addLog("Fetching /sentiment ...");
      const s = await fetch(`${BASE}/sentiment`).then(r => r.json());
      addLog(`Sentiment OK: ${s?.overall}`);
      if (s?.overall) setSentiment(s);

      addLog("✅ All data loaded");
    } catch (e: any) {
      addLog("❌ ERROR: " + e.message);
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

  const goNews  = () => router.push({ pathname: "/news",  params: { log: JSON.stringify(debugLog) } });
  const goDebug = () => router.push({ pathname: "/debug", params: { log: JSON.stringify(debugLog) } });

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#00d4aa" />
      <Text style={styles.loadingText}>Loading market data...</Text>
    </View>
  );

  if (error) return (
    <View style={styles.center}>
      <Text style={{ fontSize: 40, marginBottom: 12 }}>⚠️</Text>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.btn} onPress={() => load()}>
        <Text style={styles.btnText}>Retry</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.btn, { backgroundColor: "#1a1f2e", marginTop: 8 }]} onPress={goDebug}>
        <Text style={[styles.btnText, { color: "#6b7280" }]}>🔍 View Debug Log</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor="#00d4aa" />}
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>📊 Market Dashboard</Text>
          <Text style={styles.subtitle}>Pull to refresh · Auto updates every 60s</Text>
        </View>
      </View>

      {/* ── Sentiment Conclusion ── */}
      {sentiment && (
        <View style={[styles.sentimentCard, { borderColor: sentiment.color + "55" }]}>
          <View style={styles.sentimentHeader}>
            <Text style={styles.sentimentLabel}>Market Sentiment</Text>
            <View style={[styles.sentimentPill, { backgroundColor: sentiment.color + "22" }]}>
              <Text style={[styles.sentimentPillText, { color: sentiment.color }]}>
                {sentiment.icon} {sentiment.overall}
              </Text>
            </View>
          </View>
          <Text style={styles.sentimentText}>{sentiment.summary}</Text>
        </View>
      )}

      {/* ── VIX Card ── */}
      {vix && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>VIX Volatility Index</Text>
            <Text style={styles.cardTag}>CBOE</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardValue}>{vix.current.toFixed(2)}</Text>
            {vix.prev !== undefined && <DeltaBadge current={vix.current} prev={vix.prev} />}
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardFooterText}>Prev close: {vix.prev.toFixed(2)}</Text>
            <Text style={styles.cardFooterText}>
              Day change: {vix.change >= 0 ? "+" : ""}{vix.change.toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      {/* ── Fear & Greed Card ── */}
      {fg && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Fear & Greed Index</Text>
            <Text style={styles.cardTag}>CNN</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardValue}>
              {fg.value}<Text style={styles.cardValueSub}> / 100</Text>
            </Text>
            {fg.prev_value !== undefined && <DeltaBadge current={fg.value} prev={fg.prev_value} />}
          </View>
          <View style={styles.gaugeTrack}>
            <View style={[styles.gaugeFill, {
              width: `${fg.value}%` as any,
              backgroundColor: fg.value < 30 ? "#f87171"
                : fg.value < 50 ? "#fb923c"
                : fg.value < 70 ? "#facc15" : "#4ade80"
            }]} />
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardFooterText}>Sentiment: {fg.label}</Text>
            <Text style={styles.cardFooterText}>Prev: {fg.prev_value}</Text>
          </View>
        </View>
      )}

      {/* ── Navigation Buttons ── */}
      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navBtn} onPress={goNews}>
          <Text style={styles.navBtnIcon}>📰</Text>
          <Text style={styles.navBtnText}>CNBC Headlines</Text>
          <Text style={styles.navBtnArrow}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navBtn, styles.navBtnSecondary]} onPress={goDebug}>
          <Text style={styles.navBtnIcon}>🔍</Text>
          <Text style={[styles.navBtnText, { color: "#6b7280" }]}>Debug Log</Text>
          <Text style={[styles.navBtnArrow, { color: "#374151" }]}>→</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: "#080c14" },
  content:          { padding: 20, paddingTop: 60 },
  center:           { flex: 1, backgroundColor: "#080c14", justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText:      { color: "#888", marginTop: 14, fontSize: 14 },
  errorText:        { color: "#f87171", fontSize: 15, textAlign: "center", marginBottom: 20, lineHeight: 22 },

  header:           { marginBottom: 20 },
  title:            { color: "#fff", fontSize: 24, fontWeight: "700", letterSpacing: -0.5 },
  subtitle:         { color: "#374151", fontSize: 11, marginTop: 4 },

  btn:              { backgroundColor: "#00d4aa22", borderWidth: 1, borderColor: "#00d4aa55", borderRadius: 10, paddingHorizontal: 24, paddingVertical: 12, marginBottom: 4 },
  btnText:          { color: "#00d4aa", fontWeight: "600", textAlign: "center" },

  // Sentiment
  sentimentCard:    { backgroundColor: "#0f1520", borderWidth: 1, borderRadius: 16, padding: 18, marginBottom: 14 },
  sentimentHeader:  { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sentimentLabel:   { color: "#6b7280", fontSize: 12, fontWeight: "500", letterSpacing: 0.5 },
  sentimentPill:    { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  sentimentPillText:{ fontSize: 13, fontWeight: "700", letterSpacing: 0.5 },
  sentimentText:    { color: "#9ca3af", fontSize: 14, lineHeight: 22 },

  // Metric cards
  card:             { backgroundColor: "#0f1520", borderWidth: 1, borderColor: "#1e2535", borderRadius: 16, padding: 18, marginBottom: 14 },
  cardHeader:       { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardLabel:        { color: "#6b7280", fontSize: 13, fontWeight: "500" },
  cardTag:          { color: "#374151", fontSize: 10, fontWeight: "600", letterSpacing: 1, backgroundColor: "#1a2030", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  cardRow:          { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  cardValue:        { color: "#fff", fontSize: 36, fontWeight: "700", letterSpacing: -1 },
  cardValueSub:     { color: "#4b5563", fontSize: 18, fontWeight: "400" },
  cardFooter:       { flexDirection: "row", justifyContent: "space-between" },
  cardFooterText:   { color: "#374151", fontSize: 12 },

  badge:            { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  badgeUp:          { backgroundColor: "#052e1a" },
  badgeDown:        { backgroundColor: "#2d0a0a" },
  badgeText:        { fontSize: 14, fontWeight: "700" },

  gaugeTrack:       { height: 6, backgroundColor: "#1a2030", borderRadius: 3, marginBottom: 10, overflow: "hidden" },
  gaugeFill:        { height: 6, borderRadius: 3 },

  // Nav buttons
  navRow:           { gap: 10, marginTop: 4 },
  navBtn:           { backgroundColor: "#0f1520", borderWidth: 1, borderColor: "#00d4aa33", borderRadius: 14, padding: 18, flexDirection: "row", alignItems: "center" },
  navBtnSecondary:  { borderColor: "#1e2535" },
  navBtnIcon:       { fontSize: 20, marginRight: 12 },
  navBtnText:       { flex: 1, color: "#d1d5db", fontSize: 15, fontWeight: "600" },
  navBtnArrow:      { color: "#00d4aa", fontSize: 18, fontWeight: "300" },
});
