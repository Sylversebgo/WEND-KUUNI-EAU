import { View, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function EditWaterPoint() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View>
      <Text>Modifier le point d'eau {id}</Text>
    </View>
  );
}
