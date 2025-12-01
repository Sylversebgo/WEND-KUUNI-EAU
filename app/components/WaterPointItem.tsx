// components/WaterPointItem.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,  // ← Import ViewStyle ici
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { WaterPoint } from "../storage/waterStorage";
import { calculateDistance } from "../utils/ratingUtils";

// ← Définir l'interface Props avec style et onPress
interface Props {
  waterPoint: WaterPoint;
  userLocation?: {
    latitude: number;
    longitude: number;
  } | null;
  style?: ViewStyle;      // ← Ajouter cette ligne
  onPress?: () => void;   // ← Ajouter cette ligne
}

const WaterPointItem: React.FC<Props> = ({ 
  waterPoint, 
  userLocation, 
  style,      // ← Déstructurer style
  onPress     // ← Déstructurer onPress
}) => {
  const distance = userLocation
    ? calculateDistance(
        waterPoint.location.latitude,
        waterPoint.location.longitude,
        userLocation.latitude,
        userLocation.longitude
      )
    : null;

  const getStatusColor = (status: WaterPoint["status"]) => {
    switch (status) {
      case "functional":
        return "#10B981"; // Vert
      case "broken":
        return "#EF4444"; // Rouge
      case "crowded":
        return "#F59E0B"; // Orange
      default:
        return "#6B7280"; // Gris
    }
  };

  const getStatusLabel = (status: WaterPoint["status"]) => {
    switch (status) {
      case "functional":
        return "Fonctionnel";
      case "broken":
        return "Surchargé";
      case "crowded":
        return "Bondé";
      default:
        return "Inconnu";
    }
  };

  // ← Créer le contenu du composant
  const content = (
    <View style={[styles.container, style]}>  {/* ← Appliquer le style ici */}
      <View style={styles.header}>
        <Text style={styles.name}>{waterPoint.name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(waterPoint.status) }]}>
          <Text style={styles.statusText}>{getStatusLabel(waterPoint.status)}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <MaterialCommunityIcons name="map-marker" size={16} color="#64748B" />
        <Text style={styles.infoText}>{waterPoint.district}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.priceContainer}>
          <MaterialCommunityIcons name="cash" size={16} color="#F59E0B" />
          <Text style={styles.priceText}>{waterPoint.price} FCFA</Text>
        </View>

        {distance !== null && (
          <View style={styles.distanceContainer}>
            <MaterialCommunityIcons name="map-marker-distance" size={16} color="#3B82F6" />
            <Text style={styles.distanceText}>{distance.toFixed(1)} km</Text>
          </View>
        )}
      </View>
    </View>
  );

  // ← Si onPress existe, envelopper dans TouchableOpacity
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  // ← Sinon, retourner le contenu directement
  return content;
};

export default WaterPointItem;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginVertical: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  infoText: {
    marginLeft: 6,
    fontSize: 14,
    color: "#64748B",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  priceText: {
    marginLeft: 6,
    fontSize: 16,
    fontWeight: "700",
    color: "#F59E0B",
  },
  distanceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  distanceText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
});