// App.tsx
import React, { useRef, useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  Animated,
  Easing, // ← ajouté
  PanResponder,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  FlatList,
  ListRenderItemInfo,
  Modal, // Ajouté pour le pop-up de modification de marge
  TextInput,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { ActivityIndicator } from "react-native";

// ICONS
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import Ionicons from "@expo/vector-icons/Ionicons";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Octicons from "@expo/vector-icons/Octicons";

// LOCAL IMAGE
import bannerImage from "./assets/progresimage.jpg";

// Separate screen
import ServicesScreen from "./ServicesScreen";

import CardScreen from "./CardScreen";

/* -------------------------------------------------------------------------- */
/*                            NAVIGATION TYPES                                */
/* -------------------------------------------------------------------------- */
type RootStackParamList = {
  Home: undefined;
  Services: undefined;
  Card: undefined;
};
const Stack = createNativeStackNavigator<RootStackParamList>();

/* -------------------------------------------------------------------------- */
/*                           DONNÉES / CONSTANTES                             */
/* -------------------------------------------------------------------------- */
const buttons = [
  {
    icon: (
      <MaterialCommunityIcons name="file-document" size={24} color="white" />
    ),
    label: "البطاقة الإلكترونية",
  },
  {
    icon: <Ionicons name="calendar" size={24} color="white" />,
    label: "الجدول الزمني",
  },
  {
    icon: <FontAwesome5 name="user-friends" size={24} color="white" />,
    label: "المجموعة و الفوج",
  },
  {
    icon: <Ionicons name="calendar" size={24} color="white" />,
    label: "الجدول الزمني للامتحانات",
  },
  {
    icon: <FontAwesome5 name="graduation-cap" size={24} color="white" />,
    label: "علامات الامتحانات",
  },
  {
    icon: <Ionicons name="pencil" size={24} color="white" />,
    label: "التقييم المستمر",
  },
  {
    icon: <Ionicons name="pie-chart" size={24} color="white" />,
    label: "النسبة المئوية للمقاييس",
  },
  {
    icon: <Ionicons name="folder" size={24} color="white" />,
    label: "كشف النقاط",
  },
  {
    icon: <Ionicons name="calculator" size={24} color="white" />,
    label: "الديون",
  },
  {
    icon: <FontAwesome name="file" size={20} color="white" />,
    label: "عطلة أكاديمية",
  },
  {
    icon: <Ionicons name="file-tray-full" size={24} color="white" />,
    label: "تسجيلي",
  },
  {
    icon: (
      <MaterialCommunityIcons
        name="silverware-variant"
        size={24}
        color="white"
      />
    ),
    label: "الإطعام",
  },
  {
    icon: <Ionicons name="apps" size={24} color="white" />,
    label: "خدمات أخرى",
  },
] as const;

const cardImages = [
  require("./assets/image0.jpg"),
  require("./assets/Screenshot_20250510_023731.jpg"),
] as const;

/* ---------------------- Constantes bottom nav / curseur ------------------- */
const SCREEN_WIDTH = Dimensions.get("window").width;
const BOTTOM_MARGIN = 16; // même valeur que marginHorizontal
const BOTTOM_NAV_WIDTH = SCREEN_WIDTH - BOTTOM_MARGIN * 2;
const TAB_COUNT = 3;
const TAB_WIDTH = BOTTOM_NAV_WIDTH / TAB_COUNT;

/* -------------------------------------------------------------------------- */
/*                              ROTATING CARDS                                */
/* -------------------------------------------------------------------------- */
const RotatingCards: React.FC = () => {
  const rotate = useRef(new Animated.Value(0)).current;
  const rotationRef = useRef<number>(0);
  const startRotation = useRef<number>(0);

  useEffect(() => {
    const id = rotate.addListener(({ value }) => (rotationRef.current = value));
    return () => rotate.removeListener(id);
  }, [rotate]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => (startRotation.current = rotationRef.current),
      onPanResponderMove: (_evt, g) =>
        rotate.setValue(startRotation.current + g.dx),
      onPanResponderRelease: () => {
        const snapped = Math.round(rotationRef.current / 180) * 180;
        Animated.spring(rotate, {
          toValue: snapped,
          friction: 7,
          tension: 80,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  // @ts-ignore
  const rotateMod = Animated.modulo(Animated.add(rotate, 360), 360);

  const frontStyle = {
    transform: [
      { perspective: 1000 },
      {
        rotateY: rotateMod.interpolate({
          inputRange: [0, 180, 360],
          outputRange: ["0deg", "180deg", "360deg"],
        }),
      },
    ],
    backfaceVisibility: "hidden" as const,
  };
  const backStyle = {
    position: "absolute" as const,
    top: 0,
    left: 0,
    transform: [
      { perspective: 1000 },
      {
        rotateY: Animated.add(rotateMod, 180).interpolate({
          inputRange: [0, 180, 360, 540],
          outputRange: ["0deg", "180deg", "360deg", "540deg"],
        }),
      },
    ],
    backfaceVisibility: "hidden" as const,
  };

  return (
    <View style={styles.rotatingCardWrapper} {...panResponder.panHandlers}>
      <Animated.View style={[styles.card, frontStyle]}>
        <Image
          source={cardImages[0]}
          style={styles.cardImage}
          resizeMode="cover"
        />
      </Animated.View>
      <Animated.View style={[styles.card, backStyle]} pointerEvents="none">
        <Image
          source={cardImages[1]}
          style={styles.cardImage}
          resizeMode="cover"
        />
      </Animated.View>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                             PAGES / SECTIONS                               */
/* -------------------------------------------------------------------------- */
const PageHome: React.FC<{
  onServicesPress: () => void;
  headerMarginTop: number;
  setHeaderMarginTop: (value: number) => void;
}> = ({ onServicesPress, headerMarginTop, setHeaderMarginTop }) => {
  const [isMarginModalVisible, setIsMarginModalVisible] = useState(false);
  const [newMarginValue, setNewMarginValue] = useState(
    headerMarginTop.toString()
  );
  const [avatarClickCount, setAvatarClickCount] = useState(0);
  const [avatarFirstClickTimestamp, setAvatarFirstClickTimestamp] = useState<
    number | null
  >(null);

  const handleAvatarMultiClick = () => {
    const currentTime = Date.now();
    if (
      avatarFirstClickTimestamp === null ||
      currentTime - avatarFirstClickTimestamp > 1000
    ) {
      // Premier clic d'une nouvelle séquence ou hors de la fenêtre de 1 seconde
      setAvatarClickCount(1);
      setAvatarFirstClickTimestamp(currentTime);
    } else {
      // Clic suivant dans la fenêtre de 1 seconde
      const newClickCount = avatarClickCount + 1;
      setAvatarClickCount(newClickCount);
      if (newClickCount === 5) {
        setNewMarginValue(headerMarginTop.toString()); // Initialiser la valeur du modal
        setIsMarginModalVisible(true);
        setAvatarClickCount(0); // Réinitialiser pour la prochaine séquence
        setAvatarFirstClickTimestamp(null); // Réinitialiser l'horodatage
      }
    }
  };

  const handleSaveMargin = () => {
    const margin = parseInt(newMarginValue, 10);
    if (!isNaN(margin)) {
      setHeaderMarginTop(margin);
    }
    setIsMarginModalVisible(false);
  };

  return (
    <View style={styles.page}>
      <View style={[styles.header, { marginTop: headerMarginTop }]}>
        <View style={styles.rightGroup}>
          <TouchableOpacity
            onPress={handleAvatarMultiClick} // Changé pour la nouvelle logique de clic
          >
            <Image
              source={{ uri: "https://via.placeholder.com/40" }}
              style={styles.avatar}
            />
          </TouchableOpacity>
          <Text style={styles.title}>بوابة الطالب</Text>
        </View>
      </View>
      <Image source={bannerImage} style={styles.banner} resizeMode="cover" />
      <View style={styles.grid}>
        {buttons.map((btn, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.button}
            onPress={() => btn.label === "خدمات أخرى" && onServicesPress()}
          >
            <View style={styles.btnContent}>
              {btn.icon}
              <Text style={styles.btnLabel}>{btn.label}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={isMarginModalVisible}
        onRequestClose={() => setIsMarginModalVisible(false)}
      >
        <View style={styles.modalCenteredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>
              Modifier Marge Supérieure Header
            </Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={newMarginValue}
              onChangeText={setNewMarginValue}
              placeholder="Valeur de marginTop"
            />
            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleSaveMargin}
            >
              <Text style={styles.modalButtonText}>Sauvegarder</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsMarginModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const PageCards: React.FC = () => (
  <View style={styles.page}>
    <Text style={styles.pageText}>بطاقاتي</Text>
    <RotatingCards />
  </View>
);

const PageAccount: React.FC = () => (
  <View style={styles.page}>
    <Text
      style={[
        styles.title,
        {
          alignSelf: "flex-start",
          marginBottom: 22,
          marginTop: 25,
          marginLeft: 25,
        },
      ]}
    >
      حسابي
    </Text>
    <View style={styles.profileCard}>
      <View style={styles.profileTextContainer}>
        <Text style={styles.profileName}>ADJOUT MOURAD</Text>
        <Text style={styles.profileSubtext}>
          Université des Sciences et de la Technologie Houari Boumediène
        </Text>
        <Text style={styles.profileSubtext}>Alger</Text>
      </View>
      <View style={styles.profileImageWrapper}>
        <Image
          source={{ uri: "https://via.placeholder.com/60" }}
          style={styles.profileImage}
        />
      </View>
    </View>

    <View style={styles.infoCard}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 4,
          marginTop: -10,
        }}
      >
        <Ionicons
          name="location-sharp"
          size={20}
          color="#019577"
          style={{ marginLeft: 20 }}
        />
        <View style={{ marginLeft: 20 }}>
          <Text style={styles.infoLabel}>مكان الميلاد</Text>
          <Text style={styles.infoValue}>الحمامات</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Ionicons
          name="calendar"
          size={20}
          color="#019577"
          style={{ marginLeft: 20 }}
        />
        <View style={{ marginLeft: 20 }}>
          <Text style={styles.infoLabel}>تاريخ الميلاد</Text>
          <Text style={styles.infoValue}>2005-07-15</Text>
        </View>
      </View>
    </View>

    <View style={styles.infoCard}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginLeft: 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Ionicons name="language" size={20} color="#019577" />
          <Text style={[styles.infoLabel, { marginLeft: 20 }]}>
            تغيير اللغة
          </Text>
        </View>
        <Text style={styles.langButton}>fr</Text>
      </View>
    </View>

    <TouchableOpacity style={styles.logoutButton}>
      <Text style={styles.logoutText}>تسجيل الخروج</Text>
    </TouchableOpacity>
  </View>
);

/* -------------------------------------------------------------------------- */
/*                                MAIN SCREEN                                 */
/* -------------------------------------------------------------------------- */
function MainScreen({ navigation }: { navigation: any }) {
  const [headerMarginTop, setHeaderMarginTop] = useState(26); // État pour le marginTop du header
  const [currentPage, setCurrentPage] = useState(0);
  const flatListRef = useRef<FlatList<any> | null>(null);

  /* ----------------------- Curseur animé (bottom nav) ---------------------- */
  const translateX = useRef(new Animated.Value(0)).current;

  const handleNavPress = (index: number) => {
    setCurrentPage(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });

    Animated.timing(translateX, {
      toValue: index * TAB_WIDTH,
      duration: 250,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };
  /* ------------------------------------------------------------------------ */

  const renderPage = ({ item: Page }: ListRenderItemInfo<React.FC<any>>) => (
    <Page
      onServicesPress={() => navigation.navigate("Services")}
      headerMarginTop={headerMarginTop} // Passer la valeur
      setHeaderMarginTop={setHeaderMarginTop} // Passer la fonction de mise à jour
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <FlatList
        ref={flatListRef}
        data={[PageHome, PageCards, PageAccount]}
        renderItem={renderPage}
        keyExtractor={(_, idx) => idx.toString()}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
      />

      {/* ----------------------------- Bottom Nav ----------------------------- */}
      <View style={styles.bottomNav}>
        {/* Curseur */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.navIndicator,
            { width: TAB_WIDTH, transform: [{ translateX }] },
          ]}
        />

        <TouchableOpacity
          onPress={() => handleNavPress(0)}
          style={styles.navItem}
        >
          <Octicons name="home" size={20} color="white" />
          <Text style={styles.navText}>الرئيسية</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleNavPress(1)}
          style={styles.navItem}
        >
          <Entypo name="credit-card" size={20} color="white" />
          <Text style={styles.navText}>بطاقاتي</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleNavPress(2)}
          style={styles.navItem}
        >
          <FontAwesome5 name="user" size={20} color="white" />
          <Text style={styles.navText}>حسابي</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   APP                                      */
/* -------------------------------------------------------------------------- */
export default function App() {
  const [fontsLoaded] = useFonts({
    CairoExtraBold: require("./assets/fonts/Cairo-ExtraBold.ttf"),
  });
  if (!fontsLoaded) {
    // AppLoading est obsolète, utilisez un simple ActivityIndicator ou null
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={MainScreen} />
        <Stack.Screen name="Services" component={ServicesScreen} />
        <Stack.Screen name="Card" component={CardScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  STYLES                                    */
/* -------------------------------------------------------------------------- */
const styles = StyleSheet.create({
  /* ------------ généraux ------------ */
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  /* ------------ cartes ● bannière ------------ */
  card: {
    width: 320,
    height: 520,
    borderRadius: 20,
    backgroundColor: "#fff",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
  },
  cardImage: { width: "100%", height: "100%" },
  rotatingCardWrapper: { width: 320, alignItems: "center", marginVertical: 10 },

  /* ------------ pages ------------ */
  page: { width: Dimensions.get("window").width, alignItems: "center" },

  /* header */
  header: {
    width: "90%",
    marginBottom: 8,
    marginRight: 1,
    alignItems: "flex-end",
  },
  rightGroup: { flexDirection: "row-reverse", alignItems: "center" },
  title: { fontSize: 21, fontFamily: "CairoExtraBold", marginRight: 8 },
  avatar: { width: 30, height: 30, borderRadius: 20, backgroundColor: "#ccc" },

  banner: {
    width: "90%",
    height: 97,
    borderRadius: 16,
    marginBottom: 9,
    overflow: "hidden",
  },

  /* grille de boutons */
  grid: {
    width: "90%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    flexGrow: 1,
    paddingBottom: 62,
  },
  button: {
    width: "48%",
    height: 65,
    backgroundColor: "#019577",
    borderRadius: 10,
    marginBottom: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  btnContent: { alignItems: "center", justifyContent: "center" },
  btnLabel: {
    color: "white",
    fontSize: 10,
    fontWeight: "500",
    marginTop: 1,
    textAlign: "center",
    fontFamily: "CairoExtraBold",
  },

  pageText: {
    marginTop: 40,
    fontSize: 21,
    fontFamily: "CairoExtraBold",
    marginStart: 160,
  },

  /* ------------ bottom nav ------------ */
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "#2E2D53",
    height: 85,
    marginBottom: 13,
    marginHorizontal: BOTTOM_MARGIN,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  navIndicator: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#019577",
    borderRadius: 12,
  },
  navItem: { flex: 1, justifyContent: "center", alignItems: "center" },
  navText: {
    color: "white",
    fontSize: 10,
    marginTop: 2,
    fontFamily: "CairoExtraBold",
  },

  /* ------------ profil & infos ------------ */
  profileCard: {
    backgroundColor: "#019577",
    borderRadius: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    padding: 9,
    width: "90%",
    marginBottom: 5,
  },
  profileTextContainer: { flex: 1, justifyContent: "center" },
  profileName: { color: "white", fontSize: 14, marginBottom: 6 },
  profileSubtext: {
    color: "white",
    fontSize: 12,
    marginBottom: 2,
    lineHeight: 20,
  },
  profileImageWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "white",
    overflow: "hidden",
    marginRight: 10,
  },
  profileImage: { width: 60, height: 60, borderRadius: 30 },

  infoCard: {
    backgroundColor: "white",
    width: "90%",
    borderRadius: 12,
    padding: 12,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  infoLabel: { fontSize: 14, color: "#858585", fontFamily: "CairoExtraBold" },
  infoValue: { fontSize: 14, color: "#000", fontFamily: "CairoExtraBold" },

  langButton: {
    fontSize: 13,
    fontFamily: "CairoExtraBold",
    borderWidth: 2,
    borderColor: "#019577",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },

  logoutButton: {
    backgroundColor: "#ed4a4a",
    borderWidth: 3,
    borderColor: "#ff0000",
    borderRadius: 12,
    width: "90%",
    padding: 12,
    marginTop: 5,
    alignItems: "center",
  },
  logoutText: { color: "white", fontSize: 14, fontFamily: "CairoExtraBold" },

  /* ------------ style .active (plus utilisé) ------------ */
  active: { backgroundColor: "#019577", borderRadius: 12 },
  // Styles pour le Modal de modification (similaires à CardScreen)
  modalCenteredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: "90%",
  },
  modalTitle: {
    fontSize: 18, // Ajusté pour un titre un peu plus petit
    fontFamily: "CairoExtraBold", // Utilisation de la police chargée
    marginBottom: 15,
  },
  input: {
    width: "100%",
    height: 40,
    borderColor: "gray",
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    paddingHorizontal: 10,
    textAlign: "center", // Pour les nombres, c'est souvent mieux
  },
  modalButton: {
    backgroundColor: "#007AFF",
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    width: "100%",
    alignItems: "center",
  },
  modalButtonText: {
    color: "white",
    fontFamily: "CairoExtraBold", // Utilisation de la police chargée
  },
  saveButton: { backgroundColor: "#4CD964" /* Vert */ },
  cancelButton: { backgroundColor: "#FF3B30" /* Rouge */ },
});
