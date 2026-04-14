import React from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function DebugPage() {
  const router = useRouter();
  const { log } = useLocalSearchParams<{ log: string }>();

  let lines: string[] = [];
  try {
    lines = JSON.parse(log ?? "[]");
  } catch {
    lines = ["Could not parse log data."];
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Debug Log</Text>
        <Text style={styles.count}>{lines.length} entries</Text>
      </View>

      {/* Log lines */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {lines.length === 0 ? (
          <Text style={styles.empty}>No log entries yet.</Text>
        ) : (
          lines.map((line, i) => {
            const isError   = line.includes("❌");
            const isSuccess = line.includes("✅");
            const isOk      = line.includes("OK:");
            return (
              <View key={i} style={[
                styles.logLine,
                isError   && styles.logLineError,
                isSuccess && styles.logLineSuccess,
                isOk      && styles.logLineOk,
              ]}>
                <Text style={[
                  styles.logText,
                  isError   && styles.logTextError,
                  isSuccess && styles.logTextSuccess,
                  isOk      && styles.logTextOk,
                ]}>
                  {line}
                </Text>
              </View>
            );
          })
        )}
        <View style={{ height: 40 }}/>
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: "#4ade80" }]}/><Text style={styles.legendText}>Success</Text></View>
        <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: "#f87171" }]}/><Text style={styles.legendText}>Error</Text></View>
        <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: "#60a5fa" }]}/><Text style={styles.legendText}>Data received</Text></View>
        <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: "#6b7280" }]}/><Text style={styles.legendText}>Info</Text></View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: "#080c14" },

  header:         { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "#1a2030" },
  backBtn:        { paddingVertical: 6, paddingRight: 12 },
  backText:       { color: "#00d4aa", fontSize: 15 },
  title:          { color: "#fff", fontSize: 17, fontWeight: "600" },
  count:          { color: "#374151", fontSize: 12 },

  scroll:         { flex: 1 },
  scrollContent:  { padding: 16 },
  empty:          { color: "#4b5563", textAlign: "center", marginTop: 40, fontSize: 14 },

  logLine:        { backgroundColor: "#0f1520", borderRadius: 8, padding: 10, marginBottom: 6, borderLeftWidth: 3, borderLeftColor: "#1e2535" },
  logLineError:   { borderLeftColor: "#f87171", backgroundColor: "#1a0a0a" },
  logLineSuccess: { borderLeftColor: "#4ade80", backgroundColor: "#030f07" },
  logLineOk:      { borderLeftColor: "#60a5fa", backgroundColor: "#050d1a" },
  logText:        { color: "#6b7280", fontSize: 12, fontFamily: "monospace", lineHeight: 18 },
  logTextError:   { color: "#f87171" },
  logTextSuccess: { color: "#4ade80" },
  logTextOk:      { color: "#60a5fa" },

  legend:         { flexDirection: "row", justifyContent: "space-around", padding: 16, borderTopWidth: 1, borderTopColor: "#1a2030", backgroundColor: "#080c14" },
  legendItem:     { flexDirection: "row", alignItems: "center", gap: 6 },
  dot:            { width: 8, height: 8, borderRadius: 4 },
  legendText:     { color: "#4b5563", fontSize: 11 },
});
