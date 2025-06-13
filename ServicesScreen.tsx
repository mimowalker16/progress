// ServicesScreen.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function ServicesScreen() {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={styles.container}>
      {/* Barre de navigation verte */}
      <View style={styles.navbar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons
            name="keyboard-backspace"
            size={26}
            color="#000"
          />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Other services</Text>
      </View>

      {/* Séparateur */}
      <View style={styles.divider} />

      {/* Bannière bleue cliquable */}
      <TouchableOpacity
        style={styles.banner}
        onPress={() => navigation.navigate("Card")}
      >
        <Image
          source={require("./assets/logosetram.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Le reste de l’écran */}
      <View style={styles.content}>
        {/* ici ton contenu */}
      </View>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#059669",
    marginTop: 30,
    marginBottom: 7,
    height: 80,
    paddingHorizontal: 16,
  },
  backButton: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },
  navTitle: {
    flex: 1,
    textAlign: "center",
    color: "white",
    fontFamily: "CairoExtraBold",
    fontSize: 22,
  },
  divider: {
    height: 4,
    backgroundColor: "white",
  },
  banner: {
    width,
    height: 95,
    backgroundColor: "#172A8C",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: width * 0.5,
    height: 65,
  },
  content: {
    flex: 1,
    // ton contenu ici
  },
});
