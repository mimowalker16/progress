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
  ScrollView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { ActivityIndicator } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from "expo-image-picker";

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
/*                          CUSTOMIZABLE DATA STORAGE                         */
/* -------------------------------------------------------------------------- */

// AsyncStorage keys for customizable data
const STORAGE_KEYS = {
  PROFILE_NAME: '@App:profileName',
  UNIVERSITY_NAME: '@App:universityName', 
  UNIVERSITY_CITY: '@App:universityCity',
  BIRTH_PLACE: '@App:birthPlace',
  BIRTH_DATE: '@App:birthDate',
  APP_TITLE: '@App:appTitle',
  ACCOUNT_TITLE: '@App:accountTitle',
  NAV_HOME: '@App:navHome',
  NAV_CARDS: '@App:navCards', 
  NAV_ACCOUNT: '@App:navAccount',
  CARD_TEXT1: '@App:cardText1',
  CARD_TEXT2: '@App:cardText2',
  PROFILE_IMAGE: '@App:profileImage',
  QR_CODE: '@App:qrCode',
  AR_LAST_NAME: '@App:arLastName',
  AR_FIRST_NAME: '@App:arFirstName',
  FIELD_NAME: '@App:fieldName',
  BRANCH_NAME: '@App:branchName'
};

// Default data that users can customize
const DEFAULT_DATA = {
  profileName: "ADJOUT MOURAD",
  universityName: "Université des Sciences et de la Technologie Houari Boumediène",
  universityCity: "Alger", 
  birthPlace: "الحمامات",
  birthDate: "2005-07-15",
  appTitle: "بوابة الطالب",
  accountTitle: "حسابي",
  navHome: "الرئيسية",
  navCards: "بطاقاتي",
  navAccount: "حسابي",
  cardText1: "LA9AB", 
  cardText2: "ASM",
  profileImage: "DEFAULT_IMAGE_MARKER", // Marker for default profile image
  qrCode: "DEFAULT_QR_MARKER", // Marker for default QR code
  arLastName: "عجوط",
  arFirstName: "مراد",
  fieldName: "علوم الأرض والكون",
  branchName: "جيولوجيا"
};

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
  require("./assets/bitakat atalib.jpg"),
  require("./assets/Bitakat anakl.jpg"),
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
const RotatingCards: React.FC<{ customData: typeof DEFAULT_DATA }> = ({ customData }) => {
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

  // Position to match the dotted black rectangle in the center of the card
  const atalibBoxStyle = {
    position: 'absolute' as const,
    left: 90,
    top: 130,
    right: 49,
    bottom: 130,
    overflow: 'hidden' as const,
  };
  
  // Position for the same container on the back card (Bitakat alnakl)
  const alnaklBoxStyle = {
    position: 'absolute' as const,
    left: 90,
    top: 130,
    right: 49,
    bottom: 130,
    overflow: 'hidden' as const,
  };
  return (
    <View style={styles.rotatingCardWrapper} {...panResponder.panHandlers}>
      <Animated.View style={[styles.card, frontStyle]}>
        <Image
          source={cardImages[0]}
          style={styles.cardImage}
          resizeMode="cover"
        />
        {/* Text overlay for Bitakat atalib (front) */}
        {/* Fixed container with exact mapped size/position */}
        <View style={[styles.cardOverlay, atalibBoxStyle]} pointerEvents="none">
          <View style={styles.arBoxContent}>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.branchName || DEFAULT_DATA.branchName}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.fieldName || DEFAULT_DATA.fieldName}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.birthPlace || DEFAULT_DATA.birthPlace}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.birthDate || DEFAULT_DATA.birthDate}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.arFirstName || DEFAULT_DATA.arFirstName}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.arLastName || DEFAULT_DATA.arLastName}</Text>
            </View>
          </View>
        </View>
        {/* Profile Picture Overlay for Bitakat atalib (front) */}
        <View style={styles.cardOverlay} pointerEvents="none">
          <Image
            source={customData?.profileImage && customData.profileImage !== "DEFAULT_IMAGE_MARKER" 
              ? { uri: customData.profileImage } 
              : require("./assets/icon.png")
            }
            style={styles.atalibProfileOverlay}
            resizeMode="stretch"
          />
        </View>
        {/* English transliteration outside the fixed Arabic box (same as before) */}
      </Animated.View>
      <Animated.View style={[styles.card, backStyle]} pointerEvents="none">
        <Image
          source={cardImages[1]}
          style={styles.cardImage}
          resizeMode="cover"
        />
        {/* Text overlay for Bitakat alnakl (back) */}
        <View style={styles.cardOverlay} pointerEvents="none">
          <Text style={[styles.arOverlayText, styles.arRow1]}>
            {customData?.arLastName || DEFAULT_DATA.arLastName}
          </Text>
          <Text style={[styles.arOverlayText, styles.arRow2]}>
            {customData?.arFirstName || DEFAULT_DATA.arFirstName}
          </Text>
          <Text style={[styles.arOverlayText, styles.arRow3]}>
            {customData?.birthDate || DEFAULT_DATA.birthDate}
          </Text>
          <Text style={[styles.arOverlayText, styles.arRow4]}>
            {customData?.birthPlace || DEFAULT_DATA.birthPlace}
          </Text>
          <Text style={[styles.arOverlayText, styles.arRow5]}>
            {customData?.fieldName || DEFAULT_DATA.fieldName}
          </Text>
          <Text style={[styles.arOverlayText, styles.arRow6]}>
            {customData?.branchName || DEFAULT_DATA.branchName}
          </Text>
        </View>
        
        {/* Arabic text container for Bitakat alnakl (back) - Same as front card */}
        <View style={[styles.cardOverlay, alnaklBoxStyle]} pointerEvents="none">
          <View style={styles.arBoxContent}>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.branchName || DEFAULT_DATA.branchName}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.fieldName || DEFAULT_DATA.fieldName}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.birthPlace || DEFAULT_DATA.birthPlace}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.birthDate || DEFAULT_DATA.birthDate}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.arFirstName || DEFAULT_DATA.arFirstName}</Text>
            </View>
            <View style={styles.textColumn}>
              <Text style={styles.arBoxText}>{customData?.arLastName || DEFAULT_DATA.arLastName}</Text>
            </View>
          </View>
        </View>
        
        {/* Profile Picture Overlay for Bitakat alnakl (back) */}
        <View style={styles.cardOverlay} pointerEvents="none">
          <Image
            source={customData?.profileImage && customData.profileImage !== "DEFAULT_IMAGE_MARKER" 
              ? { uri: customData.profileImage } 
              : require("./assets/icon.png")
            }
            style={styles.alnaklProfileOverlay}
            resizeMode="stretch"
          />
        </View>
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
  customData: any;
  onAdminAccess: () => void;
}> = ({ onServicesPress, headerMarginTop, setHeaderMarginTop, customData, onAdminAccess }) => {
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
            onPress={onAdminAccess} // 7 clicks for full admin access
          >
            <Image
              source={{ uri: "https://via.placeholder.com/40" }}
              style={styles.avatar}
            />
          </TouchableOpacity>
          <Text style={styles.title}>{customData?.appTitle || DEFAULT_DATA.appTitle}</Text>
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

const PageCards: React.FC<{
  customData?: any;
}> = ({ customData }) => (
  <View style={styles.page}>
    <Text style={styles.pageText}>بطاقاتي</Text>
    <RotatingCards customData={customData || DEFAULT_DATA} />
  </View>
);

const PageAccount: React.FC<{
  customData: any;
}> = ({ customData }) => (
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
      {customData?.accountTitle || DEFAULT_DATA.accountTitle}
    </Text>
    <View style={styles.profileCard}>
      <View style={styles.profileTextContainer}>
        <Text style={styles.profileName}>{customData?.profileName || DEFAULT_DATA.profileName}</Text>
        <Text style={styles.profileSubtext}>
          {customData?.universityName || DEFAULT_DATA.universityName}
        </Text>
        <Text style={styles.profileSubtext}>{customData?.universityCity || DEFAULT_DATA.universityCity}</Text>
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
          <Text style={styles.infoValue}>{customData?.birthPlace || DEFAULT_DATA.birthPlace}</Text>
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
          <Text style={styles.infoValue}>{customData?.birthDate || DEFAULT_DATA.birthDate}</Text>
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
interface MainScreenProps {
  navigation: any;
  customData: typeof DEFAULT_DATA;
  onSaveData: (newData: typeof DEFAULT_DATA) => Promise<void>;
}

function MainScreen({ navigation, customData, onSaveData }: MainScreenProps) {
  const [headerMarginTop, setHeaderMarginTop] = useState(26);
  const [currentPage, setCurrentPage] = useState(0);
  const flatListRef = useRef<FlatList<any> | null>(null);

  // Admin panel state
  const [isAdminModalVisible, setIsAdminModalVisible] = useState(false);
  const [tempCustomData, setTempCustomData] = useState(customData);
  
  // Admin access state
  const [adminClickCount, setAdminClickCount] = useState(0);
  const [adminFirstClickTime, setAdminFirstClickTime] = useState<number | null>(null);

  // Profile image state
  const [tempProfileImage, setTempProfileImage] = useState<string | null>(null);
  
  // QR code state
  const [tempQrCode, setTempQrCode] = useState<string | null>(null);

  // Update temp data when customData changes
  useEffect(() => {
    setTempCustomData(customData);
    // Reset temp profile image when customData changes
    setTempProfileImage(null);
    setTempQrCode(null);
  }, [customData]);

  // Image picker function
  const pickProfileImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [127, 173], // Same aspect ratio as CardScreen
        quality: 1,
      });

      if (!result.canceled) {
        setTempProfileImage(result.assets[0].uri);
        // Update temp custom data with new image URI
        setTempCustomData({
          ...tempCustomData,
          profileImage: result.assets[0].uri
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      alert('Failed to pick image. Please try again.');
    }
  };

  // QR code picker function
  const pickQrCode = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1], // Square aspect ratio for QR codes
        quality: 1,
      });

      if (!result.canceled) {
        setTempQrCode(result.assets[0].uri);
        // Update temp custom data with new QR code URI
        setTempCustomData({
          ...tempCustomData,
          qrCode: result.assets[0].uri
        });
      }
    } catch (error) {
      console.error('Error picking QR code:', error);
      alert('Failed to pick QR code. Please try again.');
    }
  };

  const handleSaveChanges = async () => {
    try {
      await onSaveData(tempCustomData);
      setIsAdminModalVisible(false);
    } catch (error) {
      console.error('Error saving custom data:', error);
    }
  };

  const handleAdminAccess = () => {
    const currentTime = Date.now();
    if (adminFirstClickTime === null || currentTime - adminFirstClickTime > 2000) {
      setAdminClickCount(1);
      setAdminFirstClickTime(currentTime);
    } else {
      const newClickCount = adminClickCount + 1;
      setAdminClickCount(newClickCount);
      if (newClickCount === 7) { // 7 clicks to activate admin
        setTempCustomData(customData);
        setIsAdminModalVisible(true);
        setAdminClickCount(0);
        setAdminFirstClickTime(null);
      }
    }
  };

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
      headerMarginTop={headerMarginTop}
      setHeaderMarginTop={setHeaderMarginTop}
      customData={customData}
      onAdminAccess={handleAdminAccess}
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
          <Text style={styles.navText}>{customData?.navHome || DEFAULT_DATA.navHome}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleNavPress(1)}
          style={styles.navItem}
        >
          <Entypo name="credit-card" size={20} color="white" />
          <Text style={styles.navText}>{customData?.navCards || DEFAULT_DATA.navCards}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleNavPress(2)}
          style={styles.navItem}
        >
          <FontAwesome5 name="user" size={20} color="white" />
          <Text style={styles.navText}>{customData?.navAccount || DEFAULT_DATA.navAccount}</Text>
        </TouchableOpacity>
      </View>

      {/* Enhanced Scrollable Admin Settings Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isAdminModalVisible}
        onRequestClose={() => setIsAdminModalVisible(false)}
      >
        <View style={styles.enhancedModalBackdrop}>
          <View style={styles.enhancedModalView}>
            {/* Fixed Header Section */}
            <View style={styles.adminHeader}>
              <View style={styles.adminHeaderLeft}>
                <View>
                  <Text style={styles.adminTitle}>Admin Panel</Text>
                  <Text style={styles.adminSubtitle}>Customize app data globally</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsAdminModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            {/* Scrollable Content Container */}
            <ScrollView 
              style={styles.adminScrollContainer}
              contentContainerStyle={styles.adminScrollContent}
              showsVerticalScrollIndicator={false}
              bounces={true}
            >
              {/* Arabic Card Fields Section */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Arabic Card Fields</Text>
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Arabic Last Name (اللقب)</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.arLastName}
                    onChangeText={(text) => setTempCustomData({ ...tempCustomData, arLastName: text })}
                    placeholder="مثال: عجوط"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Arabic First Name (الإسم)</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.arFirstName}
                    onChangeText={(text) => setTempCustomData({ ...tempCustomData, arFirstName: text })}
                    placeholder="مثال: مراد"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Field/Domain (الميـدان)</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.fieldName}
                    onChangeText={(text) => setTempCustomData({ ...tempCustomData, fieldName: text })}
                    placeholder="مثال: علوم الأرض والكون"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Branch/Specialty (الشعبة)</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.branchName}
                    onChangeText={(text) => setTempCustomData({ ...tempCustomData, branchName: text })}
                    placeholder="مثال: جيولوجيا"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              {/* User Profile Section */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>User Profile</Text>
                </View>
                
                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Full Name</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.profileName}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, profileName: text})}
                    placeholder="Enter full name..."
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Birth Place</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.birthPlace}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, birthPlace: text})}
                    placeholder="Enter birth place..."
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Birth Date</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.birthDate}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, birthDate: text})}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              {/* University Information Section */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>University Information</Text>
                </View>
                
                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>University Name</Text>
                  <TextInput
                    style={[styles.enhancedInput, styles.multilineInput]}
                    value={tempCustomData.universityName}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, universityName: text})}
                    placeholder="Enter university name..."
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>City</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.universityCity}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, universityCity: text})}
                    placeholder="Enter city..."
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              {/* Card Content Section */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Card Content</Text>
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Card Text 1 (First Name/Line)</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.cardText1}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, cardText1: text})}
                    placeholder="Enter first text on card..."
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Card Text 2 (Last Name/Line)</Text>
                  <TextInput
                    style={styles.enhancedInput}
                    value={tempCustomData.cardText2}
                    onChangeText={(text) => setTempCustomData({...tempCustomData, cardText2: text})}
                    placeholder="Enter second text on card..."
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>Profile Image</Text>
                  <TouchableOpacity 
                    style={styles.imagePickerButton} 
                    onPress={pickProfileImage}
                  >
                    <Text style={styles.imagePickerButtonText}>
                      {tempProfileImage ? 'Change Profile Image' : 'Select Profile Image'}
                    </Text>
                  </TouchableOpacity>
                  {tempProfileImage && (
                    <Image 
                      source={{ uri: tempProfileImage }} 
                      style={styles.imagePreview} 
                      resizeMode="cover"
                    />
                  )}
                </View>

                <View style={styles.enhancedInputContainer}>
                  <Text style={styles.enhancedInputLabel}>QR Code</Text>
                  <TouchableOpacity 
                    style={styles.imagePickerButton} 
                    onPress={pickQrCode}
                  >
                    <Text style={styles.imagePickerButtonText}>
                      {tempQrCode ? 'Change QR Code' : 'Select QR Code'}
                    </Text>
                  </TouchableOpacity>
                  {tempQrCode && (
                    <Image 
                      source={{ uri: tempQrCode }} 
                      style={styles.qrCodePreview} 
                      resizeMode="contain"
                    />
                  )}
                </View>
              </View>

              {/* Action Buttons Section */}
              <View style={styles.actionSection}>
                <TouchableOpacity
                  style={[styles.adminActionButton, styles.saveButton]}
                  onPress={handleSaveChanges}
                >
                  <Text style={styles.adminButtonText}>Save Changes</Text>
                </TouchableOpacity>
                
                <View style={styles.buttonSpacer} />
                
                <TouchableOpacity
                  style={[styles.adminActionButton, styles.resetButton]}
                  onPress={() => {
                    setTempCustomData(DEFAULT_DATA);
                  }}
                >
                  <Text style={styles.adminButtonText}>Reset to Default</Text>
                </TouchableOpacity>
              </View>

              {/* Footer Info */}
              <View style={styles.adminFooter}>
                <Text style={styles.adminFooterText}>
                  Changes will be saved permanently and applied to all users
                </Text>
                <Text style={styles.adminVersionText}>
                  Admin Panel v2.1 • Scrollable Enhanced Version
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* -------------------------------------------------------------------------- */
/*                               NAVIGATION WRAPPER                           */
/* -------------------------------------------------------------------------- */
function AppNavigator() {
  const [customData, setCustomData] = useState(DEFAULT_DATA);

  const loadCustomData = async () => {
    try {
      const data = { ...DEFAULT_DATA };
      
      for (const [key, storageKey] of Object.entries(STORAGE_KEYS)) {
        const value = await AsyncStorage.getItem(storageKey);
        if (value !== null) {
          const dataKey = key.toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()) as keyof typeof DEFAULT_DATA;
          (data as any)[dataKey] = value;
        }
      }
      
      setCustomData(data);
    } catch (error) {
      console.error('Error loading custom data:', error);
    }
  };

  const saveCustomData = async (newData: typeof DEFAULT_DATA) => {
    try {
      for (const [key, value] of Object.entries(newData)) {
        const storageKey = STORAGE_KEYS[key.replace(/([A-Z])/g, '_$1').toUpperCase() as keyof typeof STORAGE_KEYS];
        if (storageKey) {
          await AsyncStorage.setItem(storageKey, String(value));
        }
      }
      setCustomData(newData);
    } catch (error) {
      console.error('Error saving custom data:', error);
    }
  };

  useEffect(() => {
    loadCustomData();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home">
          {({ navigation }: { navigation: any }) => <MainScreen navigation={navigation} customData={customData} onSaveData={saveCustomData} />}
        </Stack.Screen>
        <Stack.Screen name="Services" component={ServicesScreen} />
        <Stack.Screen name="Card">
          {() => (
            <CardScreen 
              cardText1={customData?.cardText1 || DEFAULT_DATA.cardText1}
              cardText2={customData?.cardText2 || DEFAULT_DATA.cardText2}
              profileImage={customData?.profileImage || DEFAULT_DATA.profileImage}
              qrCode={customData?.qrCode || DEFAULT_DATA.qrCode}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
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
  return <AppNavigator />;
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
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },

  // Enhanced Admin Panel Styles
  enhancedModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  enhancedModalView: {
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    width: '100%',
    maxHeight: Dimensions.get('window').height * 0.85,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    flex: 1,
  },
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#019577',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  adminScrollContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  adminScrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  actionSection: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  buttonSpacer: {
    height: 12,
  },
  adminHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  adminTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'CairoExtraBold',
  },
  adminSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontFamily: 'CairoExtraBold',
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  adminContent: {
    maxHeight: '85%',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  sectionContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#019577',
    marginBottom: 15,
    fontFamily: 'CairoExtraBold',
  },
  enhancedInputContainer: {
    marginBottom: 15,
  },
  enhancedInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    fontFamily: 'CairoExtraBold',
  },
  labelIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  enhancedInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#333',
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  adminButtonContainer: {
    flexDirection: 'column',
    gap: 12,
    marginVertical: 0,
  },
  adminActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  adminButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'CairoExtraBold',
  },
  resetButton: {
    backgroundColor: '#ff9500',
  },
  adminFooter: {
    alignItems: 'center',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    marginTop: 10,
  },
  adminFooterText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 5,
    fontFamily: 'CairoExtraBold',
  },
  adminVersionText: {
    fontSize: 10,
    color: '#999',
    fontFamily: 'CairoExtraBold',
  },
  imagePickerButton: {
    backgroundColor: '#4A90E2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  imagePickerButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  imagePreview: {
    width: 127,
    height: 173,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#4A90E2',
    alignSelf: 'center',
  },
  qrCodePreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#4A90E2',
    alignSelf: 'center',
  },
  /* ----------- overlays on cards (positions approximate to sample) ----------- */
  cardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  nameEnText: {
    position: 'absolute',
    color: '#000',
    fontSize: 11,
    fontFamily: 'CairoExtraBold',
    transform: [{ rotate: '-90deg' }],
  },
  enNameLine1: {
    bottom: 86,
    right: 56,
  },
  enNameLine2: {
    bottom: 86,
    right: 20,
  },
  arOverlayText: {
    position: 'absolute',
    color: '#000',
    fontSize: 10,
    fontFamily: 'CairoExtraBold',
    transform: [{ rotate: '-90deg' }],
    textAlign: 'left',
  },
  // Fixed Arabic content box inside Bitakat atalib
  arBoxContent: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    height: 200,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  textColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  arBoxText: {
    color: '#000',
    fontSize: 11,
    fontFamily: 'CairoExtraBold',
    textAlign: 'right',
    transform: [{ rotate: '-90deg' }], // Rotate text to make it vertical
    marginVertical: 2,
    height: 20,
  },
  arBoxLabelText: {
    color: '#000',
    fontSize: 11,
    fontFamily: 'CairoExtraBold',
    textAlign: 'right',
  },
  arCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  arColLeft: {
    flex: 0.8,
    alignItems: 'flex-end',
  },
  arColCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arColRight: {
    flex: 1.1,
    alignItems: 'flex-start',
  },
  // Arabic rows vertically stacked (labels area at the top region in sample)
  arRow1: { bottom: 285, right: 106 }, // اللقب
  arRow2: { bottom: 285, right: 68 },  // الإسم
  arRow3: { bottom: 285, right: 32 },  // تاريخ الميلاد
  arRow4: { bottom: 248, right: 106 }, // مكان الميلاد
  arRow5: { bottom: 248, right: 68 },  // الفرع/الميـدان
  arRow6: { bottom: 248, right: 32 },  // التخصص/الشعبة
  // Profile picture overlays for rotating cards - RESPONSIVE DIMENSIONS
  atalibProfileOverlay: { // Profile picture for Bitakat atalib (front card)
    position: "absolute",
    width: 320 * 0.341, // 109/320 = 34.1% of card width
    height: 520 * 0.292, // 152/520 = 29.2% of card height
    top: 520 * -0.021, // -11/520 = -2.1% from top (negative for above)
    right: 320 * 0.288, // 92/320 = 28.8% from right
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    transform: [{ rotate: "-90deg" }],
  },

  alnaklProfileOverlay: { // Profile picture for Bitakat alnakl (back card)
    position: "absolute", 
    width: 320 * 0.338, // 108/320 = 33.8% of card width
    height: 520 * 0.292, // 152/520 = 29.2% of card height
    top: 520 * -0.023, // -12/520 = -2.3% from top (negative for above)
    right: 320 * 0.288, // 92/320 = 28.8% from right
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    transform: [{ rotate: "-90deg" }],
  },
});
