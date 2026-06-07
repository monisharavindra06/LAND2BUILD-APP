import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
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
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { LandListing } from "@/constants/data";

const TYPES = [
  { key: "residential", label: "Residential" },
  { key: "commercial", label: "Commercial" },
  { key: "agricultural", label: "Agricultural" },
  { key: "industrial", label: "Industrial" },
];

const SIZE_UNITS = [
  { key: "sqft", label: "sq.ft" },
  { key: "acres", label: "acres" },
  { key: "sqm", label: "sq.m" },
];

const MAX_PHOTOS = 6;

export default function AddListingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addListing, user } = useApp();
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [size, setSize] = useState("");
  const [sizeUnit, setSizeUnit] = useState<"sqft" | "acres" | "sqm">("sqft");
  const [location, setLocation] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState<"residential" | "commercial" | "agricultural" | "industrial">("residential");
  const [description, setDescription] = useState("");
  const [ownerName, setOwnerName] = useState(user?.name ?? "");
  const [ownerPhone, setOwnerPhone] = useState(user?.phone ?? "");

  const requestAndPickFromGallery = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") { Alert.alert("Permission needed", "Please allow photo library access."); return; }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - images.length, quality: 0.75, aspect: [4, 3],
    });
    if (!result.canceled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setImages((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, MAX_PHOTOS));
    }
  };

  const requestAndPickFromCamera = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") { Alert.alert("Permission needed", "Please allow camera access."); return; }
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.75, aspect: [4, 3] });
    if (!result.canceled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setImages((prev) => [...prev, result.assets[0].uri].slice(0, MAX_PHOTOS));
    }
  };

  const showPickerOptions = () => {
    if (images.length >= MAX_PHOTOS) { Alert.alert("Max photos", `You can upload up to ${MAX_PHOTOS} photos.`); return; }
    if (Platform.OS === "web") { requestAndPickFromGallery(); return; }
    Alert.alert("Add Photo", "Choose a source", [
      { text: "Camera", onPress: requestAndPickFromCamera },
      { text: "Photo Library", onPress: requestAndPickFromGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleSubmit = () => {
    if (!title.trim() || !price || !size || !location.trim()) {
      Alert.alert("Missing Info", "Please fill in title, price, size, and location."); return;
    }
    const priceNum = parseFloat(price.replace(/,/g, ""));
    const sizeNum = parseFloat(size);
    if (isNaN(priceNum) || isNaN(sizeNum)) { Alert.alert("Invalid Input", "Price and size must be valid numbers."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const listing: LandListing = {
      id: Date.now().toString(),

      title: title.trim(),
      price: priceNum,
      size: sizeNum,
      sizeUnit,

      location: location.trim(),
      city: city.trim(),

      type,
      description,

      images,

      ownerName: user?.name ?? ownerName,
      ownerPhone: user?.phone ?? ownerPhone,

      createdBy: user?.phone ?? "",
      isSold: false,
      createdAt: Date.now(),

      status: "for_sale",
      rating: 4,
      verified: false,
      listedAt: Date.now(),
    };
    addListing(listing);
    Alert.alert("Listed!", "Your property has been listed successfully.", [{ text: "OK", onPress: () => router.back() }]);
  };

  const inputStyle = [styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }];

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      {children}
    </View>
  );

  

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Icon name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Add Listing</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.body, { paddingBottom: bottomPad + 80 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.photoSection}>
          <View style={styles.photoSectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Property Photos</Text>
            <Text style={[styles.photoCount, { color: colors.mutedForeground }]}>{images.length}/{MAX_PHOTOS}</Text>
          </View>
          <View style={styles.photoGrid}>
            {images.map((uri, idx) => (
              <View key={uri + idx} style={styles.photoThumb}>
                <Image source={{ uri }} style={styles.thumbImage} resizeMode="cover" />
                {idx === 0 && (
                  <View style={[styles.mainBadge, { backgroundColor: colors.primary }]}>
                    <Text style={styles.mainBadgeText}>Main</Text>
                  </View>
                )}
                <Pressable style={styles.removeBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setImages((prev) => prev.filter((_, i) => i !== idx)); }} hitSlop={4}>
                  <View style={styles.removeBtnInner}>
                    <Icon name="x" size={11} color="#fff" />
                  </View>
                </Pressable>
              </View>
            ))}
            {images.length < MAX_PHOTOS && (
              <Pressable style={[styles.addPhotoBtn, { backgroundColor: colors.muted, borderColor: colors.border }]} onPress={showPickerOptions}>
                <Icon name="camera" size={22} color={colors.primary} />
                <Text style={[styles.addPhotoText, { color: colors.primary }]}>
                  {images.length === 0 ? "Add Photos" : "Add More"}
                </Text>
              </Pressable>
            )}
          </View>
          {images.length === 0 && (
            <View style={[styles.photoHint, { backgroundColor: colors.muted }]}>
              <Icon name="info" size={13} color={colors.mutedForeground} />
              <Text style={[styles.photoHintText, { color: colors.mutedForeground }]}>
                Listings with photos get 3× more enquiries. Add up to {MAX_PHOTOS} photos.
              </Text>
            </View>
          )}
        </View>

        <Field label="Property Title *">
          <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Prime Residential Plot in Whitefield" placeholderTextColor={colors.mutedForeground} style={inputStyle} />
        </Field>
        <Field label="Property Type *">
          <View style={styles.chipRow}>
            {TYPES.map((t) => (
              <Pressable key={t.key} style={[styles.typeChip, { backgroundColor: type === t.key ? colors.primary : colors.card, borderColor: type === t.key ? colors.primary : colors.border }]} onPress={() => { Haptics.selectionAsync(); setType(t.key as typeof type); }}>
                <Text style={[styles.typeChipText, { color: type === t.key ? "#fff" : colors.foreground }]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        </Field>
        <Field label="Price (₹) *">
          <TextInput value={price} onChangeText={setPrice} placeholder="e.g. 1500000" placeholderTextColor={colors.mutedForeground} style={inputStyle} keyboardType="numeric" />
        </Field>
        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Size *</Text>
            <TextInput value={size} onChangeText={setSize} placeholder="e.g. 2400" placeholderTextColor={colors.mutedForeground} style={inputStyle} keyboardType="numeric" />
          </View>
          <View style={[styles.field, { flex: 0.9 }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Unit</Text>
            <View style={styles.chipRow}>
              {SIZE_UNITS.map((u) => (
                <Pressable key={u.key} style={[styles.unitChip, { backgroundColor: sizeUnit === u.key ? colors.primary : colors.card, borderColor: sizeUnit === u.key ? colors.primary : colors.border }]} onPress={() => setSizeUnit(u.key as typeof sizeUnit)}>
                  <Text style={{ fontSize: 12, color: sizeUnit === u.key ? "#fff" : colors.foreground }}>{u.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
        <Field label="Location / Area *">
          <TextInput value={location} onChangeText={setLocation} placeholder="e.g. Sector 12, Whitefield" placeholderTextColor={colors.mutedForeground} style={inputStyle} />
        </Field>
        <Field label="City">
          <TextInput value={city} onChangeText={setCity} placeholder="e.g. Bangalore" placeholderTextColor={colors.mutedForeground} style={inputStyle} />
        </Field>
        <Field label="Description">
          <TextInput value={description} onChangeText={setDescription} placeholder="Describe the property, nearby amenities, road access..." placeholderTextColor={colors.mutedForeground} style={[inputStyle, styles.textarea]} multiline numberOfLines={4} textAlignVertical="top" />
        </Field>
        <Field label="Owner / Contact Name">
          <TextInput value={ownerName} onChangeText={setOwnerName} placeholder="Your name" placeholderTextColor={colors.mutedForeground} style={inputStyle} />
        </Field>
        <Field label="Contact Phone">
          <TextInput value={ownerPhone} onChangeText={setOwnerPhone} placeholder="+91 XXXXX XXXXX" placeholderTextColor={colors.mutedForeground} style={inputStyle} keyboardType="phone-pad" />
        </Field>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 8 }]}>
        <Pressable style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleSubmit}>
          <Icon name="check" size={18} color="#fff" />
          <Text style={styles.submitBtnText}>
            Post Listing{images.length > 0 ? ` · ${images.length} photo${images.length > 1 ? "s" : ""}` : ""}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const THUMB_SIZE = 96;
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, paddingTop: 24 },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  body: { paddingHorizontal: 16 },
  photoSection: { marginBottom: 18 },
  photoSectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "700" },
  photoCount: { fontSize: 13 },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photoThumb: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 10, overflow: "hidden", position: "relative" },
  thumbImage: { width: "100%", height: "100%" },
  mainBadge: { position: "absolute", bottom: 5, left: 5, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  mainBadgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  removeBtn: { position: "absolute", top: 4, right: 4 },
  removeBtnInner: { width: 20, height: 20, borderRadius: 10, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" },
  addPhotoBtn: { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: 10, borderWidth: 1.5, borderStyle: "dashed", alignItems: "center", justifyContent: "center", gap: 5 },
  addPhotoText: { fontSize: 11, fontWeight: "600" },
  photoHint: { flexDirection: "row", gap: 7, padding: 10, borderRadius: 8, marginTop: 8, alignItems: "flex-start" },
  photoHintText: { fontSize: 12, flex: 1, lineHeight: 17 },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: "600", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.3 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 },
  textarea: { minHeight: 90, paddingTop: 11 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1 },
  typeChipText: { fontSize: 13, fontWeight: "500" },
  unitChip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, borderWidth: 1 },
  row: { flexDirection: "row", gap: 10 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 14, borderRadius: 14 },
  submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});
