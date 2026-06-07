import { useLocalSearchParams, router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function EditListingScreen() {
  const colors = useColors();

  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    listings,
    updateListing,
  } = useApp();

  const listing = useMemo(
    () => listings.find((x) => x.id === id),
    [listings, id]
  );

  const [title, setTitle] = useState(listing?.title ?? "");
  const [price, setPrice] = useState(
    listing?.price?.toString() ?? ""
  );
  const [location, setLocation] = useState(
    listing?.location ?? ""
  );
  const [description, setDescription] = useState(
    listing?.description ?? ""
  );

  if (!listing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>Listing not found</Text>
      </View>
    );
  }

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert(
        "Validation",
        "Please enter a title"
      );
      return;
    }

    updateListing({
      ...listing,
      title,
      price: Number(price),
      location,
      description,
    });

    Alert.alert(
      "Success",
      "Listing updated successfully"
    );

    router.back();
  };

  return (
    <ScrollView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
      contentContainerStyle={{
        padding: 16,
      }}
    >
      <Text
        style={[
          styles.heading,
          { color: colors.foreground },
        ]}
      >
        Edit Listing
      </Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Title"
        style={[
          styles.input,
          {
            borderColor: colors.border,
            color: colors.foreground,
          },
        ]}
      />

      <TextInput
        value={price}
        onChangeText={setPrice}
        placeholder="Price"
        keyboardType="numeric"
        style={[
          styles.input,
          {
            borderColor: colors.border,
            color: colors.foreground,
          },
        ]}
      />

      <TextInput
        value={location}
        onChangeText={setLocation}
        placeholder="Location"
        style={[
          styles.input,
          {
            borderColor: colors.border,
            color: colors.foreground,
          },
        ]}
      />

      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Description"
        multiline
        numberOfLines={5}
        style={[
          styles.input,
          styles.multiline,
          {
            borderColor: colors.border,
            color: colors.foreground,
          },
        ]}
      />

      <Pressable
        style={[
          styles.button,
          { backgroundColor: colors.primary },
        ]}
        onPress={handleSave}
      >
        <Text style={styles.buttonText}>
          Save Changes
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  heading: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },

  multiline: {
    height: 120,
    textAlignVertical: "top",
  },

  button: {
    height: 52,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});