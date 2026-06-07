import { Icon } from "@/components/Icon";
import { ConstructionProject, useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const STAGE_ICONS: Record<string, string> = {
  foundation: "layers",
  structure: "grid",
  roofing: "home",
  finishing: "check-circle",
};

const CATEGORY_COLORS: Record<string, string> = {
  materials: "#16A34A",
  labour: "#2563EB",
  permits: "#7C3AED",
  equipment: "#D97706",
  transport: "#0891B2",
  other: "#6B7280",
};

const CATEGORY_ICONS: Record<string, string> = {
  materials: "package",
  labour: "users",
  permits: "file-text",
  equipment: "settings",
  transport: "truck",
  other: "more-horizontal",
};

function ProjectDetail({ project }: { project: ConstructionProject }) {
  const colors = useColors();
  const { updateProject, deleteExpense, updateExpense, deleteProject } =
    useApp();
  const [showAllExpenses, setShowAllExpenses] = useState(false);

  const totalTasks = project.stages.reduce((a, s) => a + s.tasks.length, 0);
  const doneTasks = project.stages.reduce(
    (a, s) => a + s.tasks.filter((t) => t.done).length,
    0,
  );
  const progress = totalTasks > 0 ? doneTasks / totalTasks : 0;
  const spentPct =
    project.estimatedCost > 0
      ? Math.min(project.spentCost / project.estimatedCost, 1)
      : 0;

  const expenses = project.expenses ?? [];
  const visibleExpenses = showAllExpenses ? expenses : expenses.slice(0, 5);

  const categoryTotals = expenses.reduce<Record<string, number>>((acc, e) => {
    const cat = e.category ?? "other";
    acc[cat] = (acc[cat] ?? 0) + e.amount;
    return acc;
  }, {});
  const topCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const toggleTask = (stageKey: string, taskId: string) => {
    Haptics.selectionAsync();
    const updated: ConstructionProject = {
      ...project,
      stages: project.stages.map((s) =>
        s.key === stageKey
          ? {
              ...s,
              tasks: s.tasks.map((t) =>
                t.id === taskId ? { ...t, done: !t.done } : t,
              ),
            }
          : s,
      ),
    };
    updateProject(updated);
  };

  const confirmDeleteExpense = (expenseId: string, label: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Remove Expense", `Remove "${label}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => deleteExpense(project.id, expenseId),
      },
    ]);
  };

  const formatCost = (c: number) => {
    if (c >= 100000) return `₹${(c / 100000).toFixed(1)}L`;
    return `₹${c.toLocaleString()}`;
  };

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });

  const materialCost = expenses
    .filter((e) => e.category === "materials")
    .reduce((a, b) => a + b.amount, 0);

  const labourCost = expenses
    .filter((e) => e.category === "labour")
    .reduce((a, b) => a + b.amount, 0);

  const permitCost = expenses
    .filter((e) => e.category === "permits")
    .reduce((a, b) => a + b.amount, 0);

  const otherCost = expenses
    .filter((e) => !["materials", "labour", "permits"].includes(e.category))
    .reduce((a, b) => a + b.amount, 0);

  const daysRunning = Math.max(
    1,
    Math.floor((Date.now() - project.startDate) / (1000 * 60 * 60 * 24)),
  );

  const avgSpendPerDay = project.spentCost / daysRunning;

  const estimatedCompletionCost =
    progress > 0 ? project.spentCost / progress : project.estimatedCost;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Progress Overview */}
      <View
        style={[
          styles.overviewCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Overall Progress
        </Text>
        <View style={styles.progressRow}>
          <Text style={[styles.progressPct, { color: colors.primary }]}>
            {Math.round(progress * 100)}%
          </Text>
          <Text
            style={[styles.progressCount, { color: colors.mutedForeground }]}
          >
            {doneTasks}/{totalTasks} tasks
          </Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${progress * 100}%`, backgroundColor: colors.primary },
            ]}
          />
        </View>

        <View style={[styles.budgetRow, { marginTop: 16 }]}>
          {[
            {
              label: "Estimated",
              value: formatCost(project.estimatedCost),
              color: colors.foreground,
            },
            {
              label: "Spent",
              value: formatCost(project.spentCost),
              color:
                project.spentCost > project.estimatedCost
                  ? "#EF4444"
                  : colors.success,
            },
            {
              label: "Remaining",
              value: formatCost(
                Math.max(0, project.estimatedCost - project.spentCost),
              ),
              color:
                project.spentCost > project.estimatedCost
                  ? "#EF4444"
                  : colors.foreground,
            },
          ].map((b, i) => (
            <React.Fragment key={b.label}>
              {i > 0 && (
                <View
                  style={[
                    styles.budgetDivider,
                    { backgroundColor: colors.border },
                  ]}
                />
              )}
              <View style={styles.budgetItem}>
                <Text
                  style={[
                    styles.budgetLabel,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {b.label}
                </Text>
                <Text style={[styles.budgetValue, { color: b.color }]}>
                  {b.value}
                </Text>
              </View>
            </React.Fragment>
          ))}
        </View>
        <View
          style={[
            styles.progressBar,
            { backgroundColor: colors.muted, marginTop: 8 },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${spentPct * 100}%`,
                backgroundColor: spentPct > 0.9 ? "#EF4444" : colors.secondary,
              },
            ]}
          />
        </View>
        {spentPct > 0.9 && (
          <View
            style={[styles.overBudgetBanner, { backgroundColor: "#FEF2F2" }]}
          >
            <Icon name="alert-triangle" size={13} color="#EF4444" />
            <Text style={styles.overBudgetText}>
              {spentPct >= 1
                ? "Over budget! Log carefully."
                : "Approaching budget limit — 90%+ spent."}
            </Text>
          </View>
        )}
      </View>

      {/* Cost Breakdown */}
      <View
        style={[
          styles.analyticsCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.analyticsTitle, { color: colors.foreground }]}>
          Project Analytics
        </Text>

        <View style={styles.analyticsGrid}>
          <View style={styles.analyticsItem}>
            <Text style={[styles.analyticsValue, { color: colors.primary }]}>
              ₹{avgSpendPerDay.toFixed(0)}
            </Text>
            <Text
              style={[
                styles.analyticsLabel,
                {
                  color: colors.mutedForeground,
                },
              ]}
            >
              Avg / Day
            </Text>
          </View>

          <View style={styles.analyticsItem}>
            <Text style={[styles.analyticsValue, { color: colors.success }]}>
              {daysRunning}
            </Text>
            <Text
              style={[
                styles.analyticsLabel,
                {
                  color: colors.mutedForeground,
                },
              ]}
            >
              Days Active
            </Text>
          </View>
        </View>

        <View
          style={{
            marginTop: 16,
          }}
        >
          <Text
            style={{
              fontWeight: "600",
              marginBottom: 8,
              color: colors.foreground,
            }}
          >
            Expense Breakdown
          </Text>

          <Text
            style={{
              color: colors.foreground,
            }}
          >
            Materials: ₹{materialCost.toLocaleString()}
          </Text>

          <Text
            style={{
              color: colors.foreground,
            }}
          >
            Labour: ₹{labourCost.toLocaleString()}
          </Text>

          <Text
            style={{
              color: colors.foreground,
            }}
          >
            Permits: ₹{permitCost.toLocaleString()}
          </Text>

          <Text
            style={{
              color: colors.foreground,
            }}
          >
            Other: ₹{otherCost.toLocaleString()}
          </Text>
        </View>

        <View
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 10,
            backgroundColor:
              estimatedCompletionCost > project.estimatedCost
                ? "#FEF2F2"
                : "#F0FDF4",
          }}
        >
          <Text
            style={{
              fontWeight: "700",
              color:
                estimatedCompletionCost > project.estimatedCost
                  ? "#DC2626"
                  : "#16A34A",
            }}
          >
            Predicted Final Cost
          </Text>

          <Text
            style={{
              marginTop: 4,
              color:
                estimatedCompletionCost > project.estimatedCost
                  ? "#DC2626"
                  : "#16A34A",
            }}
          >
            ₹{Math.round(estimatedCompletionCost).toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Expenses */}
      <View style={styles.expensesHeader}>
        <Text style={[styles.expensesTitle, { color: colors.foreground }]}>
          Expenses
          {expenses.length > 0 && (
            <Text
              style={[styles.expensesCount, { color: colors.mutedForeground }]}
            >
              {"  "}({expenses.length})
            </Text>
          )}
        </Text>
        <Pressable
          style={[styles.addExpBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.push(`/add-expense?projectId=${project.id}`)}
        >
          <Icon name="plus" size={14} color="#fff" />
          <Text style={styles.addExpBtnText}>Log Expense</Text>
        </Pressable>
      </View>

      {expenses.length === 0 ? (
        <View
          style={[
            styles.expenseEmpty,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Icon name="inbox" size={30} color={colors.mutedForeground} />
          <Text
            style={[styles.expenseEmptyText, { color: colors.mutedForeground }]}
          >
            No expenses logged yet.{"\n"}Tap "Log Expense" to start tracking
            spend.
          </Text>
        </View>
      ) : (
        <View
          style={[
            styles.expenseCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {topCategories.length > 0 && (
            <View style={styles.catBreakdown}>
              {topCategories.map(([cat, total]) => (
                <View
                  key={cat}
                  style={[
                    styles.catPill,
                    {
                      backgroundColor:
                        (CATEGORY_COLORS[cat] ?? "#6B7280") + "15",
                      borderColor: (CATEGORY_COLORS[cat] ?? "#6B7280") + "30",
                    },
                  ]}
                >
                  <Icon
                    name={CATEGORY_ICONS[cat] ?? "package"}
                    size={11}
                    color={CATEGORY_COLORS[cat] ?? "#6B7280"}
                  />
                  <Text
                    style={[
                      styles.catPillText,
                      { color: CATEGORY_COLORS[cat] ?? "#6B7280" },
                    ]}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}{" "}
                    {formatCost(total)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {visibleExpenses.map((exp, idx) => (
            <View key={exp.id}>
              {idx > 0 && (
                <View
                  style={[
                    styles.expDivider,
                    { backgroundColor: colors.border },
                  ]}
                />
              )}
              <View style={styles.expRow}>
                <View
                  style={[
                    styles.expIcon,
                    {
                      backgroundColor:
                        (CATEGORY_COLORS[exp.category ?? "other"] ??
                          "#6B7280") + "18",
                    },
                  ]}
                >
                  <Icon
                    name={CATEGORY_ICONS[exp.category ?? "other"] ?? "package"}
                    size={14}
                    color={
                      CATEGORY_COLORS[exp.category ?? "other"] ?? "#6B7280"
                    }
                  />
                </View>
                <View style={styles.expInfo}>
                  <Text
                    style={[styles.expLabel, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {exp.label}
                  </Text>
                  <View style={styles.expMeta}>
                    <Text
                      style={[styles.expCat, { color: colors.mutedForeground }]}
                    >
                      {(exp.category ?? "other").charAt(0).toUpperCase() +
                        (exp.category ?? "other").slice(1)}
                    </Text>
                    <Text
                      style={[styles.expDot, { color: colors.mutedForeground }]}
                    >
                      ·
                    </Text>
                    <Text
                      style={[
                        styles.expDate,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {formatDate(exp.date)}
                    </Text>
                    {exp.note && (
                      <>
                        <Text
                          style={[
                            styles.expDot,
                            { color: colors.mutedForeground },
                          ]}
                        >
                          ·
                        </Text>
                        <Text
                          style={[
                            styles.expNote,
                            { color: colors.mutedForeground },
                          ]}
                          numberOfLines={1}
                        >
                          {exp.note}
                        </Text>
                      </>
                    )}
                  </View>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={[styles.expAmount, { color: colors.foreground }]}
                  >
                    {formatCost(exp.amount)}
                  </Text>

                  <View
                    style={{
                      flexDirection: "row",
                      marginTop: 6,
                      gap: 6,
                    }}
                  >
                    <Pressable
                      style={{
                        backgroundColor: "#09880d",
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 6,
                      }}
                      onPress={() => {
                        Alert.alert(
                          "Edit Expense",
                          "Create edit-expense.tsx page next.",
                        );
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontSize: 12,
                        }}
                      >
                        Edit
                      </Text>
                    </Pressable>

                    <Pressable
                      style={{
                        backgroundColor: "#bd3737",
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        borderRadius: 6,
                      }}
                      onPress={() => confirmDeleteExpense(exp.id, exp.label)}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontSize: 12,
                        }}
                      >
                        Delete
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          ))}

          {expenses.length > 5 && (
            <Pressable
              style={[styles.showMoreBtn, { borderTopColor: colors.border }]}
              onPress={() => setShowAllExpenses((v) => !v)}
            >
              <Text style={[styles.showMoreText, { color: colors.primary }]}>
                {showAllExpenses
                  ? "Show less"
                  : `Show ${expenses.length - 5} more expenses`}
              </Text>
              <Icon
                name={showAllExpenses ? "chevron-up" : "chevron-down"}
                size={14}
                color={colors.primary}
              />
            </Pressable>
          )}
        </View>
      )}

      {/* Build Stages */}
      <Text style={[styles.stagesHeading, { color: colors.foreground }]}>
        Build Stages
      </Text>
      {project.stages.map((stage) => {
        const doneCount = stage.tasks.filter((t) => t.done).length;
        const stagePct =
          stage.tasks.length > 0 ? doneCount / stage.tasks.length : 0;
        return (
          <View
            key={stage.key}
            style={[
              styles.stageCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.stageHeader}>
              <View
                style={[
                  styles.stageIcon,
                  {
                    backgroundColor:
                      stagePct === 1 ? colors.primary + "20" : colors.muted,
                  },
                ]}
              >
                <Icon
                  name={STAGE_ICONS[stage.key] ?? "layers"}
                  size={18}
                  color={
                    stagePct === 1 ? colors.primary : colors.mutedForeground
                  }
                />
              </View>
              <Text style={[styles.stageName, { color: colors.foreground }]}>
                {stage.label}
              </Text>
              <Text
                style={[styles.stageCount, { color: colors.mutedForeground }]}
              >
                {doneCount}/{stage.tasks.length}
              </Text>
            </View>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: colors.muted, marginBottom: 12 },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${stagePct * 100}%`,
                    backgroundColor:
                      stagePct === 1 ? colors.primary : colors.secondary,
                  },
                ]}
              />
            </View>
            {stage.tasks.map((task) => (
              <Pressable
                key={task.id}
                style={styles.taskRow}
                onPress={() => toggleTask(stage.key, task.id)}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: task.done
                        ? colors.primary
                        : "transparent",
                      borderColor: task.done ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {task.done && <Icon name="check" size={11} color="#fff" />}
                </View>
                <Text
                  style={[
                    styles.taskLabel,
                    {
                      color: task.done
                        ? colors.mutedForeground
                        : colors.foreground,
                      textDecorationLine: task.done ? "line-through" : "none",
                    },
                  ]}
                >
                  {task.label}
                </Text>
              </Pressable>
            ))}
          </View>
        );
      })}

      <Pressable
        style={{
          backgroundColor: "#e53c3c",
          paddingVertical: 12,
          borderRadius: 12,
          alignItems: "center",
          marginBottom: 16,
        }}
        onPress={() =>
          Alert.alert("Delete Project", `Delete ${project.name}?`, [
            { text: "Cancel", style: "cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => {
                deleteProject(project.id);
              },
            },
          ])
        }
      >
        <Text
          style={{
            color: "#fff",
            fontWeight: "700",
            fontSize: 15,
          }}
        >
          Delete Project
        </Text>
      </Pressable>
    </ScrollView>
  );
}

export default function TrackScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { projects } = useApp();
  const [selected, setSelected] = useState(0);
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const current = projects[selected];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
          Progress Tracker
        </Text>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Construction
        </Text>
        {projects.length > 0 && (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={projects}
            keyExtractor={(p) => p.id}
            contentContainerStyle={styles.projectTabs}
            renderItem={({ item, index }) => (
              <Pressable
                style={[
                  styles.projectTab,
                  {
                    backgroundColor:
                      selected === index ? colors.primary : colors.card,
                    borderColor:
                      selected === index ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelected(index)}
              >
                <Text
                  style={[
                    styles.projectTabText,
                    {
                      color:
                        selected === index
                          ? colors.primaryForeground
                          : colors.foreground,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
              </Pressable>
            )}
          />
        )}
      </View>

      {current ? (
        <View style={styles.content}>
          <ProjectDetail project={current} />
        </View>
      ) : (
        <View style={styles.emptyWrap}>
          <Icon name="activity" size={56} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No projects yet
          </Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Start a construction project from your plans
          </Text>
          <Pressable
            style={[styles.createBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/plan")}
          >
            <Text style={styles.createBtnText}>Create a Plan First</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  greeting: { fontSize: 13 },
  title: { fontSize: 24, fontWeight: "700", marginTop: 2 },
  content: { flex: 1, paddingHorizontal: 16 },
  projectTabs: { paddingTop: 12, paddingBottom: 4, gap: 8 },
  projectTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: 160,
  },
  projectTabText: { fontSize: 13, fontWeight: "500" },
  overviewCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 12,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressPct: { fontSize: 32, fontWeight: "700" },
  progressCount: { fontSize: 14 },
  progressBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  budgetRow: { flexDirection: "row", alignItems: "center" },
  budgetItem: { flex: 1, alignItems: "center" },
  budgetLabel: { fontSize: 12 },
  budgetValue: { fontSize: 15, fontWeight: "700", marginTop: 2 },
  budgetDivider: { width: 1, height: 36, marginHorizontal: 8 },
  overBudgetBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 10,
    padding: 8,
    borderRadius: 8,
  },
  overBudgetText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  expensesHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  expensesTitle: { fontSize: 16, fontWeight: "700" },
  expensesCount: { fontSize: 14, fontWeight: "400" },
  addExpBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  addExpBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  expenseEmpty: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  expenseEmptyText: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  expenseCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 16,
  },
  catBreakdown: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    padding: 12,
    paddingBottom: 10,
  },
  catPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  catPillText: { fontSize: 12, fontWeight: "600" },
  expRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  expDivider: { height: 1, marginHorizontal: 12 },
  expIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  expInfo: { flex: 1, gap: 2 },
  expLabel: { fontSize: 14, fontWeight: "500" },
  expMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  expCat: { fontSize: 12 },
  expDot: { fontSize: 12 },
  expDate: { fontSize: 12 },
  expNote: { fontSize: 12, flex: 1 },
  expAmount: { fontSize: 14, fontWeight: "700" },
  showMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 12,
    borderTopWidth: 1,
  },
  showMoreText: { fontSize: 13, fontWeight: "600" },
  stagesHeading: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
    marginTop: 4,
  },
  stageCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    padding: 14,
  },
  stageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  stageIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  stageName: { flex: 1, fontSize: 15, fontWeight: "600" },
  stageCount: { fontSize: 13 },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  taskLabel: { flex: 1, fontSize: 14 },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 32,
  },
  emptyTitle: { fontSize: 20, fontWeight: "700" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  createBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 8,
  },
  createBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  analyticsCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },

  analyticsTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  analyticsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  analyticsItem: {
    flex: 1,
    alignItems: "center",
  },

  analyticsValue: {
    fontSize: 22,
    fontWeight: "700",
  },

  analyticsLabel: {
    marginTop: 4,
    fontSize: 12,
  },
});
