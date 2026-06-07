import { Icon } from "@/components/Icon";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { plans, deletePlan } = useApp();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const formatCost = (c: number) => {
    if (c >= 10000000) return `₹${(c / 10000000).toFixed(1)}Cr`;
    if (c >= 100000) return `₹${(c / 100000).toFixed(1)}L`;
    return `₹${c.toLocaleString()}`;
  };

  const materialCount = (m: Record<string, string>) => Object.keys(m).length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
          Material Calculator
        </Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Construction Plans
        </Text>
      </View>

      <FlatList
        data={plans}
        keyExtractor={(p) => p.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!plans.length}
        ListHeaderComponent={
          <Pressable
            style={[
              styles.newCard,
              {
                backgroundColor: colors.primary + "12",
                borderColor: colors.primary + "30",
              },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/new-plan");
            }}
          >
            <View style={[styles.newIcon, { backgroundColor: colors.primary }]}>
              <Icon name="plus" size={22} color="#fff" />
            </View>
            <View>
              <Text style={[styles.newTitle, { color: colors.foreground }]}>
                New Construction Plan
              </Text>
              <Text style={[styles.newSub, { color: colors.mutedForeground }]}>
                Calculate material quantities & costs
              </Text>
            </View>
          </Pressable>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="layers" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No plans yet
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Create your first construction plan above
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.planCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.planHeader}>
              <View
                style={[
                  styles.planIcon,
                  { backgroundColor: colors.secondary + "15" },
                ]}
              >
                <Icon name="home" size={20} color={colors.secondary} />
              </View>
              <View style={styles.planInfo}>
                <Text style={[styles.planName, { color: colors.foreground }]}>
                  {item.name}
                </Text>
                <Text
                  style={[styles.planSub, { color: colors.mutedForeground }]}
                >
                  {item.plotSize} sqft · {item.floors} floor
                  {item.floors > 1 ? "s" : ""} · {materialCount(item.materials)}{" "}
                  materials
                </Text>
              </View>
              <Text style={[styles.planCost, { color: colors.primary }]}>
                {formatCost(item.totalCost)}
              </Text>
            </View>
            <View
              style={[styles.planDivider, { backgroundColor: colors.border }]}
            />
            <View style={styles.planFooter}>
              <Text
                style={[styles.planDate, { color: colors.mutedForeground }]}
              >
                {new Date(item.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </Text>

              <View style={{ flexDirection: "row", gap: 10 }}>
                <Pressable
                  style={[styles.deleteBtn]}
                  onPress={() => {
                    Alert.alert("Delete Plan", `Delete "${item.name}"?`, [
                      {
                        text: "Cancel",
                        style: "cancel",
                      },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => {
                          Haptics.notificationAsync(
                            Haptics.NotificationFeedbackType.Warning,
                          );
                          deletePlan(item.id);
                        },
                      },
                    ]);
                  }}
                >
                  <Icon name="trash-2" size={16} color="#fff" />
                </Pressable>

                <Pressable
                  style={[styles.startBtn, { backgroundColor: colors.primary }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                    router.push(
                      `/new-project?planId=${item.id}&cost=${item.totalCost}&name=${encodeURIComponent(item.name)}`,
                    );
                  }}
                >
                  <Text style={styles.startBtnText}>Start Project</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  greeting: { fontSize: 13 },
  title: { fontSize: 24, fontWeight: "700", marginTop: 2 },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  newCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 16,
    marginBottom: 16,
  },
  newIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  newTitle: { fontSize: 15, fontWeight: "600" },
  newSub: { fontSize: 13, marginTop: 2 },
  empty: { alignItems: "center", paddingTop: 40, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "600" },
  emptyText: { fontSize: 14, textAlign: "center" },
  planCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  planIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  planInfo: { flex: 1 },
  planName: { fontSize: 15, fontWeight: "600" },
  planSub: { fontSize: 12, marginTop: 2 },
  planCost: { fontSize: 17, fontWeight: "700" },
  planDivider: { height: 1 },
  planFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  planDate: { fontSize: 12 },
  startBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  startBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
