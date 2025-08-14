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
} from "react-native";
import { useFonts } from "expo-font";

// card images
const cardImages = [
  require("./assets/devantimage.jpg"),
  require("./assets/arieremage.jpg"),
] as const;
const defaultProfileImage = require("./assets/icon.png");

interface RotatingCardsProps {
  frontText1: string;
  frontText2: string;
  frontProfileImage: ImageSourcePropType; // Nouvelle propriété pour l'image de profil
  qrCodeImage: ImageSourcePropType; // Nouvelle propriété pour le QR code
}

interface CardScreenProps {
  cardText1?: string;
  cardText2?: string;
  profileImage?: string;
  qrCode?: string; // Nouvelle propriété pour le QR code
}

export default function CardScreen({ cardText1 = "LA9AB", cardText2 = "ASM", profileImage = "DEFAULT_IMAGE_MARKER", qrCode = "DEFAULT_QR_MARKER" }: CardScreenProps) {

    const [currentFrontText1, setCurrentFrontText1] = useState(cardText1);
  const [currentFrontText2, setCurrentFrontText2] = useState(cardText2);
  const [currentProfileImage, setCurrentProfileImage] = useState<ImageSourcePropType>(defaultProfileImage);
  const [currentQrCodeImage, setCurrentQrCodeImage] = useState<ImageSourcePropType>(defaultProfileImage); // Using default icon as placeholder

  const [fontsLoaded] = useFonts({
    "TitilliumWeb-SemiBold": require("./assets/fonts/TitilliumWeb-SemiBold.ttf"),
    SegoeUIVariableStaticSmallBold: require("./assets/fonts/SegoeUIVariableStaticSmallBold.ttf"),
  });

  useEffect(() => {
    // Update state when props change
    setCurrentFrontText1(cardText1);
    setCurrentFrontText2(cardText2);
  }, [cardText1, cardText2]);

  useEffect(() => {
    // Set profile image based on prop
    if (profileImage && profileImage !== "DEFAULT_IMAGE_MARKER") {
      setCurrentProfileImage({ uri: profileImage });
    } else {
      setCurrentProfileImage(defaultProfileImage);
    }
  }, [profileImage]);

  useEffect(() => {
    // Set QR code image based on prop
    if (qrCode && qrCode !== "DEFAULT_QR_MARKER") {
      setCurrentQrCodeImage({ uri: qrCode });
    } else {
      setCurrentQrCodeImage(defaultProfileImage); // Using default as placeholder
    }
  }, [qrCode]);

  if (!fontsLoaded) {
    return <ActivityIndicator style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerRightText}>Setram Card</Text>
      </View>
      <RotatingCards
        frontText1={currentFrontText1}
        frontText2={currentFrontText2}
        frontProfileImage={currentProfileImage}
        qrCodeImage={currentQrCodeImage}
      />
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
  qrCodeImage,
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
          {/* QR Code */}
          <Image
            source={qrCodeImage}
            style={styles.qrCodeOverlay}
            resizeMode="contain"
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

// Card dimensions for responsive calculations
const CARD_WIDTH = 350;
const CARD_HEIGHT = 575.5;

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
  headerContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    width: "100%",
    marginTop: 20,
    marginBottom: 10,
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
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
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
    bottom: CARD_HEIGHT * 0.384, // 221/575.5 = 38.4% from bottom
    right: CARD_WIDTH * 0.417, // 146/350 = 41.7% from right
    transform: [{ rotate: "-90deg" }],
    width: CARD_WIDTH * 0.371, // 130/350 = 37.1% of card width
    height: CARD_WIDTH * 0.057, // 20/350 = 5.7% of card width
    textAlign: 'left',
  },
  textPosition2: {
    color: "#000",
    bottom: CARD_HEIGHT * 0.386, // 222/575.5 = 38.6% from bottom
    right: CARD_WIDTH * 0.309, // 108/350 = 30.9% from right
    transform: [{ rotate: "-90deg" }],
    width: CARD_WIDTH * 0.371, // 130/350 = 37.1% of card width
    height: CARD_WIDTH * 0.057, // 20/350 = 5.7% of card width
    textAlign: 'left',
  },
  profileImageOverlay: { // Profile image - responsive positioning
    position: "absolute",
    width: CARD_WIDTH * 0.363, // 127/350 = 36.3% of card width
    height: CARD_HEIGHT * 0.301, // 173/575.5 = 30.1% of card height
    top: CARD_HEIGHT * 0.707, // 407/575.5 = 70.7% from top
    left: CARD_WIDTH * 0.391, // 137/350 = 39.1% from left
    transform: [{ rotate: "-90deg" }],
  },
  qrCodeOverlay: { // QR code - responsive positioning
    position: "absolute",
    width: CARD_WIDTH * 0.514, // 180/350 = 51.4% of card width
    height: CARD_WIDTH * 0.514, // Keep it square based on width
    top: CARD_HEIGHT * 0.045, // 26/575.5 = 4.5% from top
    left: CARD_WIDTH * 0.303, // 106/350 = 30.3% from left
    transform: [{ rotate: "-90deg" }],
  },
});
