import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "@/components/Icon";
import { useColors } from "@/hooks/useColors";
import { Worker } from "@/constants/data";

type Props = { worker: Worker };

const CATEGORY_ICONS: Record<string, string> = {
  contractor: "tool",
  labor: "users",
  supplier: "package",
};

const CATEGORY_COLORS: Record<string, string> = {
  contractor: "#2563EB",
  labor: "#D97706",
  supplier: "#7C3AED",
};

export function WorkerCard({ worker }: Props) {
  const colors = useColors();

  const handleCall = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(`tel:${worker.phone}`);
  };

  const stars = Array.from({ length: 5 }, (_, i) => i < Math.floor(worker.rating));

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: CATEGORY_COLORS[worker.category] + "15" }]}>
          <Icon
            name={CATEGORY_ICONS[worker.category] ?? "user"}
            size={22}
            color={CATEGORY_COLORS[worker.category]}
          />
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
              {worker.name}
            </Text>
            {worker.available ? (
              <View style={[styles.badge, { backgroundColor: "#16A34A15" }]}>
                <Text style={[styles.badgeText, { color: "#16A34A" }]}>Available</Text>
              </View>
            ) : (
              <View style={[styles.badge, { backgroundColor: "#EF444415" }]}>
                <Text style={[styles.badgeText, { color: "#EF4444" }]}>Busy</Text>
              </View>
            )}
          </View>
          <Text style={[styles.specialty, { color: colors.mutedForeground }]}>
            {worker.specialty}
          </Text>
          <View style={styles.starsRow}>
            {stars.map((filled, i) => (
              <Icon key={i} name="star" size={12} color={filled ? "#F59E0B" : colors.border} />
            ))}
            <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
              {worker.rating} ({worker.reviews})
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.footer}>
        <View style={styles.detailCol}>
          <Icon name="map-pin" size={12} color={colors.mutedForeground} />
          <Text style={[styles.detail, { color: colors.mutedForeground }]}>
            {worker.distance} km · {worker.location}
          </Text>
        </View>
        <View style={styles.detailCol}>
          <Icon name="briefcase" size={12} color={colors.mutedForeground} />
          <Text style={[styles.detail, { color: colors.mutedForeground }]}>
            {worker.experience}yr exp
          </Text>
        </View>
        <Pressable style={[styles.callBtn, { backgroundColor: colors.primary }]} onPress={handleCall}>
          <Icon name="phone" size={14} color="#fff" />
          <Text style={styles.callText}>Call</Text>
        </Pressable>
      </View>

      <View style={[styles.priceRow, { backgroundColor: colors.muted }]}>
        <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Price Range</Text>
        <Text style={[styles.priceValue, { color: colors.foreground }]}>{worker.priceRange}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, marginBottom: 12, overflow: "hidden" },
  header: { flexDirection: "row", gap: 12, padding: 14 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  info: { flex: 1 },
  nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 },
  name: { fontSize: 15, fontWeight: "600", flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: "600" },
  specialty: { fontSize: 13, marginTop: 2 },
  starsRow: { flexDirection: "row", alignItems: "center", gap: 2, marginTop: 4 },
  ratingText: { fontSize: 12, marginLeft: 4 },
  divider: { height: 1, marginHorizontal: 14 },
  footer: { flexDirection: "row", alignItems: "center", padding: 12, gap: 8 },
  detailCol: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  detail: { fontSize: 12 },
  callBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  callText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  priceRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 14, paddingVertical: 8 },
  priceLabel: { fontSize: 12 },
  priceValue: { fontSize: 12, fontWeight: "600" },
});
