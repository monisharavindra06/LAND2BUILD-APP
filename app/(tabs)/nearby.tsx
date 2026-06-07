import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/Icon";
import { WorkerCard } from "@/components/WorkerCard";
import { LandMap } from "@/components/LandMap";
import { SearchBar } from "@/components/SearchBar";
import { SAMPLE_WORKERS } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = [
  { key: "all", label: "All", icon: "grid" },
  { key: "contractor", label: "Contractors", icon: "tool" },
  { key: "labor", label: "Workers", icon: "users" },
  { key: "supplier", label: "Suppliers", icon: "package" },
];

export default function NearbyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = useMemo(() => {
    return SAMPLE_WORKERS.filter((w) => {
      const matchCat = category === "all" || w.category === category;
      const matchSearch =
        search.length === 0 ||
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.specialty.toLowerCase().includes(search.toLowerCase()) ||
        w.location.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [search, category]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Location-based</Text>
            <Text style={[styles.title, { color: colors.foreground }]}>Nearby Services</Text>
          </View>
          <View style={styles.headerBtns}>
            <View style={[styles.toggleGroup, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Pressable
                style={[styles.toggleBtn, viewMode === "list" && { backgroundColor: colors.card }]}
                onPress={() => { Haptics.selectionAsync(); setViewMode("list"); }}
              >
                <Icon name="list" size={16} color={viewMode === "list" ? colors.primary : colors.mutedForeground} />
              </Pressable>
              <Pressable
                style={[styles.toggleBtn, viewMode === "map" && { backgroundColor: colors.card }]}
                onPress={() => { Haptics.selectionAsync(); setViewMode("map"); }}
              >
                <Icon name="map" size={16} color={viewMode === "map" ? colors.primary : colors.mutedForeground} />
              </Pressable>
            </View>
            <View style={[styles.locationChip, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
              <Icon name="map-pin" size={12} color={colors.primary} />
              <Text style={[styles.locationText, { color: colors.primary }]}>Bangalore</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search contractors, workers..." />
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(c) => c.key}
          contentContainerStyle={styles.catRow}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.catChip,
                {
                  backgroundColor: category === item.key ? colors.primary : colors.card,
                  borderColor: category === item.key ? colors.primary : colors.border,
                },
              ]}
              onPress={() => { Haptics.selectionAsync(); setCategory(item.key); }}
            >
              <Icon
                name={item.icon}
                size={13}
                color={category === item.key ? colors.primaryForeground : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.catText,
                  { color: category === item.key ? colors.primaryForeground : colors.foreground },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {viewMode === "map" ? (
        <View style={styles.mapWrap}>
          <LandMap workers={filtered} height={Platform.OS === "web" ? 480 : undefined} />
          <View style={[styles.legend, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {[
              { color: "#2563EB", label: "Contractor" },
              { color: "#D97706", label: "Worker" },
              { color: "#7C3AED", label: "Supplier" },
            ].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: l.color }]} />
                <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{l.label}</Text>
              </View>
            ))}
          </View>
          <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.countText}>{filtered.length} services</Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(w) => w.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 90 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="users" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No services found</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Try a different category or search term
              </Text>
            </View>
          }
          renderItem={({ item }) => <WorkerCard worker={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 },
  greeting: { fontSize: 13 },
  title: { fontSize: 24, fontWeight: "700", marginTop: 2 },
  headerBtns: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  toggleGroup: { flexDirection: "row", borderRadius: 10, borderWidth: 1, padding: 3, gap: 2 },
  toggleBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  locationChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  locationText: { fontSize: 13, fontWeight: "600" },
  searchWrap: { marginBottom: 12 },
  catRow: { paddingBottom: 10, gap: 8 },
  catChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  catText: { fontSize: 13, fontWeight: "500" },
  list: { paddingHorizontal: 16, paddingTop: 4 },
  mapWrap: { flex: 1, paddingHorizontal: 16, paddingTop: 4, position: "relative" },
  legend: { position: "absolute", bottom: 16, left: 28, borderRadius: 10, borderWidth: 1, padding: 8, gap: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, fontWeight: "500" },
  countBadge: { position: "absolute", top: 12, right: 28, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  countText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "600" },
  emptyText: { fontSize: 14, textAlign: "center" },
});
