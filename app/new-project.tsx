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
import { useApp, ConstructionProject } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function NewProjectScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addProject, plans } = useApp();
  const { planId, cost, name: planName } = useLocalSearchParams<{ planId?: string; cost?: string; name?: string }>();
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const linkedPlan = plans.find((p) => p.id === planId);
  const defaultCost = cost ? parseFloat(cost) : linkedPlan?.totalCost ?? 0;
  const defaultName = planName
    ? decodeURIComponent(planName) + " Project"
    : linkedPlan ? linkedPlan.name + " Project" : "";

  const [projectName, setProjectName] = useState(defaultName);
  const [budget, setBudget] = useState(defaultCost > 0 ? String(defaultCost) : "");

  const formatCost = (c: number) => {
    if (c >= 10000000) return `₹${(c / 10000000).toFixed(1)} Cr`;
    if (c >= 100000) return `₹${(c / 100000).toFixed(1)}L`;
    return `₹${c.toLocaleString()}`;
  };

  const handleCreate = () => {
    if (!projectName.trim()) { Alert.alert("Missing Name", "Please enter a name for your project."); return; }
    const budgetNum = parseFloat(budget.replace(/,/g, ""));
    if (isNaN(budgetNum) || budgetNum <= 0) { Alert.alert("Invalid Budget", "Please enter a valid budget amount."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const project: ConstructionProject = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      name: projectName.trim(), planId: planId ?? linkedPlan?.id,
      estimatedCost: budgetNum, spentCost: 0, startDate: Date.now(), stages: [], expenses: [],
    };
    addProject(project);
    Alert.alert("Project Created!", `"${project.name}" is ready. Track your build progress and expenses in the Track tab.`, [
      { text: "Go to Tracker", onPress: () => { router.dismissAll(); router.push("/(tabs)/track"); } },
      { text: "Done", onPress: () => router.back() },
    ]);
  };

  const inputStyle = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Icon name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Start Project</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: bottomPad + 100 }]} keyboardShouldPersistTaps="handled">
        {linkedPlan && (
          <View style={[styles.linkedCard, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
            <View style={[styles.linkedIcon, { backgroundColor: colors.primary + "20" }]}>
              <Icon name="layers" size={18} color={colors.primary} />
            </View>
            <View style={styles.linkedInfo}>
              <Text style={[styles.linkedLabel, { color: colors.mutedForeground }]}>Based on plan</Text>
              <Text style={[styles.linkedName, { color: colors.foreground }]}>{linkedPlan.name}</Text>
              <Text style={[styles.linkedSub, { color: colors.mutedForeground }]}>
                {linkedPlan.plotSize} sqft · {linkedPlan.floors} floor{linkedPlan.floors > 1 ? "s" : ""} · {formatCost(linkedPlan.totalCost)} estimated
              </Text>
            </View>
          </View>
        )}

        <View style={[styles.introCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.introRow}>
            {[
              { icon: "check-square", label: "Track tasks" },
              { icon: "dollar-sign", label: "Log expenses" },
              { icon: "bar-chart-2", label: "Budget view" },
            ].map((item) => (
              <View key={item.label} style={styles.introItem}>
                <View style={[styles.introIcon, { backgroundColor: colors.primary + "15" }]}>
                  <Icon name={item.icon} size={18} color={colors.primary} />
                </View>
                <Text style={[styles.introLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.introText, { color: colors.mutedForeground }]}>
            Once started, you can tick off construction stages, log every expense, and watch your budget in real time.
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Project Name *</Text>
          <TextInput value={projectName} onChangeText={setProjectName} placeholder="e.g. My Home Build 2025" placeholderTextColor={colors.mutedForeground} style={inputStyle} />
        </View>

        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Total Budget (₹) *</Text>
          <View style={styles.budgetRow}>
            <View style={[styles.rupeeBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Text style={[styles.rupeeSign, { color: colors.foreground }]}>₹</Text>
            </View>
            <TextInput value={budget} onChangeText={setBudget} placeholder="0" placeholderTextColor={colors.mutedForeground} style={[inputStyle, styles.budgetInput]} keyboardType="numeric" />
          </View>
          {budget !== "" && !isNaN(parseFloat(budget.replace(/,/g, ""))) && (
            <Text style={[styles.budgetHint, { color: colors.mutedForeground }]}>
              {formatCost(parseFloat(budget.replace(/,/g, "")))}
            </Text>
          )}
          {linkedPlan && defaultCost > 0 && (
            <Pressable style={[styles.autofillBtn, { borderColor: colors.border }]} onPress={() => setBudget(String(defaultCost))}>
              <Icon name="zap" size={12} color={colors.primary} />
              <Text style={[styles.autofillText, { color: colors.primary }]}>
                Use plan estimate: {formatCost(defaultCost)}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={[styles.dateNote, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Icon name="calendar" size={14} color={colors.mutedForeground} />
          <Text style={[styles.dateNoteText, { color: colors.mutedForeground }]}>
            Start date will be set to today:{" "}
            {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
        <Pressable style={[styles.createBtn, { backgroundColor: colors.primary }]} onPress={handleCreate}>
          <Icon name="play-circle" size={18} color="#fff" />
          <Text style={styles.createBtnText}>Create Project & Start Tracking</Text>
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
  linkedCard: { flexDirection: "row", gap: 12, alignItems: "flex-start", padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 14 },
  linkedIcon: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  linkedInfo: { flex: 1 },
  linkedLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: 0.4 },
  linkedName: { fontSize: 15, fontWeight: "600", marginTop: 2 },
  linkedSub: { fontSize: 12, marginTop: 3 },
  introCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 20 },
  introRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 14 },
  introItem: { alignItems: "center", gap: 8 },
  introIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  introLabel: { fontSize: 12, fontWeight: "500" },
  introText: { fontSize: 13, lineHeight: 19, textAlign: "center" },
  field: { marginBottom: 18 },
  fieldLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.3, marginBottom: 8 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 },
  budgetRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  rupeeBox: { height: 46, width: 42, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  rupeeSign: { fontSize: 18, fontWeight: "600" },
  budgetInput: { flex: 1, fontSize: 20, fontWeight: "600" },
  budgetHint: { fontSize: 13, marginTop: 4 },
  autofillBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, borderWidth: 1, alignSelf: "flex-start" },
  autofillText: { fontSize: 12, fontWeight: "600" },
  dateNote: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 10, borderWidth: 1 },
  dateNoteText: { fontSize: 13, flex: 1 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  createBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 14, borderRadius: 14 },
  createBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
