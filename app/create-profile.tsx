import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { useAuth } from "@/context/AuthContext";

export default function CreateProfile() {
  const { createProfile, user } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    if (user) {
      router.replace("/(tabs)");
    }
  }, [user]);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Name Required", "Please enter your name");
      return;
    }

    if (phone.length < 10) {
      Alert.alert("Invalid Phone", "Please enter a valid phone number");
      return;
    }

    await createProfile(name.trim(), phone.trim(), city.trim());
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.logoCircle}>
        <Text style={styles.logo}>🏗️</Text>
      </View>

      <Text style={styles.appName}>Land2Build</Text>

      <Text style={styles.subtitle}>
        Discover land, plan construction and track your building journey.
      </Text>

      <View style={styles.card}>
        <Text style={styles.heading}>Create Your Profile</Text>

        <TextInput
          placeholder="Full Name"
          placeholderTextColor="#64748B"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />

        <TextInput
          placeholder="Phone Number"
          placeholderTextColor="#64748B"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={styles.input}
        />

        <TextInput
          placeholder="City"
          placeholderTextColor="#64748B"
          value={city}
          onChangeText={setCity}
          style={styles.input}
        />

        <Pressable style={styles.button} onPress={handleCreate}>
          <Text style={styles.buttonText}>Create Account</Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>Build smarter. Build better.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F8FAFC",
  },

  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#DCFCE7",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  logo: {
    fontSize: 42,
  },

  appName: {
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
    color: "#166534",
  },

  subtitle: {
    textAlign: "center",
    color: "#64748B",
    marginTop: 8,
    marginBottom: 30,
    fontSize: 15,
    lineHeight: 22,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },

  heading: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 20,
    color: "#0F172A",
  },

  input: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    backgroundColor: "#F8FAFC",
    fontSize: 15,
    color: "#0F172A",
  },

  button: {
    backgroundColor: "#16A34A",
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 8,
  },

  buttonText: {
    color: "#edf5f0",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
  },

  footer: {
    textAlign: "center",
    marginTop: 20,
    color: "#94A3B8",
    fontSize: 13,
  },
});
