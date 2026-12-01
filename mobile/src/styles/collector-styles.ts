import { StyleSheet } from "react-native";

export const collectorStyles = StyleSheet.create({
    title: {
      fontSize: 24,
      fontWeight: "bold",
      marginBottom: 15,
    },
    mapFrame: {
      height: 200,
      width: "100%",
      borderRadius: 20,
      marginBottom: 20,
      overflow: "hidden",
    },
    map: {
      flex: 1,
    },
    pickupFrame: {
      height: 400,
      width: "100%",
      borderRadius: 20,
      marginBottom: 20,
      overflow: "hidden",
      backgroundColor: "#FFFFFF",
    },
    scrollContent: {
      padding: 10,
      gap: 10,
    },
    pickup: {
      height: 100,
      width: "90%",
      borderRadius: 20,
      marginBottom: 5,
      margin: "5%",
      overflow: "hidden",
      backgroundColor: "#abeebd",
    },
    radiusContainer: {
      flexDirection: "row",
      alignSelf: "flex-end",
      marginRight: "2.5%",
      zIndex: 1,
    },
    chevron: {
      fontSize: 20,
      marginLeft: 12,
      color: "#555555",
    },
    markerWrapper: {
      alignItems: "center",
    },
    radiusTab: {
      minWidth: 100,
      alignItems: "center",
      flexDirection: "row",
      paddingVertical: 11,
      paddingHorizontal: 16,
      marginLeft: 5,
      borderTopLeftRadius: 14,
      borderTopRightRadius: 14,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: "#B7C9D8",
    },
    
    radiusText: {
      fontSize: 16,
      fontWeight: "500",
      color: "#333333",
    },
    modalContainer: {
      flex: 1,
      justifyContent: "flex-end",
    },
    darkOverlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: "rgba(0, 0, 0, 0.45)",
    },
    bottomSheet: {
      backgroundColor: "#FFFFFF",
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: 28,
      paddingTop: 12,
      paddingBottom: 36,
    },
    sheetHandle: {
      width: 48,
      height: 6,
      borderRadius: 3,
      backgroundColor: "#D0D0D0",
      alignSelf: "center",
      marginBottom: 20,
    },
    
    sheetHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 28,
    },
    sheetTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: "#222222",
    },
    
    closeButton: {
      fontSize: 38,
      fontWeight: "300",
      color: "#222222",
    },
    
    sliderSection: {
      marginBottom: 32,
    },
    
    sliderTitle: {
      fontSize: 24,
      fontWeight: "bold",
      color: "#222222",
    },
    
    sliderValue: {
      fontSize: 17,
      fontWeight: "500",
      color: "#333333",
    },
    
    slider: {
      width: "100%",
      height: 40,
      marginTop: 18,
    },
    
    sliderLabels: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 4,
    },
    
    selectedRadiusText: {
      color: "#147A8A",
      fontWeight: "bold",
    },
    
    applyButton: {
      height: 58,
      borderRadius: 30,
      backgroundColor: "#abeebd",
      alignItems: "center",
      justifyContent: "center",
    },
    
    applyText: {
      fontSize: 18,
      fontWeight: "600",
      color: "#333333",
    },
  
    optionsContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 36,
    },
    
    radiusOption: {
      borderWidth: 1,
      borderColor: "#CCCCCC",
      borderRadius: 24,
      paddingVertical: 12,
      paddingHorizontal: 18,
      backgroundColor: "#FFFFFF",
    },
    
    selectedRadiusOption: {
      borderColor: "#147A8A",
      backgroundColor: "#E5F6F8",
    },
    
    radiusOptionText: {
      fontSize: 16,
      color: "#333333",
    },
    backButton: {
      position: "absolute",
      top: 60,
      left: 20,
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#FFFFFF",
      shadowColor: "#000000",
      shadowOpacity: 0.2,
      shadowRadius: 5,
      elevation: 5,
    },
    
    backButtonText: {
      marginTop: -5,
      fontSize: 42,
      color: "#222222",
    },
    fullScreenContainer: {
      flex: 1,
      backgroundColor: "#FFFFFF",
    },
    locationCard: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 35,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      backgroundColor: "#FFFFFF",
      shadowColor: "#000000",
      shadowOffset: {
        width: 0,
        height: -4,
      },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 10,
    },

    postLocationCard: {
      height: "50%",
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 35,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      backgroundColor: "#FFFFFF",
      shadowColor: "#000000",
      shadowOffset: {
        width: 0,
        height: -4,
      },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 10,
    },
    
    locationTitle: {
      fontSize: 22,
      fontWeight: "700",
      color: "#222222",
    },
    
    locationAddress: {
      marginTop: 6,
      fontSize: 17,
      color: "#555555",
    },
    
    postText: {
      marginTop: 4,
      fontSize: 15,
      color: "#29445C",
    },

    requestPickupText: {
      paddingTop: 15,
      paddingBottom: 15,
      fontSize: 20,
      flexDirection: 'column', 
      display: 'flex',
      marginTop: 'auto'
      
    },
    
    directionsButton: {
      height: 54,
      marginTop: 20,
      borderRadius: 27,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#ABEEBD",
    },
    
    directionsText: {
      fontSize: 16,
      fontWeight: "700",
      color: 
      "#222222",
    },
    fullScreenButton: {
      position: "absolute",
      right: 12,
      bottom: 12,
      width: 30,
      height: 30,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: 'transparent',
      elevation: 5,
    },
    
    fullScreenButtonText: {
      fontSize: 25,
      color: "#222222",
    },
  
    fullScreenRadiusButton: {
      position: "absolute",
      top: 60,
      right: 20,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 22,
      backgroundColor: "#FFFFFF",
      elevation: 5,
    },
    
    filterButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: "#222222",
    },

    disabledDirectionsButton: {
      opacity: 0.,
    },
    callout: {
      minWidth: 240,
      padding: 12,
      borderRadius: 12,
      backgroundColor: "#FFFFFF",
    },
    
    calloutTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: "#111111",
    },
    
    calloutAddress: {
      marginTop: 6,
      fontSize: 14,
      color: "#333333",
    },

    markerTouchArea: {
      width: 40,
      height: 40,
      fontSize: 40,
      alignItems: "center",
      justifyContent: "center",
      //backgroundColor: "white",
    },
    
    
    postImage: {
      width: "100%",
      height: "60%",
      borderRadius: 12,
      marginTop: 12,
      resizeMode: "cover",
    },

    pickupCards: {
      backgroundColor: "#FFFFFF",
      paddingVertical: 8,      // Replaces web CSS padding: '8px 12px'
      paddingHorizontal: 20,    // Gives clean left/right padding inside the card
      marginHorizontal: 16,     // Gives equal left and right spacing from screen edges
      marginBottom: 16,         // Adds space between cards in your ScrollView list
      marginTop: 5,
      borderRadius: 16,         // Matches the rounded look of postLocationCard
      shadowColor: "#000000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 4,             // Adds shadow on Android
    },
    
    pickedUpButtonContainer: {
      marginTop: 12,
      marginBottom: 8,
    },
    requestPickupBody: {
      fontSize: 15,
      marginBottom: 4,
      fontWeight: "400",
      color: "#29445C",
      // alignItems: "flex-start"
    }
        
  });