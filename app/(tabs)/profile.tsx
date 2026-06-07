import { Icon } from "@/components/Icon";
import { ListingCard } from "@/components/ListingCard";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useState } from "react";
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

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const { user, signOut, updateProfile } = useAuth();

  const {
    listings,
    savedIds,
    plans,
    projects,
    deleteListing,
    markListingSold,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const savedListings = listings.filter((l) => savedIds.includes(l.id));
  const myListings = listings.filter((l) => l.createdBy === user?.phone);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }

    await updateProfile(name.trim(), phone.trim(), city.trim());

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    setEditing(false);
  };

  const STATS = [
    { label: "Listings", value: myListings.length },
    { label: "Saved", value: savedIds.length },
    { label: "Plans", value: plans.length },
    { label: "Projects", value: projects.length },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 100 : insets.bottom + 90,
      }}
    >
      <View
        style={[
          styles.headerBg,
          { paddingTop: topPad + 12, backgroundColor: colors.primary },
        ]}
      >
        <View style={styles.avatarWrap}>
          <View style={[styles.avatar, { backgroundColor: "#fff" }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {(user?.name ?? "U").charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>
        {editing ? (
          <View style={styles.editForm}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="rgba(255,255,255,0.6)"
              style={[
                styles.editInput,
                { borderColor: "rgba(255,255,255,0.4)", color: "#fff" },
              ]}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone number"
              placeholderTextColor="rgba(255,255,255,0.6)"
              style={[
                styles.editInput,
                { borderColor: "rgba(255,255,255,0.4)", color: "#fff" },
              ]}
              keyboardType="phone-pad"
            />
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="City"
              placeholderTextColor="rgba(255,255,255,0.6)"
              style={[
                styles.editInput,
                { borderColor: "rgba(255,255,255,0.4)", color: "#fff" },
              ]}
            />
            <View style={styles.editBtns}>
              <Pressable
                style={[
                  styles.editBtn,
                  { backgroundColor: "rgba(255,255,255,0.2)" },
                ]}
                onPress={() => setEditing(false)}
              >
                <Text style={styles.editBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.editBtn, { backgroundColor: "#fff" }]}
                onPress={handleSave}
              >
                <Text style={[styles.editBtnText, { color: colors.primary }]}>
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {user?.name ?? "Set up profile"}
            </Text>
            {user?.phone && <Text style={styles.userSub}>{user.phone}</Text>}
            {user?.city && (
              <View style={styles.cityRow}>
                <Icon name="map-pin" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={styles.userSub}>{user.city}</Text>
              </View>
            )}
            <Pressable
              style={styles.editProfileBtn}
              onPress={() => {
                setName(user?.name ?? "");
                setPhone(user?.phone ?? "");
                setCity(user?.city ?? "");
                setEditing(true);
              }}
            >
              <Icon name="edit-2" size={13} color="#fff" />
              <Text style={styles.editProfileBtnText}>
                {user ? "Edit Profile" : "Set Up Profile"}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      <View
        style={[
          styles.statsRow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {STATS.map((s, i) => (
          <View
            key={s.label}
            style={[
              styles.statItem,
              i < STATS.length - 1 && {
                borderRightColor: colors.border,
                borderRightWidth: 1,
              },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {s.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Saved Properties
          </Text>
          <Text
            style={[styles.sectionCount, { color: colors.mutedForeground }]}
          >
            {savedListings.length}
          </Text>
        </View>
        {savedListings.length === 0 ? (
          <View
            style={[
              styles.emptySmall,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Icon name="heart" size={24} color={colors.mutedForeground} />
            <Text
              style={[styles.emptySmallText, { color: colors.mutedForeground }]}
            >
              No saved properties yet
            </Text>
          </View>
        ) : (
          savedListings
            .slice(0, 3)
            .map((l) => <ListingCard key={l.id} listing={l} compact />)
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            My Listings
          </Text>

          <Text
            style={[styles.sectionCount, { color: colors.mutedForeground }]}
          >
            {myListings.length}
          </Text>
        </View>

        {myListings.length === 0 ? (
          <View
            style={[
              styles.emptySmall,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={{
                color: colors.mutedForeground,
              }}
            >
              No listings created yet
            </Text>
          </View>
        ) : (
          myListings.map((item) => (
            <View
              key={item.id}
              style={[
                styles.actionRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  flexDirection: "column",
                  alignItems: "flex-start",
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: colors.foreground,
                }}
              >
                {item.title}
              </Text>

              <Text
                style={{
                  color: colors.primary,
                  fontWeight: "700",
                  marginTop: 4,
                }}
              >
                ₹{item.price.toLocaleString()}
              </Text>

              <Text
                style={{
                  color: colors.mutedForeground,
                  marginTop: 2,
                }}
              >
                {item.location}
              </Text>

              {item.isSold && (
                <Text
                  style={{
                    color: "red",
                    marginTop: 6,
                    fontWeight: "700",
                  }}
                >
                  SOLD
                </Text>
              )}

              <View
                style={{
                  flexDirection: "row",
                  gap: 10,
                  marginTop: 12,
                }}
              >
                <Pressable
                  style={{
                    backgroundColor: "#4fb3ea",
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                  }}
                  onPress={() =>
                    router.push({
                      pathname: "/edit-listing",
                      params: { id: item.id },
                    })
                  }
                >
                  <Text style={{ color: "#fff" }}>Edit</Text>
                </Pressable>

                <Pressable
                  style={{
                    backgroundColor: "#0f9417",
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                  }}
                  onPress={() => markListingSold(item.id)}
                >
                  <Text style={{ color: "#fff" }}>
                    {item.isSold ? "Available" : "Sold"}
                  </Text>
                </Pressable>

                <Pressable
                  style={{
                    backgroundColor: "#b52828",
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                  }}
                  onPress={() =>
                    Alert.alert("Delete Listing", "Are you sure?", [
                      {
                        text: "Cancel",
                        style: "cancel",
                      },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: () => deleteListing(item.id),
                      },
                    ])
                  }
                >
                  <Text style={{ color: "#fff" }}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: colors.foreground, marginBottom: 10 },
          ]}
        >
          Quick Actions
        </Text>
        {[
          {
            icon: "plus-circle",
            label: "Add New Listing",
            onPress: () => router.push("/add-listing"),
          },
          {
            icon: "layers",
            label: "New Construction Plan",
            onPress: () => router.push("/new-plan"),
          },
          {
            icon: "shield",
            label: "Check Document Fraud",
            onPress: () => router.push("/fraud-check"),
          },
        ].map((a) => (
          <Pressable
            key={a.label}
            style={[
              styles.actionRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              a.onPress();
            }}
          >
            <Icon name={a.icon} size={18} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>
              {a.label}
            </Text>
            <Icon
              name="chevron-right"
              size={18}
              color={colors.mutedForeground}
            />
          </Pressable>
        ))}
      </View>

      <Pressable
        style={{
          backgroundColor: "#166c0e",
          padding: 14,
          borderRadius: 12,
          marginTop: 20,
        }}
        onPress={async () => {
          await signOut();
          router.replace("/create-profile");
        }}
      >
        <Text
          style={{
            color: "#fff",
            textAlign: "center",
            fontWeight: "700",
          }}
        >
          Logout
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBg: { paddingHorizontal: 20, paddingBottom: 28, alignItems: "center" },
  avatarWrap: { marginBottom: 12 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  avatarText: { fontSize: 30, fontWeight: "700" },
  userInfo: { alignItems: "center", gap: 4 },
  userName: { fontSize: 20, fontWeight: "700", color: "#fff" },
  userSub: { fontSize: 14, color: "rgba(255,255,255,0.8)" },
  cityRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  editProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  editProfileBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  editForm: { width: "100%", gap: 8 },
  editInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#fff",
  },
  editBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  editBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
  },
  editBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: -16,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    elevation: 4,
  },
  statItem: { flex: 1, alignItems: "center", paddingVertical: 14 },
  statValue: { fontSize: 18, fontWeight: "700" },
  statLabel: { fontSize: 11, marginTop: 2 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  sectionCount: { fontSize: 14 },
  emptySmall: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  emptySmallText: { fontSize: 14 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  actionLabel: { flex: 1, fontSize: 15 },
});
