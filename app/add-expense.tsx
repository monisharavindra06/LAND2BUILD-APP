import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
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
import { useApp, ProjectExpense } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const CATEGORIES = [
  { key: "materials", label: "Materials", icon: "package" },
  { key: "labour", label: "Labour", icon: "users" },
  { key: "permits", label: "Permits", icon: "file-text" },
  { key: "equipment", label: "Equipment", icon: "settings" },
  { key: "transport", label: "Transport", icon: "truck" },
  { key: "other", label: "Other", icon: "more-horizontal" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

const CATEGORY_COLORS: Record<CategoryKey, string> = {
  materials: "#16A34A",
  labour: "#2563EB",
  permits: "#7C3AED",
  equipment: "#D97706",
  transport: "#0891B2",
  other: "#6B7280",
};

export default function AddExpenseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { projects, addExpense } = useApp();
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const project = projects.find((p) => p.id === projectId);
  const [category, setCategory] = useState<CategoryKey>("materials");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  if (!project) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Project not found.</Text>
      </View>
    );
  }

  const formatCost = (c: number) => {
    if (c >= 100000) return `₹${(c / 100000).toFixed(1)}L`;
    return `₹${c.toLocaleString()}`;
  };

  const remaining = Math.max(0, project.estimatedCost - project.spentCost);
  const budgetPct = project.estimatedCost > 0 ? Math.min(project.spentCost / project.estimatedCost, 1) : 0;

  const handleSubmit = () => {
    if (!label.trim()) { Alert.alert("Missing label", "Please enter a description for this expense."); return; }
    const amt = parseFloat(amount.replace(/,/g, ""));
    if (isNaN(amt) || amt <= 0) { Alert.alert("Invalid amount", "Please enter a valid positive amount."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const expense: ProjectExpense = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      label: label.trim(), amount: amt, date: Date.now(), category, note: note.trim() || undefined,
    };
    addExpense(project.id, expense);
    router.back();
  };

  const inputStyle = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Icon name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Log Expense</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>{project.name}</Text>
        </View>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: bottomPad + 90 }]} keyboardShouldPersistTaps="handled">
        <View style={[styles.budgetCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.budgetRow}>
            {[
              { label: "Budget", value: formatCost(project.estimatedCost), color: colors.foreground },
              { label: "Spent", value: formatCost(project.spentCost), color: project.spentCost > project.estimatedCost ? "#EF4444" : colors.success },
              { label: "Remaining", value: formatCost(remaining), color: remaining === 0 ? "#EF4444" : colors.foreground },
            ].map((b, i) => (
              <React.Fragment key={b.label}>
                {i > 0 && <View style={[styles.budgetDivider, { backgroundColor: colors.border }]} />}
                <View style={styles.budgetItem}>
                  <Text style={[styles.budgetLabel, { color: colors.mutedForeground }]}>{b.label}</Text>
                  <Text style={[styles.budgetValue, { color: b.color }]}>{b.value}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
          <View style={[styles.budgetBar, { backgroundColor: colors.muted }]}>
            <View style={[styles.budgetFill, { width: `${budgetPct * 100}%`, backgroundColor: budgetPct > 0.9 ? "#EF4444" : colors.secondary }]} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const active = category === cat.key;
              const catColor = CATEGORY_COLORS[cat.key];
              return (
                <Pressable
                  key={cat.key}
                  style={[styles.categoryChip, { backgroundColor: active ? catColor + "18" : colors.card, borderColor: active ? catColor : colors.border }]}
                  onPress={() => { Haptics.selectionAsync(); setCategory(cat.key); }}
                >
                  <View style={[styles.catIconWrap, { backgroundColor: active ? catColor : colors.muted }]}>
                    <Icon name={cat.icon} size={14} color={active ? "#fff" : colors.mutedForeground} />
                  </View>
                  <Text style={[styles.catLabel, { color: active ? catColor : colors.foreground }]}>{cat.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Description *</Text>
          <TextInput
            value={label}
            onChangeText={setLabel}
            placeholder={
              category === "materials" ? "e.g. 500 bags of cement" :
              category === "labour" ? "e.g. Mason wages – week 1" :
              category === "permits" ? "e.g. Building permit fee" :
              category === "equipment" ? "e.g. Concrete mixer rental" :
              category === "transport" ? "e.g. Sand & aggregate delivery" :
              "e.g. Site inspection charge"
            }
            placeholderTextColor={colors.mutedForeground}
            style={inputStyle}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Amount (₹) *</Text>
          <View style={styles.amountRow}>
            <View style={[styles.rupeeBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Text style={[styles.rupeeSign, { color: colors.foreground }]}>₹</Text>
            </View>
            <TextInput value={amount} onChangeText={setAmount} placeholder="0" placeholderTextColor={colors.mutedForeground} style={[inputStyle, styles.amountInput]} keyboardType="numeric" />
          </View>
          {amount !== "" && !isNaN(parseFloat(amount.replace(/,/g, ""))) && (
            <Text style={[styles.amountHint, { color: colors.mutedForeground }]}>
              {formatCost(parseFloat(amount.replace(/,/g, "")))}
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Note (optional)</Text>
          <TextInput value={note} onChangeText={setNote} placeholder="Any additional details, vendor name, receipt ref..." placeholderTextColor={colors.mutedForeground} style={[inputStyle, styles.textarea]} multiline numberOfLines={3} textAlignVertical="top" />
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
        <Pressable style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleSubmit}>
          <Icon name="plus" size={18} color="#fff" />
          <Text style={styles.submitBtnText}>
            Log Expense{amount && !isNaN(parseFloat(amount)) ? ` · ₹${parseFloat(amount).toLocaleString()}` : ""}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, paddingTop: 24 },
  headerCenter: { alignItems: "center" },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  headerSub: { fontSize: 12, marginTop: 1 },
  body: { paddingHorizontal: 16 },
  budgetCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  budgetRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  budgetItem: { flex: 1, alignItems: "center" },
  budgetLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.3 },
  budgetValue: { fontSize: 15, fontWeight: "700", marginTop: 2 },
  budgetDivider: { width: 1, height: 32, marginHorizontal: 6 },
  budgetBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  budgetFill: { height: 6, borderRadius: 3 },
  section: { marginBottom: 18 },
  fieldLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 8 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryChip: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, borderWidth: 1.5, minWidth: "30%" },
  catIconWrap: { width: 26, height: 26, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  catLabel: { fontSize: 13, fontWeight: "500" },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 },
  amountRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  rupeeBox: { height: 46, width: 42, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  rupeeSign: { fontSize: 18, fontWeight: "600" },
  amountInput: { flex: 1, fontSize: 20, fontWeight: "600" },
  amountHint: { fontSize: 13, marginTop: 4, marginLeft: 2 },
  textarea: { minHeight: 80, paddingTop: 11 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 14, borderRadius: 14 },
  submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
