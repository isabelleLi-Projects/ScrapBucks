import { StyleSheet } from "react-native";

export const customerStyles = StyleSheet.create({
    Screen: {
      backgroundColor: "#DCEEFF",
    },
  
    Header: {
      marginBottom: 8,
      fontSize: 26,
      fontWeight: "700",
      color: "#29445C",
    },
  
    TabRow: {
      width: "100%",
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      // borderWidth: 1,
      borderBottomWidth: 2,
      borderBottomColor: "#B7C9D8",
      marginTop: 20,
    },
  
    TabContainer: {
      flexDirection: "row",
      alignSelf: "flex-end",
      marginRight: "2.5%",
      zIndex: 1,
    },
  
    Tab: {
      minWidth: 100,
      alignItems: "center",
      paddingVertical: 11,
      paddingHorizontal: 16,
      marginLeft: 5,
      borderTopLeftRadius: 14,
      borderTopRightRadius: 14,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: "#B7C9D8",
    },
  
    ActiveCurrentTab: {
      backgroundColor: "#FFF4C2",
    },
  
    ActiveOldTab: {
      backgroundColor: "#DDF3D1",
    },
  
    TabText: {
      fontSize: 14,
      fontWeight: "600",
      color: "#6B7780",
    },
  
    ActiveTabText: {
      color: "#29445C",
      fontWeight: "700",
    },
  
    PostContainer: {
      width: "100%",
      paddingTop: 10,
    },
  
    PostContent: {
      paddingTop: 16,
      paddingBottom: 30,
    },
  
    PostFrame: {
      position: "relative",
      width: "95%",
      // minHeight: 300,
      height: 500,
      alignSelf: "center",
      marginBottom: 20,
      padding: 25,
      borderRadius: 22,
      backgroundColor: "#FFFFFF",
  
      shadowColor: "#29445C",
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 4,
    },
  
    Row: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
  
    ImageSection: {
      width: "100%",
      height: 150,
      position: "relative",
      marginTop: 10,
    },
  
    PostImage: {
      width: "100%",
      height: "100%",
      borderRadius: 16,
    },
  
    InstructionBubble: {
      position: "absolute",
      right: -8,
      top: -10,
      backgroundColor: "#FFF4C2",
      paddingVertical: 7,
      paddingHorizontal: 11,
      borderRadius: 14,
  
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 3,
    },
  
    InstructionText: {
      fontSize: 12,
      fontWeight: "700",
      color: "#5C5130",
    },
    PostTextFrame: {
      height: "50%"
    },
  
    PostTextHeading: {
      fontSize: 18,
      marginBottom: 7,
      fontWeight: "600",
      color: "#29445C",
    },
    PostTextBody: {
      fontSize: 15,
      marginBottom: 4,
      fontWeight: "400",
      color: "#29445C",
    },
    
    Dots: {
      position: "absolute",
      bottom: 12,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "center",
    },
  
    Dot: {
      width: 8,
      height: 8,
      marginHorizontal: 4,
      borderRadius: 4,
      backgroundColor: "#FFFFFF",
      opacity: 0.6,
    },
    ActiveDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: "#FFF4C2",
      opacity: 1,
    },
    Arrow: {
      position: "absolute",
      top: "42%",
      width: 42,
      height: 42,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 21,
      backgroundColor: "rgba(255, 255, 255, 0.85)",
      elevation: 3,
    },
    LeftArrow: {
      left: 10,
    },
  
    RightArrow: {
      right: 10,
    },
    ArrowText: {
      fontSize: 34,
      lineHeight: 36,
      color: "#29445C",
    },
    ProgressTracker: {
      flexDirection: "row",
      width: "100%",
      marginTop: 20,
    },
  
    ProgressStep: {
      flex: 1,
      alignItems: "center",
    },
  
    CircleAndLine: {
      marginLeft: 70,
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
    },
  
    ProgressCircle: {
      width: 20,
      height: 20,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 13,
      backgroundColor: "#D9E1E8",
      borderWidth: 2,
      borderColor: "#B7C9D8",
    },
  
    CompletedCircle: {
      backgroundColor: "#DDF3D1",
      borderColor: "#8DBF96",
    },
  
    // Checkmark: {
    //   fontSize: 14,
    //   fontWeight: "700",
    //   color: "#29445C",
    // },
  
    ProgressLine: {
      flex: 1,
      height: 3,
      backgroundColor: "#D9E1E8",
    },
  
    CompletedLine: {
      backgroundColor: "#8DBF96",
    },
  
    ProgressLabel: {
      marginTop: 7,
      fontSize: 11,
      textAlign: "center",
      color: "#526575",
    },
    TimeHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      marginVertical: 8,
    },
  
    Dropdown: {
      width: 145,
      height: 30,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "#B7C9D8",
      backgroundColor: "#DCEEFF",
    },
  
    DropdownMenu: {
      borderRadius: 10,
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor: "#B7C9D8",
    },
    DropdownItem: {
      height: 50,
      paddingVertical: 0,
      justifyContent: "center",
    },
    DropdownItemText: {
      fontSize: 14,
      lineHeight: 14,
      color: "#29445C",
    },
    DropdownText: {
      fontSize: 14,
      color: "#29445C",
    },
  
    EmptyPostContainer: {
      alignItems: "center",
      justifyContent: "center",
      padding: 30,
    },
  
    EmptyPostText: {
      marginBottom: 15,
      fontSize: 16,
      color: "#29445C",
    },
  
    moreButton: {
      position: "absolute",
      top: 10,
      right: 10,
      zIndex: 20,
      elevation: 20,
      padding: 8,
    },
  
    moreText: {
      fontSize: 26,
      fontWeight: "bold",
      color: "#29445C",
    },
  
    menu: {
      position: "absolute",
      top: 48,
      right: 10,
      zIndex: 30,
      elevation: 30,
      width: 150,
      backgroundColor: "white",
      borderRadius: 10,
      paddingVertical: 5,
      shadowColor: "#000",
      shadowOpacity: 0.2,
      shadowRadius: 5,
    },
  
    menuItem: {
      padding: 14,
    },
  
    menuBackdrop: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 25,
    },
    RequestNotification: {
      marginTop: 12,
      padding: 12,
      borderRadius: 8,
      backgroundColor: "#E8F5E9",
      borderWidth: 1,
      borderColor: "#66BB6A",
    },
  
    RequestText: {
      fontWeight: "600",
      color: "#236B2A",
    },
  
    RequestTime: {
      marginTop: 4,
      fontSize: 12,
      color: "#666",
    },
  
    RequestButtons: {
      flexDirection: "row",
      gap: 8,
      marginTop: 10,
    },
  
    AcceptButton: {
      flex: 1,
      padding: 8,
      borderRadius: 6,
      alignItems: "center",
      backgroundColor: "#4CAF50",
    },
  
    RejectButton: {
      flex: 1,
      padding: 8,
      borderRadius: 6,
      alignItems: "center",
      backgroundColor: "#D9534F",
    },
  
    ButtonText: {
      color: "white",
      fontWeight: "600",
    },
  
    DriverMessage: {
      marginTop: 10,
      padding: 10,
      borderRadius: 8,
      backgroundColor: "#E3F2FD",
      color: "#1565C0",
      fontWeight: "600",
      textAlign: "center",
    },
  });