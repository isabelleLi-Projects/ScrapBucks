import { collectorStyles } from "@/styles/collector-styles";
import { Linking, Platform, Pressable, Text } from "react-native";
import { PickupLocation } from "../../../shared/types/post";
import { RecyclingLocations } from "../../../shared/types/recyclingLocations";

type DirectionsLocation = PickupLocation | RecyclingLocations;

export function DirectionsButton({
    location,
  }: {
    location: DirectionsLocation;
  }) {
    
    if (!location) { return null;}
    function openDirections() {
      if (!location) return;
  
      const destination =`${location.latitude},${location.longitude}`;
  
      const url =
        Platform.OS === "ios"
          ? `http://maps.apple.com/?daddr=${destination}`
          : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  
      Linking.openURL(url);
    }
    return (
      <Pressable
        style={collectorStyles.directionsButton}
        disabled={!location}
        onPress={openDirections}
      >
        <Text style={collectorStyles.directionsText}>
          Get directions
        </Text>
      </Pressable>
    );
  }
  
  