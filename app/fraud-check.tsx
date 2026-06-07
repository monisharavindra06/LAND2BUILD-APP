import { Icon } from "@/components/Icon";
import { useColors } from "@/hooks/useColors";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type RiskLevel = "low" | "medium" | "high";
type AnalysisResult = {
  riskLevel: RiskLevel;
  score: number;
  checks: { label: string; passed: boolean; detail: string }[];
  summary: string;
};

const MOCK_RESULTS: AnalysisResult[] = [
  {
    riskLevel: "low",
    score: 92,
    checks: [
      {
        label: "Document Authenticity",
        passed: true,
        detail: "Signatures and seals verified",
      },
      {
        label: "Ownership Chain",
        passed: true,
        detail: "Clear title history found",
      },
      {
        label: "Duplicate Detection",
        passed: true,
        detail: "No duplicates found in database",
      },
      {
        label: "Tamper Detection",
        passed: true,
        detail: "Document integrity intact",
      },
      {
        label: "Registration Match",
        passed: true,
        detail: "Matches government records",
      },
    ],
    summary:
      "Document appears genuine with a low fraud risk. Proceed with due diligence.",
  },
  {
    riskLevel: "medium",
    score: 58,
    checks: [
      {
        label: "Document Authenticity",
        passed: true,
        detail: "Basic verification passed",
      },
      {
        label: "Ownership Chain",
        passed: false,
        detail: "Gap found in 2018-2020 transfer records",
      },
      {
        label: "Duplicate Detection",
        passed: true,
        detail: "No duplicates detected",
      },
      {
        label: "Tamper Detection",
        passed: false,
        detail: "Minor inconsistencies in font detected",
      },
      {
        label: "Registration Match",
        passed: true,
        detail: "Partial match with records",
      },
    ],
    summary:
      "Moderate risk detected. Recommend physical verification before proceeding.",
  },
  {
    riskLevel: "high",
    score: 24,
    checks: [
      {
        label: "Document Authenticity",
        passed: false,
        detail: "Forged seal detected",
      },
      {
        label: "Ownership Chain",
        passed: false,
        detail: "Multiple conflicting claims found",
      },
      {
        label: "Duplicate Detection",
        passed: false,
        detail: "2 duplicate documents detected",
      },
      {
        label: "Tamper Detection",
        passed: false,
        detail: "Digital tampering evidence found",
      },
      {
        label: "Registration Match",
        passed: true,
        detail: "Registration found",
      },
    ],
    summary:
      "High fraud risk detected. Do NOT proceed without legal expert review.",
  },
];

const RISK_CONFIG = {
  low: {
    color: "#16A34A",
    bg: "#16A34A15",
    label: "LOW RISK",
    icon: "check-circle",
  },
  medium: {
    color: "#D97706",
    bg: "#D9770615",
    label: "MEDIUM RISK",
    icon: "alert-circle",
  },
  high: {
    color: "#EF4444",
    bg: "#EF444415",
    label: "HIGH RISK",
    icon: "x-circle",
  },
};

