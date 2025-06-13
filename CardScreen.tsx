// CardScreen.tsx
import React, { useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  PanResponder,
  Image,
  Dimensions,
  ImageSourcePropType,
  TouchableOpacity, // Ajouté pour le bouton d'édition
  Modal,            // Ajouté pour le pop-up de modification
  TextInput, 
} from "react-native";
import { useFonts } from "expo-font";
import * as ImagePicker from "expo-image-picker"; // Ajouté pour la sélection d'image
import AsyncStorage from '@react-native-async-storage/async-storage'; // Ajouté pour la persistance

// card images
const cardImages = [
  require("./assets/devantimage.jpg"),
  require("./assets/arieremage.jpg"),
] as const;
const defaultProfileImage = require("./assets/icon.png");//tswirtk l pfp hna
// Clés pour AsyncStorage
const ASYNC_STORAGE_KEYS = {
  FRONT_TEXT1: '@CardScreen:frontText1',
  FRONT_TEXT2: '@CardScreen:frontText2',
  PROFILE_IMAGE_SOURCE: '@CardScreen:profileImageSource',
};
const DEFAULT_IMAGE_MARKER = "DEFAULT_IMAGE_MARKER"; // Marqueur pour l'image par défaut

interface RotatingCardsProps {
  frontText1: string;
  frontText2: string;
  frontProfileImage: ImageSourcePropType; // Nouvelle propriété pour l'image de profil
}

export default function CardScreen() {

    const [currentFrontText1, setCurrentFrontText1] = useState("LA9AB");
  const [currentFrontText2, setCurrentFrontText2] = useState("ASM");
  const [currentProfileImage, setCurrentProfileImage] = useState<ImageSourcePropType>(defaultProfileImage);

  // États pour le modal de modification
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalText1, setModalText1] = useState("");
  const [modalText2, setModalText2] = useState("");
  const [modalImage, setModalImage] = useState<ImageSourcePropType | null>(null);
  const [clickCount, setClickCount] = useState(0);
  const [firstClickTimestamp, setFirstClickTimestamp] = useState<number | null>(null);

  const [fontsLoaded] = useFonts({
    "TitilliumWeb-SemiBold": require("./assets/fonts/TitilliumWeb-SemiBold.ttf"),
    SegoeUIVariableStaticSmallBold: require("./assets/fonts/SegoeUIVariableStaticSmallBold.ttf"),
  });

  useEffect(() => {
    const loadCardData = async () => {
      try {
        const savedText1 = await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.FRONT_TEXT1);
        const savedText2 = await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.FRONT_TEXT2);
        const savedImageSource = await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.PROFILE_IMAGE_SOURCE);

        if (savedText1 !== null) {
          setCurrentFrontText1(savedText1);
        }
        if (savedText2 !== null) {
          setCurrentFrontText2(savedText2);
        }
        if (savedImageSource !== null) {
          if (savedImageSource === DEFAULT_IMAGE_MARKER) {
            setCurrentProfileImage(defaultProfileImage);
          } else {
            // C'est un URI
            setCurrentProfileImage({ uri: savedImageSource });
          }
        }
      } catch (e) {
        console.error("Failed to load card data from AsyncStorage", e);
      }
    };

    loadCardData();
  }, []);
    const openSettingsModal = () => {
    setModalText1(currentFrontText1);
    setModalText2(currentFrontText2);
    setModalImage(currentProfileImage);
    setIsModalVisible(true);
  };

  const handleSaveChanges = async () => { // Rendre la fonction asynchrone
    setCurrentFrontText1(modalText1);
    setCurrentFrontText2(modalText2);
    if (modalImage) {
      setCurrentProfileImage(modalImage);
    }
    setIsModalVisible(false);
     try {
      await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.FRONT_TEXT1, modalText1);
      await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.FRONT_TEXT2, modalText2);

      if (modalImage) {
        if (typeof modalImage === 'object' && 'uri' in modalImage && modalImage.uri) {
          // Si c'est une image sélectionnée (objet avec uri)
          await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.PROFILE_IMAGE_SOURCE, modalImage.uri);
        } else if (modalImage === defaultProfileImage) {
          // Si c'est l'image par défaut (nombre retourné par require)
          await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.PROFILE_IMAGE_SOURCE, DEFAULT_IMAGE_MARKER);
        }
      }
    } catch (e) {
      console.error("Failed to save card data to AsyncStorage", e);
    }
  };

  const pickImageAsync = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true, // <-- CETTE LIGNE ACTIVE L'ÉDITEUR NATIF
      aspect: [127, 173], // <-- CECI SUGGÈRE LE RATIO POUR LE CADRAGE
      quality: 1,
    });

    if (!result.canceled) {
      setModalImage({ uri: result.assets[0].uri });
    } else {
      alert("You did not select any image.");
    }
  };

