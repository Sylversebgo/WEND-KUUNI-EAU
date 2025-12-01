import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useState } from "react";
import { addReport } from "./storage/waterStorage";
import { useRouter } from "expo-router";

export default function Report() {
  const [waterPointId, setWaterPointId] = useState("");
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();

  const handleSubmit = async () => {
    if (!waterPointId || !type || !description) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    await addReport(waterPointId, {
      type: type as any,
      description,
      date: new Date().toISOString(),
    });

    Alert.alert("Succès", "Rapport ajouté !");
    router.push("/");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ajouter un rapport</Text>
      <TextInput
        placeholder="ID du point d'eau"
        style={styles.input}
        value={waterPointId}
        onChangeText={setWaterPointId}
      />
      <TextInput
        placeholder="Type (panne, file, prix, qualite)"
        style={styles.input}
        value={type}
        onChangeText={setType}
      />
      <TextInput
        placeholder="Description"
        style={styles.input}
        value={description}
        onChangeText={setDescription}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Envoyer</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#f5f5f5" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 24, color: "#2196F3" },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 12, borderRadius: 8, marginBottom: 16 },
  button: { backgroundColor: "#2196F3", padding: 16, borderRadius: 10, marginTop: 12 },
  buttonText: { color: "white", textAlign: "center", fontWeight: "600" },
});
