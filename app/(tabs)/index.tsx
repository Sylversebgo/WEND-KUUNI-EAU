import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  Linking,
  Image,
} from "react-native";
import { useRouter, useFocusEffect, Stack } from "expo-router";
import * as Location from "expo-location";
import WaterPointItem from "../components/WaterPointItem";
import { getWaterPoints, WaterPoint } from "../storage/waterStorage";
import { calculateDistance } from "../utils/ratingUtils";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";

// Palette de couleurs moderne
const PRIMARY_COLOR = "#2DD4BF";
const SECONDARY_COLOR = "#3B82F6";
const ACCENT_COLOR = "#F59E0B";
const SUCCESS_COLOR = "#10B981";
const BACKGROUND_COLOR = "#F8FAFC";
const CARD_BACKGROUND = "#FFFFFF";
const TEXT_COLOR = "#0F172A";
const MUTED_TEXT_COLOR = "#64748B";
const SHADOW_STYLE = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.12,
  shadowRadius: 16,
  elevation: 12,
};

const Home = () => {
  const router = useRouter();

  // États
  const [waterPoints, setWaterPoints] = useState<WaterPoint[]>([]);
  const [filteredPoints, setFilteredPoints] = useState<WaterPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [activeFilter, setActiveFilter] = useState<
    "all" | "nearby" | "cheap" | "functional"
  >("all");

  // Définition des filtres avec icônes et couleurs
  const filters = [
    { 
      key: "all", 
      label: "TOUS", 
      icon: "water" as const,
      color: "#06B6D4"
    },
    { 
      key: "nearby", 
      label: "PROCHE", 
      icon: "map-marker-distance" as const,
      color: "#3B82F6"
    },
    { 
      key: "cheap", 
      label: "ÉCONO", 
      icon: "cash" as const,
      color: "#F59E0B"
    },
    { 
      key: "functional", 
      label: "OUVERT", 
      icon: "check-circle-outline" as const,
      color: "#10B981"
    },
  ];

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission refusée",
          "La localisation est nécessaire pour certaines fonctionnalités."
        );
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (e) {
      console.error("Erreur localisation:", e);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const points = await getWaterPoints();
      setWaterPoints(points);
      applyFilter(points, activeFilter);
    } catch (e) {
      Alert.alert("Erreur", "Impossible de charger les points d'eau.");
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (
    points: WaterPoint[],
    filter: typeof activeFilter
  ) => {
    let filtered = [...points];
    switch (filter) {
      case "nearby":
        if (userLocation) {
          filtered.sort(
            (a, b) =>
              calculateDistance(
                a.location.latitude,
                a.location.longitude,
                userLocation.latitude,
                userLocation.longitude
              ) -
              calculateDistance(
                b.location.latitude,
                b.location.longitude,
                userLocation.latitude,
                userLocation.longitude
              )
          );
        }
        break;
      case "cheap":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "functional":
        filtered = filtered.filter((p) => p.status === "functional");
        break;
    }
    setFilteredPoints(filtered);
    setActiveFilter(filter);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [activeFilter, userLocation])
  );

  useEffect(() => {
    requestLocationPermission();
    loadData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={PRIMARY_COLOR} />
          <Text style={styles.loadingText}>Chargement des points d'eau...</Text>
        </View>
      </View>
    );
  }

  const openMaps = () => {
    if (!userLocation) return;
    const { latitude, longitude } = userLocation;
    const url = `http://maps.google.com/?q=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  return (
    <>
      {/* Configuration du Stack pour cacher le header */}
      <Stack.Screen 
        options={{
          headerShown: false,
        }} 
      />
      
      <View style={styles.container}>
        {/* Header moderne */}
        <View style={styles.headerContainer}>
          <View style={[styles.header, SHADOW_STYLE]}>
            <View style={styles.headerContent}>
              <View style={styles.logoContainer}>
                <Image
                  source={require("../assets/logo.jpg") as any}
                  style={styles.logo}
                />
              </View>
              <View style={styles.headerTextContainer}>
                <Text style={styles.title}>WEND-KUUNI-EAU</Text>
                <Text style={styles.subtitle}>Trouvez l'eau près de vous</Text>
              </View>
            </View>
            
            {/* Statistiques rapides */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: 'rgba(45, 212, 191, 0.2)' }]}>
                  <MaterialCommunityIcons name="water" size={14} color={PRIMARY_COLOR} />
                </View>
                <Text style={styles.statNumber}>{waterPoints.length}</Text>
                <Text style={styles.statLabel}>Points</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: 'rgba(59, 130, 246, 0.2)' }]}>
                  <MaterialCommunityIcons name="map-marker" size={14} color={SECONDARY_COLOR} />
                </View>
                <Text style={styles.statNumber}>
                  {userLocation ? filteredPoints.length : "—"}
                </Text>
                <Text style={styles.statLabel}>Proches</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={[styles.statIconContainer, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
                  <MaterialCommunityIcons name="check-circle" size={14} color={SUCCESS_COLOR} />
                </View>
                <Text style={styles.statNumber}>
                  {waterPoints.filter(p => p.status === "functional").length}
                </Text>
                <Text style={styles.statLabel}>Ouverts</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Filtres avec design amélioré */}
        <View style={styles.filtersWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersContainer}
            contentContainerStyle={styles.filtersContentContainer}
          >
            {filters.map((filter) => {
              const isActive = activeFilter === filter.key;
              return (
                <TouchableOpacity
                  key={filter.key}
                  style={[
                    styles.filterButton,
                    isActive && { 
                      ...styles.filterButtonActive, 
                      backgroundColor: filter.color,
                      borderColor: filter.color,
                    }
                  ]}
                  onPress={() => applyFilter(waterPoints, filter.key as typeof activeFilter)}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name={filter.icon}
                    size={20}
                    color={isActive ? CARD_BACKGROUND : filter.color}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[
                    styles.filterButtonText,
                    isActive && styles.filterButtonTextActive
                  ]}>
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Liste des points */}
        {filteredPoints.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <MaterialCommunityIcons 
                name="water-off" 
                size={64} 
                color={PRIMARY_COLOR} 
              />
            </View>
            <Text style={styles.emptyTitle}>Aucun point trouvé</Text>
            <Text style={styles.emptyText}>
              Essayez un autre filtre ou ajoutez un nouveau point d'eau
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredPoints}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <WaterPointItem
                waterPoint={item}
                userLocation={userLocation}
                style={{ marginBottom: 12, ...SHADOW_STYLE }}
                onPress={() => router.push(`/water-point-detail?id=${item.id}`)}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        )}

        {/* FABs modernisés */}
        <View style={styles.floatingFooter}>
          <TouchableOpacity 
            style={[styles.fab, styles.fabSecondary, SHADOW_STYLE]} 
            onPress={openMaps}
            activeOpacity={0.8}
          >
            <FontAwesome name="map-marker" size={22} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.fab, styles.fabPrimary, SHADOW_STYLE]}
            onPress={() => router.push("/add-water-point")}
            activeOpacity={0.8}
          >
            <FontAwesome name="plus" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: BACKGROUND_COLOR 
  },
  centerContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center",
    backgroundColor: BACKGROUND_COLOR
  },
  loaderContainer: {
    alignItems: "center",
    padding: 30,
    backgroundColor: CARD_BACKGROUND,
    borderRadius: 20,
    ...SHADOW_STYLE
  },
  loadingText: { 
    marginTop: 16, 
    fontSize: 16, 
    color: TEXT_COLOR,
    fontWeight: "600"
  },
  headerContainer: {
    zIndex: 1,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 8,
    paddingHorizontal: 16,
    backgroundColor: CARD_BACKGROUND,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  logoContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: PRIMARY_COLOR,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 7,
    resizeMode: "contain",
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    color: TEXT_COLOR,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 11,
    color: MUTED_TEXT_COLOR,
    fontWeight: "500",
    marginTop: 0,
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: BACKGROUND_COLOR,
    borderRadius: 12,
    padding: 8,
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statIconContainer: {
    width: 26,
    height: 26,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 3,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: "#E2E8F0",
  },
  statNumber: {
    fontSize: 14,
    fontWeight: "800",
    color: TEXT_COLOR,
    marginTop: 1,
  },
  statLabel: {
    fontSize: 8,
    color: MUTED_TEXT_COLOR,
    fontWeight: "600",
    marginTop: 0,
    textTransform: "uppercase",
    letterSpacing: 0.2,
  },
  filtersWrapper: {
    backgroundColor: CARD_BACKGROUND,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 20,
    paddingVertical: 8,
    ...SHADOW_STYLE,
  },
  filtersContainer: {
    flexDirection: "row",
  },
  filtersContentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
  },
  filterButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    marginRight: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: BACKGROUND_COLOR,
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  filterButtonActive: {
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  filterButtonText: {
    color: MUTED_TEXT_COLOR,
    fontWeight: "700",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  filterButtonTextActive: {
    color: CARD_BACKGROUND,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 120,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(45, 212, 191, 0.1)',
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 3,
    borderColor: 'rgba(45, 212, 191, 0.2)',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: TEXT_COLOR,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: MUTED_TEXT_COLOR,
    textAlign: "center",
    lineHeight: 22,
  },
  floatingFooter: {
    position: "absolute",
    bottom: 30,
    right: 20,
    flexDirection: "column",
    alignItems: "flex-end",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  fabPrimary: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: PRIMARY_COLOR,
  },
  fabSecondary: {
    backgroundColor: SUCCESS_COLOR,
  },
});