// app/water-point-detail.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getWaterPoints, WaterPoint, deleteWaterPoint, updateWaterPoint } from "./storage/waterStorage";
import WaterPointItem from "./components/WaterPointItem";
import { FontAwesome } from "@expo/vector-icons";

export default function WaterPointDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [waterPoint, setWaterPoint] = useState<WaterPoint | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // États pour le formulaire de modification
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [status, setStatus] = useState<WaterPoint["status"]>("functional");

  useEffect(() => {
    const fetchData = async () => {
      const points = await getWaterPoints();
      const point = points.find((p) => p.id === id);
      if (point) {
        setWaterPoint(point);
        setName(point.name);
        setDistrict(point.district);
        setPrice(point.price);
        setStatus(point.status);
      }
    };
    fetchData();
  }, [id]);

  if (!waterPoint) return <Text style={styles.loadingText}>Chargement...</Text>;

  // Supprimer le point d'eau
  const handleDelete = async () => {
    Alert.alert(
      "Supprimer",
      "Voulez-vous vraiment supprimer ce point d'eau ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            await deleteWaterPoint(waterPoint.id);
            router.back();
          },
        },
      ]
    );
  };

  // Ouvrir le modal pour modifier
  const handleEdit = () => setModalVisible(true);

  // Enregistrer les modifications
  const handleSave = async () => {
    if (!name || !district || price < 0) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs correctement.");
      return;
    }
    await updateWaterPoint(waterPoint.id, { name, district, price, status });
    const points = await getWaterPoints();
    const updated = points.find((p) => p.id === waterPoint.id) || null;
    setWaterPoint(updated);
    setModalVisible(false);
  };

  // Ouvrir Google Maps vers la position du point d'eau
  const openMaps = () => {
    const { latitude, longitude } = waterPoint.location;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Affichage du point d'eau */}
      <WaterPointItem waterPoint={waterPoint} />

      {/* Boutons Modifier / Supprimer / Google Maps */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
          <FontAwesome name="pencil" size={20} color="#fff" />
          <Text style={styles.buttonText}>Modifier</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <FontAwesome name="trash" size={20} color="#fff" />
          <Text style={styles.buttonText}>Supprimer</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.mapsButton} onPress={openMaps}>
          <FontAwesome name="map-marker" size={20} color="#fff" />
          <Text style={styles.buttonText}>Google Maps</Text>
        </TouchableOpacity>
      </View>

      {/* Modal pour modification */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Modifier le point d'eau</Text>

            <Text>Nom :</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
            />

            <Text>District :</Text>
            <TextInput
              style={styles.input}
              value={district}
              onChangeText={setDistrict}
            />

            <Text>Prix :</Text>
            <TextInput
              style={styles.input}
              value={price.toString()}
              onChangeText={(val) => setPrice(Number(val))}
              keyboardType="numeric"
            />

            <Text>Statut :</Text>
            <View style={styles.statusContainer}>
              {['functional', 'broken', 'crowded'].map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.statusButton, status === s ? styles.statusButtonActive : null]}
                  onPress={() => setStatus(s as WaterPoint["status"])}
                >
                  <Text style={status === s ? styles.statusTextActive : styles.statusText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.buttonText}>Enregistrer</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.buttonText}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rapports */}
      <Text style={styles.sectionTitle}>Rapports :</Text>
      {waterPoint.reports.length === 0 ? (
        <Text>Aucun rapport disponible</Text>
      ) : (
        waterPoint.reports.map((r, idx) => (
          <View key={idx} style={styles.report}>
            <Text>Type: {r.type}</Text>
            <Text>Description: {r.description}</Text>
            <Text>Date: {r.date}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  loadingText: { flex: 1, textAlign: "center", marginTop: 50, fontSize: 16 },
  buttonsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 16 },
  editButton: { flexDirection: 'row', backgroundColor: '#2196F3', padding: 12, borderRadius: 10, alignItems: 'center' },
  deleteButton: { flexDirection: 'row', backgroundColor: '#F44336', padding: 12, borderRadius: 10, alignItems: 'center' },
  mapsButton: { flexDirection: 'row', backgroundColor: '#4CAF50', padding: 12, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', marginLeft: 6 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginVertical: 12 },
  report: { padding: 12, backgroundColor: '#fff', borderRadius: 10, marginVertical: 6 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: "90%", backgroundColor: "#fff", borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 8, marginVertical: 6, borderRadius: 6 },
  statusContainer: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 8 },
  statusButton: { padding: 8, borderWidth: 1, borderColor: '#ccc', borderRadius: 6 },
  statusButtonActive: { backgroundColor: '#2196F3', borderColor: '#2196F3' },
  statusText: { color: '#000' },
  statusTextActive: { color: '#fff', fontWeight: 'bold' },
  modalButtons: { flexDirection: "row", justifyContent: "space-around", marginTop: 12 },
  saveButton: { backgroundColor: "#4CAF50", padding: 12, borderRadius: 10 },
  cancelButton: { backgroundColor: "#F44336", padding: 12, borderRadius: 10 },
});