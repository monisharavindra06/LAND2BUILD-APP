import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/Icon";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width: SCREEN_W } = Dimensions.get("window");

const TYPE_COLORS: Record<string, string> = {
  residential: "#16A34A",
  commercial: "#2563EB",
  agricultural: "#D97706",
  industrial: "#7C3AED",
};

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { listings, savedIds, toggleSave } = useApp();
  const listing = listings.find((l) => l.id === id);
  const saved = savedIds.includes(id ?? "");
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  if (!listing) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Listing not found</Text>
      </View>
    );
  }

  const hasImages = listing.images.length > 0;
  const imageHeight = 280;

  const formatPrice = (p: number) => {
    if (p >= 10000000) return `₹${(p / 10000000).toFixed(1)} Crore`;
    if (p >= 100000) return `₹${(p / 100000).toFixed(1)} Lakh`;
    return `₹${p.toLocaleString()}`;
  };

  const formatSize = (s: number, u: string) => {
    if (u === "sqft") return `${s.toLocaleString()} sq.ft`;
    if (u === "acres") return `${s} acres`;
    return `${s} sq.m`;
  };

  const pricePerSqft = listing.sizeUnit === "sqft" ? Math.round(listing.price / listing.size) : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad + 90 }}>
        {/* Gallery */}
        <View style={[styles.galleryWrap, { height: imageHeight }]}>
          {hasImages ? (
            <>
              <FlatList
                data={listing.images}
                keyExtractor={(uri, i) => uri + i}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  setActiveImageIdx(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W));
                }}
                renderItem={({ item }) => (
                  <Image source={{ uri: item }} style={{ width: SCREEN_W, height: imageHeight }} resizeMode="cover" />
                )}
              />
              {listing.images.length > 1 && (
                <View style={styles.dotsRow}>
                  {listing.images.map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.dot,
                        { backgroundColor: i === activeImageIdx ? "#fff" : "rgba(255,255,255,0.45)", width: i === activeImageIdx ? 18 : 7 },
                      ]}
                    />
                  ))}
                </View>
              )}
              <View style={[styles.photoPill, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
                <Icon name="camera" size={12} color="#fff" />
                <Text style={styles.photoPillText}>{activeImageIdx + 1}/{listing.images.length}</Text>
              </View>
            </>
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: colors.muted, height: imageHeight }]}>
              <Icon name="map-pin" size={56} color={colors.mutedForeground} />
            </View>
          )}

          <View style={styles.overlayBtns}>
            <Pressable style={[styles.overlayBtn, { backgroundColor: colors.card }]} onPress={() => router.back()}>
              <Icon name="arrow-left" size={20} color={colors.foreground} />
            </Pressable>
            <Pressable
              style={[styles.overlayBtn, { backgroundColor: colors.card }]}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleSave(listing.id); }}
            >
              <Icon name="heart" size={20} color={saved ? "#EF4444" : colors.foreground} />
            </Pressable>
          </View>

          <View style={[styles.typeTag, { backgroundColor: TYPE_COLORS[listing.type] + "DD" }]}>
            <Text style={styles.typeTagText}>
              {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}
            </Text>
          </View>
        </View>

        {/* Body */}
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.foreground }]}>{listing.title}</Text>
            {listing.verified && (
              <View style={[styles.verBadge, { backgroundColor: colors.primary + "15" }]}>
                <Icon name="check-circle" size={13} color={colors.primary} />
                <Text style={[styles.verText, { color: colors.primary }]}>Verified</Text>
              </View>
            )}
          </View>

          <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(listing.price)}</Text>
          {pricePerSqft && (
            <Text style={[styles.perSqft, { color: colors.mutedForeground }]}>
              ₹{pricePerSqft.toLocaleString()} / sqft
            </Text>
          )}

          <View style={[styles.locationRow, { borderColor: colors.border }]}>
            <Icon name="map-pin" size={14} color={colors.primary} />
            <Text style={[styles.locationText, { color: colors.foreground }]}>
              {listing.location}, {listing.city}
            </Text>
          </View>

          <View style={[styles.detailGrid, { borderColor: colors.border }]}>
            {[
              { label: "Size", value: formatSize(listing.size, listing.sizeUnit), icon: "maximize-2" },
              { label: "Type", value: listing.type.charAt(0).toUpperCase() + listing.type.slice(1), icon: "tag" },
              { label: "Status", value: "For Sale", icon: "dollar-sign" },
              { label: "Rating", value: `${listing.rating} / 5`, icon: "star" },
            ].map((d, i) => (
              <View key={d.label} style={[styles.detailCell, i % 2 === 0 && { borderRightWidth: 1, borderRightColor: colors.border }]}>
                <Icon name={d.icon} size={16} color={colors.primary} />
                <Text style={[styles.detailValue, { color: colors.foreground }]}>{d.value}</Text>
                <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{d.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Description</Text>
            <Text style={[styles.description, { color: colors.mutedForeground }]}>{listing.description}</Text>
          </View>

          <View style={[styles.ownerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.ownerAvatar, { backgroundColor: colors.primary + "15" }]}>
              <Text style={[styles.ownerAvatarText, { color: colors.primary }]}>{listing.ownerName.charAt(0)}</Text>
            </View>
            <View style={styles.ownerInfo}>
              <Text style={[styles.ownerName, { color: colors.foreground }]}>{listing.ownerName}</Text>
              <Text style={[styles.ownerLabel, { color: colors.mutedForeground }]}>Property Owner</Text>
            </View>
            <Pressable
              style={[styles.callBtn, { backgroundColor: colors.primary }]}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); Linking.openURL(`tel:${listing.ownerPhone}`); }}
            >
              <Icon name="phone" size={16} color="#fff" />
            </Pressable>
          </View>

          <Pressable
            style={[styles.fraudBtn, { backgroundColor: colors.secondary + "15", borderColor: colors.secondary + "30" }]}
            onPress={() => router.push("/fraud-check")}
          >
            <Icon name="shield" size={20} color={colors.secondary} />
            <View style={styles.fraudInfo}>
              <Text style={[styles.fraudTitle, { color: colors.foreground }]}>Verify Documents</Text>
              <Text style={[styles.fraudSub, { color: colors.mutedForeground }]}>Run AI fraud detection on property papers</Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
        <Pressable
          style={[styles.contactBtn, { backgroundColor: colors.primary }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); Linking.openURL(`tel:${listing.ownerPhone}`); }}
        >
          <Icon name="phone" size={18} color="#fff" />
          <Text style={styles.contactBtnText}>Contact Seller</Text>
        </Pressable>
        <Pressable
          style={[styles.saveBtn, { borderColor: saved ? "#EF4444" : colors.border }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleSave(listing.id); }}
        >
          <Icon name="heart" size={18} color={saved ? "#EF4444" : colors.foreground} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  galleryWrap: { position: "relative", overflow: "hidden" },
  imagePlaceholder: { width: "100%", alignItems: "center", justifyContent: "center" },
  dotsRow: { position: "absolute", bottom: 14, left: 0, right: 0, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5 },
  dot: { height: 7, borderRadius: 4 },
  photoPill: { position: "absolute", bottom: 14, right: 14, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12 },
  photoPillText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  overlayBtns: { position: "absolute", top: 16, left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  overlayBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", elevation: 3 },
  typeTag: { position: "absolute", bottom: 14, left: 14, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  typeTagText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  body: { padding: 16 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 6 },
  title: { fontSize: 20, fontWeight: "700", flex: 1 },
  verBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  verText: { fontSize: 12, fontWeight: "600" },
  price: { fontSize: 28, fontWeight: "800" },
  perSqft: { fontSize: 13, marginTop: 2, marginBottom: 12 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, marginBottom: 16 },
  locationText: { fontSize: 14 },
  detailGrid: { flexDirection: "row", flexWrap: "wrap", borderWidth: 1, borderRadius: 14, overflow: "hidden", marginBottom: 20 },
  detailCell: { width: "50%", padding: 14, alignItems: "center", gap: 4 },
  detailValue: { fontSize: 14, fontWeight: "600" },
  detailLabel: { fontSize: 12 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 22 },
  ownerCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 12 },
  ownerAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  ownerAvatarText: { fontSize: 20, fontWeight: "700" },
  ownerInfo: { flex: 1 },
  ownerName: { fontSize: 15, fontWeight: "600" },
  ownerLabel: { fontSize: 13, marginTop: 2 },
  callBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  fraudBtn: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  fraudInfo: { flex: 1 },
  fraudTitle: { fontSize: 14, fontWeight: "600" },
  fraudSub: { fontSize: 12, marginTop: 2 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  contactBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14 },
  contactBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  saveBtn: { width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
});
