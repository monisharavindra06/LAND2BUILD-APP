import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "@/components/Icon";
import { useColors } from "@/hooks/useColors";
import { LandListing } from "@/constants/data";
import { useApp } from "@/context/AppContext";

type Props = { listing: LandListing; compact?: boolean };

const TYPE_COLORS: Record<string, string> = {
  residential: "#16A34A",
  commercial: "#2563EB",
  agricultural: "#D97706",
  industrial: "#7C3AED",
};

export function ListingCard({ listing, compact }: Props) {
  const colors = useColors();
  const { savedIds, toggleSave } = useApp();
  const saved = savedIds.includes(listing.id);
  const hasImage = listing.images.length > 0;

  const formatPrice = (p: number) => {
    if (p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
    if (p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
    return `₹${p.toLocaleString()}`;
  };

  const formatSize = (s: number, u: string) => {
    if (u === "sqft") return `${s.toLocaleString()} sqft`;
    if (u === "acres") return `${s} acres`;
    return `${s} sqm`;
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.95 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
        compact && styles.compact,
      ]}
      onPress={() => router.push(`/listing/${listing.id}`)}
    >
      <View
        style={[
          styles.imagePlaceholder,
          { backgroundColor: colors.muted },
          compact && styles.compactImage,
        ]}
      >
        {hasImage ? (
          <Image
            source={{ uri: listing.images[0] }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <Icon name="map-pin" size={compact ? 24 : 32} color={colors.mutedForeground} />
        )}

        <View style={[styles.typeTag, { backgroundColor: TYPE_COLORS[listing.type] + "DD" }]}>
          <Text style={styles.typeText}>
            {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}
          </Text>
        </View>

        {listing.verified && (
          <View style={[styles.verifiedBadge, { backgroundColor: colors.primary }]}>
            <Icon name="check" size={10} color="#fff" />
          </View>
        )}

        {listing.images.length > 1 && !compact && (
          <View style={[styles.photoCountBadge, { backgroundColor: "rgba(0,0,0,0.55)" }]}>
            <Icon name="camera" size={10} color="#fff" />
            <Text style={styles.photoCountText}>{listing.images.length}</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {listing.title}
          </Text>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleSave(listing.id);
            }}
            hitSlop={8}
          >
            <Icon name="heart" size={18} color={saved ? "#EF4444" : colors.mutedForeground} />
          </Pressable>
        </View>

        <View style={styles.row}>
          <Text style={[styles.price, { color: colors.primary }]}>
            {formatPrice(listing.price)}
          </Text>
          <Text style={[styles.size, { color: colors.mutedForeground }]}>
            {formatSize(listing.size, listing.sizeUnit)}
          </Text>
        </View>

        <View style={[styles.row, { marginTop: 6 }]}>
          <Icon name="map-pin" size={12} color={colors.mutedForeground} />
          <Text style={[styles.location, { color: colors.mutedForeground }]} numberOfLines={1}>
            {listing.location}
          </Text>
        </View>

        {!compact && (
          <View style={[styles.row, { marginTop: 8 }]}>
            <View style={styles.ratingRow}>
              <Icon name="star" size={12} color="#F59E0B" />
              <Text style={[styles.rating, { color: colors.foreground }]}>
                {listing.rating}
              </Text>
            </View>
            <Text style={[styles.ownerText, { color: colors.mutedForeground }]}>
              {listing.ownerName}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, overflow: "hidden", marginBottom: 12 },
  compact: { flexDirection: "row" },
  imagePlaceholder: {
    height: 175,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  compactImage: { width: 110, height: 110 },
  typeTag: { position: "absolute", top: 10, left: 10, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  typeText: { fontSize: 11, fontWeight: "700", color: "#fff" },
  verifiedBadge: {
    position: "absolute", top: 10, right: 10,
    width: 22, height: 22, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  photoCountBadge: {
    position: "absolute", bottom: 10, right: 10,
    flexDirection: "row", alignItems: "center",
    gap: 4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10,
  },
  photoCountText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  body: { padding: 12, flex: 1 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  title: { fontSize: 14, fontWeight: "600", flex: 1 },
  price: { fontSize: 18, fontWeight: "700" },
  size: { fontSize: 13 },
  location: { fontSize: 12, marginLeft: 4, flex: 1 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  rating: { fontSize: 13, fontWeight: "600" },
  ownerText: { fontSize: 12 },
});
