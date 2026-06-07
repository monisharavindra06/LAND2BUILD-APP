import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/Icon";
import { useApp, ConstructionPlan } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { MATERIAL_CATEGORIES } from "@/constants/data";

function calcTotalCost(plotSize: number, floors: number, materials: Record<string, string>): number {
  if (plotSize <= 0) return 0;
  const builtArea = plotSize * floors;
  let total = 0;
  const get = (key: string) => MATERIAL_CATEGORIES.find((c) => c.key === key)?.options.find((o) => o.key === materials[key]);
  const brickOpt = get("bricks"); if (brickOpt) total += builtArea * 8 * brickOpt.unitCost;
  const cementOpt = get("cement"); if (cementOpt) total += builtArea * 0.4 * cementOpt.unitCost;
  const steelOpt = get("steel"); if (steelOpt) total += (builtArea * 4 / 1000) * steelOpt.unitCost;
  const sandOpt = get("sand"); if (sandOpt) total += builtArea * 1.2 * sandOpt.unitCost;
  const flooringOpt = get("flooring"); if (flooringOpt) total += builtArea * flooringOpt.unitCost;
  const roofingOpt = get("roofing"); if (roofingOpt) total += plotSize * roofingOpt.unitCost;
  total += total * 0.4;
  return Math.round(total);
}

function getBudgetTier(cost: number, plotSize: number) {
  const perSqft = plotSize > 0 ? cost / plotSize : 0;
  if (perSqft < 1200) return { tier: "Economy", color: "#16A34A", desc: "Budget-friendly construction" };
  if (perSqft < 2000) return { tier: "Standard", color: "#D97706", desc: "Mid-range quality materials" };
  return { tier: "Premium", color: "#7C3AED", desc: "High-end construction" };
}

