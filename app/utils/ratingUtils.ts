import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Calcule la note moyenne à partir d'un tableau de notes
 */
export const calculateAverageRating = (ratings: number[]): number => {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return sum / ratings.length;
};

/**
 * Formate une note pour avoir 1 chiffre après la virgule
 */
export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};

/**
 * Retourne une couleur selon la note
 */
export const getRatingColor = (rating: number): string => {
  if (rating >= 4) return "#4CAF50"; // vert
  if (rating >= 3) return "#FF9800"; // orange
  return "#F44336"; // rouge
};

/**
 * Calcule la distance en mètres entre deux coordonnées (latitude/longitude)
 * Utilise la formule de Haversine
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (value: number) => (value * Math.PI) / 180;

  const R = 6371000; // Rayon de la Terre en mètres
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance en mètres
};
