// app/add-water-point.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { addWaterPoint, WaterPoint } from "./storage/waterStorage";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const PRIMARY_COLOR = "#2DD4BF";
const SUCCESS_COLOR = "#10B981";
const TEXT_COLOR = "#0F172A";
const MUTED_TEXT_COLOR = "#64748B";
const BACKGROUND_COLOR = "#F8FAFC";
const CARD_BACKGROUND = "#FFFFFF";

export default function AddWaterPoint() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<WaterPoint["status"]>("functional");
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    setGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission refusée",
          "La localisation est nécessaire pour ajouter un point d'eau."
        );
        setGettingLocation(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (error) {
      console.error("Erreur de localisation:", error);
      Alert.alert("Erreur", "Impossible d'obtenir votre position.");
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSave = async () => {
    // Validation des champs
    if (!name.trim()) {
      Alert.alert("Erreur", "Veuillez entrer un nom pour le point d'eau.");
      return;
    }

    if (!district.trim()) {
      Alert.alert("Erreur", "Veuillez entrer le district.");
      return;
    }

    if (!price.trim() || isNaN(Number(price)) || Number(price) < 0) {
      Alert.alert("Erreur", "Veuillez entrer un prix valide.");
      return;
    }

    if (!location) {
      Alert.alert("Erreur", "Position GPS non disponible. Veuillez réessayer.");
      return;
    }

    setLoading(true);

    try {
      const newWaterPoint: WaterPoint = {
        id: Date.now().toString(), // Génère un ID unique
        name: name.trim(),
        district: district.trim(),
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        price: Number(price),
        status: status,
        reports: [],
        createdAt: new Date().toISOString(),
      };

      await addWaterPoint(newWaterPoint);
      
      Alert.alert(
        "Succès",
        "Point d'eau ajouté avec succès !",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      Alert.alert("Erreur", "Impossible d'ajouter le point d'eau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const statusOptions: Array<{ value: WaterPoint["status"]; label: string; color: string }> = [
    { value: "functional", label: "Fonctionnel", color: SUCCESS_COLOR },
    { value: "broken", label: "En panne", color: "#EF4444" },
    { value: "crowded", label: "Bondé", color: "#F59E0B" },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="water-plus" size={48} color={PRIMARY_COLOR} />
        <Text style={styles.title}>Ajouter un point d'eau</Text>
        <Text style={styles.subtitle}>Aidez la communauté à trouver de l'eau</Text>
      </View>

      <View style={styles.form}>
        {/* Nom */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nom du point d'eau *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Forage SEBGO"
            value={name}
            onChangeText={setName}
            placeholderTextColor={MUTED_TEXT_COLOR}
          />
        </View>

        {/* District */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>District / Quartier *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Bobo-Dioulasso"
            value={district}
            onChangeText={setDistrict}
            placeholderTextColor={MUTED_TEXT_COLOR}
          />
        </View>

        {/* Prix */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Prix (FCFA) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 25"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            placeholderTextColor={MUTED_TEXT_COLOR}
          />
        </View>

        {/* Statut */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Statut *</Text>
          <View style={styles.statusContainer}>
            {statusOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.statusButton,
                  status === option.value && {
                    backgroundColor: option.color,
                    borderColor: option.color,
                  },
                ]}
                onPress={() => setStatus(option.value)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    status === option.value && styles.statusButtonTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Localisation */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Localisation GPS</Text>
          {gettingLocation ? (
            <View style={styles.locationLoading}>
              <ActivityIndicator size="small" color={PRIMARY_COLOR} />
              <Text style={styles.locationText}>Obtention de la position...</Text>
            </View>
          ) : location ? (
            <View style={styles.locationSuccess}>
              <MaterialCommunityIcons name="check-circle" size={20} color={SUCCESS_COLOR} />
              <Text style={styles.locationText}>
                Position obtenue: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
              </Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.locationButton} onPress={getCurrentLocation}>
              <MaterialCommunityIcons name="crosshairs-gps" size={20} color={PRIMARY_COLOR} />
              <Text style={styles.locationButtonText}>Obtenir ma position</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Boutons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <MaterialCommunityIcons name="content-save" size={20} color="#fff" />
                <Text style={styles.buttonText}>Enregistrer</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.back()}
            disabled={loading}
          >
            <MaterialCommunityIcons name="close" size={20} color="#fff" />
            <Text style={styles.buttonText}>Annuler</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_COLOR,
  },
  header: {
    backgroundColor: CARD_BACKGROUND,
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: TEXT_COLOR,
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: MUTED_TEXT_COLOR,
    marginTop: 4,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: TEXT_COLOR,
    marginBottom: 8,
  },
  input: {
    backgroundColor: CARD_BACKGROUND,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: TEXT_COLOR,
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  statusButton: {
    flex: 1,
    padding: 14,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: CARD_BACKGROUND,
  },
  statusButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: MUTED_TEXT_COLOR,
  },
  statusButtonTextActive: {
    color: "#fff",
  },
  locationLoading: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: CARD_BACKGROUND,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  locationSuccess: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: SUCCESS_COLOR,
  },
  locationText: {
    marginLeft: 8,
    fontSize: 13,
    color: TEXT_COLOR,
    flex: 1,
  },
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    backgroundColor: CARD_BACKGROUND,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: PRIMARY_COLOR,
  },
  locationButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "600",
    color: PRIMARY_COLOR,
  },
  buttonContainer: {
    marginTop: 20,
    gap: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveButton: {
    backgroundColor: SUCCESS_COLOR,
  },
  cancelButton: {
    backgroundColor: "#EF4444",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});