export default function NewPlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addPlan } = useApp();
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [planName, setPlanName] = useState("");
  const [plotSizeStr, setPlotSizeStr] = useState("");
  const [floors, setFloors] = useState(1);
  const [materials, setMaterials] = useState<Record<string, string>>({
    bricks: "clay", cement: "opc43", steel: "fe415", sand: "river", flooring: "vitrified", roofing: "rcc",
  });

  const plotSize = parseFloat(plotSizeStr) || 0;
  const totalCost = useMemo(() => calcTotalCost(plotSize, floors, materials), [plotSize, floors, materials]);
  const budget = useMemo(() => getBudgetTier(totalCost, plotSize * floors), [totalCost, plotSize, floors]);

  const formatCost = (c: number) => {
    if (c >= 10000000) return `₹${(c / 10000000).toFixed(2)} Cr`;
    if (c >= 100000) return `₹${(c / 100000).toFixed(2)} L`;
    return `₹${c.toLocaleString()}`;
  };

  const handleSave = () => {
    if (!planName.trim()) { Alert.alert("Plan Name Required", "Please give your plan a name."); return; }
    if (plotSize <= 0) { Alert.alert("Plot Size Required", "Please enter a valid plot size."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const plan: ConstructionPlan = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
      name: planName.trim(), plotSize, floors, materials, totalCost, createdAt: Date.now(),
    };
    addPlan(plan);
    Alert.alert("Plan Saved!", "Your construction plan has been saved.", [{ text: "OK", onPress: () => router.back() }]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Icon name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>New Construction Plan</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: bottomPad + 80 }]} keyboardShouldPersistTaps="handled">
        {plotSize > 0 && (
          <View style={[styles.costCard, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
            <Text style={styles.costLabel}>Estimated Total Cost</Text>
            <Text style={styles.costValue}>{formatCost(totalCost)}</Text>
            <View style={[styles.tierBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
              <Text style={styles.tierText}>{budget.tier} Build · {plotSize} sqft × {floors} floor{floors > 1 ? "s" : ""}</Text>
            </View>
            <Text style={styles.costSub}>{budget.desc}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Plan Details</Text>
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Plan Name *</Text>
            <TextInput value={planName} onChangeText={setPlanName} placeholder="e.g. My 2BHK Home" placeholderTextColor={colors.mutedForeground} style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]} />
          </View>
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Plot Size (sqft) *</Text>
            <TextInput value={plotSizeStr} onChangeText={setPlotSizeStr} placeholder="e.g. 1200" placeholderTextColor={colors.mutedForeground} style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]} keyboardType="numeric" />
          </View>
          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Number of Floors</Text>
            <View style={styles.floorRow}>
              {[1, 2, 3, 4].map((f) => (
                <Pressable key={f} style={[styles.floorBtn, { backgroundColor: floors === f ? colors.primary : colors.card, borderColor: floors === f ? colors.primary : colors.border }]} onPress={() => { Haptics.selectionAsync(); setFloors(f); }}>
                  <Text style={[styles.floorBtnText, { color: floors === f ? "#fff" : colors.foreground }]}>{f}G</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Select Materials</Text>
          {MATERIAL_CATEGORIES.map((cat) => (
            <View key={cat.key} style={styles.catSection}>
              <Text style={[styles.catLabel, { color: colors.foreground }]}>{cat.label}</Text>
              <View style={styles.optionRow}>
                {cat.options.map((opt) => (
                  <Pressable key={opt.key} style={[styles.optionChip, { backgroundColor: materials[cat.key] === opt.key ? colors.primary + "15" : colors.card, borderColor: materials[cat.key] === opt.key ? colors.primary : colors.border }]} onPress={() => { Haptics.selectionAsync(); setMaterials((prev) => ({ ...prev, [cat.key]: opt.key })); }}>
                    <Text style={[styles.optionLabel, { color: materials[cat.key] === opt.key ? colors.primary : colors.foreground }]}>{opt.label}</Text>
                    <Text style={[styles.optionPrice, { color: colors.mutedForeground }]}>₹{opt.unitCost.toLocaleString()}/{opt.unit}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>

        {plotSize > 0 && (
          <View style={[styles.breakdownCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Cost Breakdown</Text>
            {[
              { label: "Materials", value: Math.round(totalCost / 1.4), icon: "package", bold: false },
              { label: "Labour & Misc (40%)", value: Math.round(totalCost - totalCost / 1.4), icon: "users", bold: false },
              { label: "Total", value: totalCost, icon: "dollar-sign", bold: true },
            ].map((row) => (
              <View key={row.label} style={[styles.breakRow, row.bold && { marginTop: 6 }]}>
                <Icon name={row.icon} size={14} color={row.bold ? colors.primary : colors.mutedForeground} />
                <Text style={[styles.breakLabel, { color: row.bold ? colors.foreground : colors.mutedForeground, fontWeight: row.bold ? "700" : "400" }]}>{row.label}</Text>
                <Text style={[styles.breakValue, { color: row.bold ? colors.primary : colors.foreground, fontWeight: row.bold ? "800" : "600" }]}>{formatCost(row.value)}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
        <Pressable style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
          <Icon name="save" size={18} color="#fff" />
          <Text style={styles.saveBtnText}>Save Plan</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, paddingTop: 24 },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  body: { paddingHorizontal: 16 },
  costCard: { borderRadius: 16, padding: 20, alignItems: "center", gap: 6, marginBottom: 20, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  costLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13 },
  costValue: { color: "#fff", fontSize: 36, fontWeight: "800" },
  tierBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  tierText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  costSub: { color: "rgba(255,255,255,0.7)", fontSize: 12 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  field: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.3 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 },
  floorRow: { flexDirection: "row", gap: 10 },
  floorBtn: { flex: 1, alignItems: "center", paddingVertical: 11, borderRadius: 10, borderWidth: 1 },
  floorBtnText: { fontSize: 14, fontWeight: "600" },
  catSection: { marginBottom: 14 },
  catLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  optionRow: { gap: 6 },
  optionChip: { borderRadius: 10, borderWidth: 1, padding: 11, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  optionLabel: { fontSize: 14, fontWeight: "500" },
  optionPrice: { fontSize: 12 },
  breakdownCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 16, gap: 8 },
  breakRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  breakLabel: { flex: 1, fontSize: 14 },
  breakValue: { fontSize: 15 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 14, borderRadius: 14 },
  saveBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