const handleEditButtonPress = () => {
    const currentTime = Date.now();

    if (firstClickTimestamp === null || currentTime - firstClickTimestamp > 1000) {
      // Premier clic d'une nouvelle séquence ou hors de la fenêtre de 5 secondes
      setClickCount(1);
      setFirstClickTimestamp(currentTime);
    } else {
      // Clic suivant dans la fenêtre de 5 secondes
      const newClickCount = clickCount + 1;
      setClickCount(newClickCount);

      if (newClickCount === 5) {
        openSettingsModal();
        setClickCount(0); // Réinitialiser pour la prochaine séquence
        setFirstClickTimestamp(null); // Réinitialiser l'horodatage
      }
    }
  };




  if (!fontsLoaded) {
    return <ActivityIndicator style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
            <View style={styles.headerContainer}>

      <Text style={styles.headerRightText}>Setram Card</Text>
      {/* Pass your dynamic text here */}
           <TouchableOpacity onPress={handleEditButtonPress} style={styles.editButton}>
          {/* Le texte est maintenant invisible, mais le bouton reste cliquable grâce à son style */}
        </TouchableOpacity>
      </View>
      <RotatingCards
  frontText1={currentFrontText1}
        frontText2={currentFrontText2}
        frontProfileImage={currentProfileImage}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalCenteredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Modifier la carte</Text>
            <TextInput
              style={styles.input}
              placeholder="Nom en majuscules"
              value={modalText1}
              onChangeText={setModalText1}
            />
            <TextInput
              style={styles.input}
              placeholder="Prénom en majuscules"
              value={modalText2}
              onChangeText={setModalText2}
            />
            <TouchableOpacity style={styles.modalButton} onPress={pickImageAsync}>
              <Text style={styles.modalButtonText}>Changer l'image de profil</Text>
            </TouchableOpacity>
            {modalImage && typeof modalImage === 'object' && 'uri' in modalImage && (
              <Image source={{uri: modalImage.uri}} style={styles.modalImagePreview} />
            )}
            <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSaveChanges}>
              <Text style={styles.modalButtonText}>Sauvegarder</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setIsModalVisible(false)}>
              <Text style={styles.modalButtonText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                              ROTATING CARDS                                */
/* -------------------------------------------------------------------------- */
const RotatingCards: React.FC<RotatingCardsProps> = ({
  frontText1,
  frontText2,
  frontProfileImage,
}) => {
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

  // normalize for interpolation
  // @ts-ignore
  const rotateMod = Animated.modulo(Animated.add(rotate, 360), 360);

  const frontStyle = {
    position: "absolute" as const,
    top: 0,
    left: 0,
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
        {/* Overlay dynamic text on front card */}
        <View style={styles.textOverlayContainer} pointerEvents="none">
          <Text style={[styles.overlayText, styles.textPosition1]}>
            {frontText1}
          </Text>
          <Text style={[styles.overlayText, styles.textPosition2]}>
            {frontText2}
          </Text>
          {/* Image de profil */}
          <Image
            source={frontProfileImage}
            style={styles.profileImageOverlay} // Nouveau style pour l'image de profil
            resizeMode="cover" // Ajustez au besoin (ex: "contain")
          />
        </View>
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

const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: "center",
  },
  container: {
    flex: 1,
    paddingTop: 30,
    paddingHorizontal: 20,
    backgroundColor: "#F5F5F5",
  },
    headerContainer: { // Pour aligner le titre et le bouton Modifier
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginTop: 20,
    marginBottom: 10, // Espace avant la carte
  },
  headerRightText: {
    alignSelf: "flex-start",
    fontFamily: "TitilliumWeb-SemiBold",
    fontSize: 22,
    marginTop: 20,
  },
  rotatingCardWrapper: {
    width: 320,
    alignItems: "center",
    marginVertical: 20,
  },
  card: {
    width: 350,
    height: 575.5,
    borderRadius: 20,
    backgroundColor: "#fff",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  // container to hold overlay texts
  textOverlayContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  overlayText: {
    position: "absolute",
    fontFamily: "SegoeUIVariableStaticSmallBold",
    color: "#fff",
    fontSize: 15,
  },
 textPosition1: {
    color: "#000",

    bottom: 221,
    right: 146, // Coordonnée pour le positionnement du bloc de texte
    transform: [{ rotate: "-90deg" }],
    // Ajout de dimensions fixes et alignement
    width: 130, // Étendue verticale du texte sur la carte après rotation
    height: 20, // Étendue horizontale du texte sur la carte après rotation
    textAlign: 'left', // Aligne le texte à gauche (devient en haut après rotation)
    // numberOfLines: 1, // Optionnel: pour forcer une seule ligne et tronquer si besoin
  },
  textPosition2: {
    color: "#000",
    bottom: 222,
    right: 108, // Coordonnée pour le positionnement du bloc de texte
    transform: [{ rotate: "-90deg" }],
    width: 130, // Étendue verticale du texte sur la carte après rotation
    height: 20, // Étendue horizontale du texte sur la carte après rotation
    textAlign: 'left', // Aligne le texte à gauche (devient en haut après rotation)
    // numberOfLines: 1, // Optionnel: pour forcer une seule ligne et tronquer si besoin
  },
  profileImageOverlay: { //pfp modifiable lazem exact had les dimensions
    position: "absolute",
    width: 127, // Largeur d'exemple, ajustez au besoin
    height: 173, // Hauteur d'exemple, ajustez au besoin
    top: 407, // Position depuis le haut d'exemple, ajustez au besoin
    left: 137, // Position depuis la gauche d'exemple, ajustez au besoin
        transform: [{ rotate: "-90deg" }], // Ajout de la rotation pour l'image

  },
  // Styles pour le bouton Modifier
  editButton: {
    paddingVertical: 22,
    paddingHorizontal: 50,
    borderRadius: 5,
  },
  // Styles pour le Modal de modification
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
    fontSize: 20,
    fontFamily: "TitilliumWeb-SemiBold",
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
    fontFamily: "TitilliumWeb-SemiBold",
  },
  saveButton: { backgroundColor: "#4CD964" /* Vert */ },
  cancelButton: { backgroundColor: "#FF3B30" /* Rouge */ },
  modalImagePreview: { width: 127, height: 173, borderRadius: 5, marginBottom: 15, resizeMode: 'contain', borderWidth: 1, borderColor: '#ddd' },
});
