import MapView, { Callout, Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import { RecyclingLocations, RadiusOption} from "../../../shared/types/recyclingLocations";
import { View, Text } from "react-native";
import { collectorStyles } from "@/styles/collector-styles";
import { useEffect, useRef } from "react";
import type { ComponentRef } from "react";
import { Post } from "../../../shared/types/post";

export function RecyclingpMarkers({locations, selectedLocation, onSelectLocation, showSelectedCallout}: {
    locations: RecyclingLocations[]; 
    selectedLocation: RecyclingLocations | null;
    onSelectLocation: (location: RecyclingLocations) => void;
    showSelectedCallout: boolean
})
{
    return (
    <>
      {locations.map((location) => (
        <RecyclingLocationMarkers
          
          key={
            location.recycling_location_id ??
            location.calrecycle_id
          }
          location={location}
          selectedLocation={selectedLocation}
          onSelectLocation={onSelectLocation}
          showSelectedCallout={showSelectedCallout}
        />
      ))}
    </>
  );
}
function RecyclingLocationMarkers({
    location,
    selectedLocation,
    onSelectLocation,
    showSelectedCallout,
  }: {
    location: RecyclingLocations;
    selectedLocation: RecyclingLocations | null;
    onSelectLocation: (location: RecyclingLocations) => void;
    showSelectedCallout: boolean;
  }) {
    const markerRef = useRef<ComponentRef<typeof Marker> | null>(null);
  
    const currentId = location.recycling_location_id ?? location.calrecycle_id;
    const selectedId = selectedLocation?.recycling_location_id ?? selectedLocation?.calrecycle_id;
    // temporary fix 
    const isSelected = selectedLocation != null && String(currentId) === String(selectedId);
  
    // useEffect(() => {
    //   if (!isSelected) {
    //     return;
    //   }
    //   const timer = setTimeout(() => {
    //     markerRef.current?.showCallout();
    //   }, 300);
  
    //   return () => clearTimeout(timer);
    // }, [isSelected]);

    // useEffect(() => {
    //     console.log("isSelected changed:", {facility: location.facility_name, currentId, selectedId, isSelected});
    //   }, [isSelected, currentId, selectedId]);
  
    return (
      <Marker
        // hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        identifier={String(currentId)}
        ref={markerRef}
        coordinate={{
          latitude: Number(location.latitude),
          longitude: Number(location.longitude),
        }}
        // Callout
        title={showSelectedCallout ? location.facility_name : undefined}
        description={
          showSelectedCallout
            ? `${location.recycle_address}, ${location.city}, ${location.zip_code}`
            : undefined
        }
        onPress={(e) => {e.stopPropagation(); onSelectLocation(location);}}
      >
        <View style={collectorStyles.markerTouchArea}>
          <Text style={{ fontSize: 32 }}>
            ♻
          </Text>
        </View>
        {/* custom callout  */}
        {/* {isSelected && (
        <Callout>
            <View>
                <Text>{location.facility_name}</Text>
                <Text>
                {location.recycle_address}, {location.city}, {location.zip_code}
                </Text>
            </View>
        </Callout>
        )} */}
      </Marker>
    );
  }

type PostMarkerProps = {
    posts: Post[];
    selectedPost: Post | null;
    onSelectPost: (post: Post) => void;
};

export function PostMarkers({
    posts, 
    selectedPost,
    onSelectPost,

}: PostMarkerProps) {
    return (
        <>
            {posts.filter((post) =>  post.pickup_status === 'finding_driver').map((post) => (
                <Marker
                    key={post.post_id}
                    coordinate={{
                        latitude: post.pickup_location.latitude,
                        longitude: post.pickup_location.longitude,
                    }}
                    onPress={() => {
                      console.log("Post marker clicked:", post.post_id);
                      onSelectPost(post);
                    }}
                >
                  <View style={collectorStyles.markerTouchArea}>
                    <Text style={{ fontSize: 32 }}>
                        📦
                    </Text>
                  </View>
                </Marker>
            ))}
        </>
    )
}
  



      
