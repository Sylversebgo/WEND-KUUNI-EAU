// storage/waterStorage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@water_points";

export interface WaterPoint {
  id: string;
  name: string;
  district: string;
  location: {
    latitude: number;
    longitude: number;
  };
  price: number;
  status: "functional" | "broken" | "crowded";
  reports: Array<{
    type: string;
    description: string;
    date: string;
  }>;
  createdAt: string;
}

// Récupérer tous les points d'eau
export const getWaterPoints = async (): Promise<WaterPoint[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Erreur lors de la récupération des points d'eau:", error);
    return [];
  }
};

// Ajouter un nouveau point d'eau
export const addWaterPoint = async (waterPoint: WaterPoint): Promise<void> => {
  try {
    const points = await getWaterPoints();
    points.push(waterPoint);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(points));
  } catch (error) {
    console.error("Erreur lors de l'ajout du point d'eau:", error);
    throw error;
  }
};

// Mettre à jour un point d'eau existant
export const updateWaterPoint = async (
  id: string,
  updates: Partial<Omit<WaterPoint, "id" | "createdAt">>
): Promise<void> => {
  try {
    const points = await getWaterPoints();
    const index = points.findIndex((p) => p.id === id);
    
    if (index === -1) {
      throw new Error("Point d'eau non trouvé");
    }
    
    // Fusionner les mises à jour avec le point existant
    points[index] = {
      ...points[index],
      ...updates,
    };
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(points));
  } catch (error) {
    console.error("Erreur lors de la mise à jour du point d'eau:", error);
    throw error;
  }
};

// Supprimer un point d'eau
export const deleteWaterPoint = async (id: string): Promise<void> => {
  try {
    const points = await getWaterPoints();
    const filteredPoints = points.filter((p) => p.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredPoints));
  } catch (error) {
    console.error("Erreur lors de la suppression du point d'eau:", error);
    throw error;
  }
};

// Ajouter un rapport à un point d'eau
export const addReport = async (
  id: string,
  report: {
    type: string;
    description: string;
    date: string;
  }
): Promise<void> => {
  try {
    const points = await getWaterPoints();
    const index = points.findIndex((p) => p.id === id);
    
    if (index === -1) {
      throw new Error("Point d'eau non trouvé");
    }
    
    points[index].reports.push(report);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(points));
  } catch (error) {
    console.error("Erreur lors de l'ajout du rapport:", error);
    throw error;
  }
};

// Obtenir un point d'eau spécifique par ID
export const getWaterPointById = async (id: string): Promise<WaterPoint | null> => {
  try {
    const points = await getWaterPoints();
    return points.find((p) => p.id === id) || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du point d'eau:", error);
    return null;
  }
};