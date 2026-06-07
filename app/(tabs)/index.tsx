import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Icon } from "@/components/Icon";
import { ListingCard } from "@/components/ListingCard";
import { LandMap } from "@/components/LandMap";
import { SearchBar } from "@/components/SearchBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "residential", label: "Residential" },
  { key: "commercial", label: "Commercial" },
  { key: "agricultural", label: "Agricultural" },
  { key: "industrial", label: "Industrial" },
];

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { listings ,user} = useApp();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      // Hide my own listings
      if (l.createdBy === user?.phone) return false;

      // Hide sold listings
      if (l.isSold) return false;

      const matchFilter =
        filter === "all" || l.type === filter;

      const matchSearch =
        search.length === 0 ||
        l.title.toLowerCase().includes(search.toLowerCase()) ||
        l.location.toLowerCase().includes(search.toLowerCase()) ||
        l.city.toLowerCase().includes(search.toLowerCase());

      return matchFilter && matchSearch;
    });
  }, [listings, search, filter, user]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Find Your Land</Text>
            <Text style={[styles.title, { color: colors.foreground }]}>Discover Properties</Text>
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
            <Pressable
              style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push("/fraud-check")}
            >
              <Icon name="shield" size={18} color={colors.primary} />
            </Pressable>
          </View>
        </View>
        <View style={styles.searchWrap}>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search by location, type..." />
        </View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.chip,
                {
                  backgroundColor: filter === item.key ? colors.primary : colors.card,
                  borderColor: filter === item.key ? colors.primary : colors.border,
                },
              ]}
              onPress={() => { Haptics.selectionAsync(); setFilter(item.key); }}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: filter === item.key ? colors.primaryForeground : colors.foreground },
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
          <LandMap listings={filtered} height={Platform.OS === "web" ? 520 : undefined} />
          <View style={[styles.legend, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {[
              { color: "#1A6B3C", label: "Residential" },
              { color: "#2563EB", label: "Commercial" },
              { color: "#D97706", label: "Agricultural" },
              { color: "#7C3AED", label: "Industrial" },
            ].map((l) => (
              <View key={l.label} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: l.color }]} />
                <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{l.label}</Text>
              </View>
            ))}
          </View>
          <View style={[styles.countBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.countText}>{filtered.length} listings</Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 90 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="map" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No listings found</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Try adjusting your filters or search
              </Text>
            </View>
          }
          renderItem={({ item }) => <ListingCard listing={item} />}
        />
      )}

      <Pressable
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push("/add-listing");
        }}
      >
        <Icon name="plus" size={24} color="#fff" />
      </Pressable>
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
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  searchWrap: { marginBottom: 12 },
  filterRow: { paddingBottom: 10, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: "500" },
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
  fab: {
    position: "absolute", bottom: 100, right: 20,
    width: 56, height: 56, borderRadius: 28,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 8,
  },
});