export default function FraudCheckScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<"upload" | "analyzing" | "result">("upload");
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const [uploadedFile, setUploadedFile] = useState<any>(null);

  const DOC_TYPES = [
    { key: "sale_deed", label: "Sale Deed", icon: "file-text" },
    { key: "title_deed", label: "Title Deed", icon: "award" },
    { key: "encumbrance", label: "Encumbrance Certificate", icon: "shield" },
    { key: "mutation", label: "Mutation Register", icon: "book" },
    { key: "patta", label: "Patta / Chitta", icon: "clipboard" },
  ];

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png", "image/jpg"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled) {
        const file = result.assets[0];

        if (file.size && file.size > 10 * 1024 * 1024) {
          alert("File size must be less than 10 MB");
          return;
        }

        setUploadedFile(file);

        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
      }
    } catch (error) {
      console.log("Document picker error:", error);
    }
  };

  const runAnalysis = () => {
    if (!selectedDoc) {
      alert("Please select a document type");
      return;
    }

    if (!uploadedFile) {
      alert("Please upload a document first");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    setStep("analyzing");

    setTimeout(() => {
      const idx = Math.floor(Math.random() * MOCK_RESULTS.length);

      setResult(MOCK_RESULTS[idx]);

      setStep("result");

      Haptics.notificationAsync(
        MOCK_RESULTS[idx].riskLevel === "low"
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning,
      );
    }, 3000);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 20 }}
      >
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Icon name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            AI Fraud Detection
          </Text>
        </View>

        {step === "upload" && (
          <View style={styles.body}>
            <View
              style={[
                styles.heroBanner,
                { backgroundColor: colors.primary + "10" },
              ]}
            >
              <View
                style={[styles.heroIcon, { backgroundColor: colors.primary }]}
              >
                <Icon name="shield" size={32} color="#fff" />
              </View>
              <Text style={[styles.heroTitle, { color: colors.foreground }]}>
                Verify Land Documents
              </Text>
              <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
                Our AI checks for tampering, ownership conflicts, and duplicate
                records
              </Text>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Select Document Type
            </Text>
            <View style={styles.docGrid}>
              {DOC_TYPES.map((doc) => (
                <Pressable
                  key={doc.key}
                  style={[
                    styles.docChip,
                    {
                      backgroundColor:
                        selectedDoc === doc.key ? colors.primary : colors.card,
                      borderColor:
                        selectedDoc === doc.key
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setSelectedDoc(doc.key);
                  }}
                >
                  <Icon
                    name={doc.icon}
                    size={16}
                    color={
                      selectedDoc === doc.key ? "#fff" : colors.mutedForeground
                    }
                  />
                  <Text
                    style={[
                      styles.docLabel,
                      {
                        color:
                          selectedDoc === doc.key ? "#fff" : colors.foreground,
                      },
                    ]}
                  >
                    {doc.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={[
                styles.uploadBox,
                {
                  backgroundColor: colors.card,
                  borderColor: selectedDoc ? colors.primary : colors.border,
                  opacity: selectedDoc ? 1 : 0.6,
                },
              ]}
              onPress={() => {
                if (!selectedDoc) return;
                pickDocument();
              }}
            >
              <Icon
                name="upload-cloud"
                size={36}
                color={selectedDoc ? colors.primary : colors.mutedForeground}
              />

              <Text style={[styles.uploadTitle, { color: colors.foreground }]}>
                Upload Document
              </Text>

              <Text
                style={[styles.uploadSub, { color: colors.mutedForeground }]}
              >
                PDF, JPG, PNG up to 10MB
              </Text>

              <View
                style={[styles.uploadBtn, { backgroundColor: colors.muted }]}
              >
                <Text
                  style={[styles.uploadBtnText, { color: colors.foreground }]}
                >
                  Choose File
                </Text>
              </View>

              {uploadedFile && (
                <View
                  style={{
                    marginTop: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: colors.primary,
                      fontWeight: "700",
                      textAlign: "center",
                    }}
                  >
                    ✓ File Selected
                  </Text>

                  <Text
                    style={{
                      color: colors.foreground,
                      marginTop: 4,
                      textAlign: "center",
                    }}
                  >
                    {uploadedFile.name}
                  </Text>

                  {uploadedFile.size && (
                    <Text
                      style={{
                        color: colors.mutedForeground,
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </Text>
                  )}
                </View>
              )}
            </Pressable>

            <Pressable
              style={[
                styles.analyzeBtn,
                {
                  backgroundColor:
                    selectedDoc && uploadedFile ? colors.primary : colors.muted,
                },
              ]}
              onPress={runAnalysis}
              disabled={!selectedDoc || !uploadedFile}
            >
              <Icon
                name="cpu"
                size={18}
                color={selectedDoc ? "#fff" : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.analyzeBtnText,
                  {
                    color:
                      selectedDoc && uploadedFile
                        ? "#fff"
                        : colors.mutedForeground,
                  },
                ]}
              >
                Run AI Analysis
              </Text>
            </Pressable>

            <View
              style={[styles.disclaimer, { backgroundColor: colors.muted }]}
            >
              <Icon name="info" size={13} color={colors.mutedForeground} />
              <Text
                style={[
                  styles.disclaimerText,
                  { color: colors.mutedForeground },
                ]}
              >
                This analysis is AI-assisted and for informational purposes
                only. Always consult a legal expert for final decisions.
              </Text>
            </View>
          </View>
        )}

        {step === "analyzing" && (
          <View style={styles.analyzingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.analyzingTitle, { color: colors.foreground }]}>
              Analyzing Document...
            </Text>
            {[
              "Checking document authenticity",
              "Scanning for tampering",
              "Verifying ownership chain",
              "Cross-referencing records",
            ].map((s) => (
              <View key={s} style={styles.stepRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text
                  style={[styles.stepText, { color: colors.mutedForeground }]}
                >
                  {s}
                </Text>
              </View>
            ))}
          </View>
        )}

        {step === "result" && result && (
          <View style={styles.body}>
            <View
              style={[
                styles.scoreCard,
                {
                  backgroundColor: RISK_CONFIG[result.riskLevel].bg,
                  borderColor: RISK_CONFIG[result.riskLevel].color + "30",
                },
              ]}
            >
              <Icon
                name={RISK_CONFIG[result.riskLevel].icon}
                size={36}
                color={RISK_CONFIG[result.riskLevel].color}
              />
              <Text
                style={[
                  styles.scoreLabel,
                  { color: RISK_CONFIG[result.riskLevel].color },
                ]}
              >
                {RISK_CONFIG[result.riskLevel].label}
              </Text>
              <View style={styles.scoreRow}>
                <Text style={[styles.scoreNum, { color: colors.foreground }]}>
                  {result.score}
                </Text>
                <Text
                  style={[styles.scoreMax, { color: colors.mutedForeground }]}
                >
                  /100
                </Text>
              </View>
              <Text
                style={[styles.scoreCaption, { color: colors.mutedForeground }]}
              >
                Fraud Risk Score
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.summaryText, { color: colors.foreground }]}>
                {result.summary}
              </Text>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Verification Checks
            </Text>
            {result.checks.map((c) => (
              <View
                key={c.label}
                style={[
                  styles.checkRow,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.checkIcon,
                    { backgroundColor: c.passed ? "#16A34A15" : "#EF444415" },
                  ]}
                >
                  <Icon
                    name={c.passed ? "check" : "x"}
                    size={14}
                    color={c.passed ? "#16A34A" : "#EF4444"}
                  />
                </View>
                <View style={styles.checkInfo}>
                  <Text
                    style={[styles.checkLabel, { color: colors.foreground }]}
                  >
                    {c.label}
                  </Text>
                  <Text
                    style={[
                      styles.checkDetail,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {c.detail}
                  </Text>
                </View>
                <View
                  style={[
                    styles.checkBadge,
                    { backgroundColor: c.passed ? "#16A34A15" : "#EF444415" },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: c.passed ? "#16A34A" : "#EF4444",
                    }}
                  >
                    {c.passed ? "PASS" : "FAIL"}
                  </Text>
                </View>
              </View>
            ))}

            <Pressable
              style={[
                styles.analyzeBtn,
                { backgroundColor: colors.primary, marginTop: 8 },
              ]}
              onPress={() => {
                setStep("upload");
                setSelectedDoc(null);
                setResult(null);
              }}
            >
              <Icon name="refresh-cw" size={18} color="#fff" />
              <Text style={[styles.analyzeBtnText, { color: "#fff" }]}>
                Check Another Document
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    paddingTop: 24,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  body: { paddingHorizontal: 16, paddingTop: 8 },
  heroBanner: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  heroSub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 10 },
  docGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  docChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  docLabel: { fontSize: 13, fontWeight: "500" },
  uploadBox: {
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: "dashed",
    padding: 24,
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  uploadTitle: { fontSize: 15, fontWeight: "600" },
  uploadSub: { fontSize: 12 },
  uploadBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  uploadBtnText: { fontSize: 14, fontWeight: "500" },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  analyzeBtnText: { fontSize: 15, fontWeight: "700" },
  disclaimer: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
  },
  disclaimerText: { fontSize: 12, flex: 1, lineHeight: 18 },
  analyzingWrap: { padding: 40, alignItems: "center", gap: 16 },
  analyzingTitle: { fontSize: 18, fontWeight: "600" },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepText: { fontSize: 14 },
  scoreCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  scoreLabel: { fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  scoreRow: { flexDirection: "row", alignItems: "baseline", gap: 2 },
  scoreNum: { fontSize: 48, fontWeight: "800" },
  scoreMax: { fontSize: 20 },
  scoreCaption: { fontSize: 13 },
  summaryCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  summaryText: { fontSize: 14, lineHeight: 22 },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  checkIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  checkInfo: { flex: 1 },
  checkLabel: { fontSize: 14, fontWeight: "600" },
  checkDetail: { fontSize: 12, marginTop: 2 },
  checkBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
});
