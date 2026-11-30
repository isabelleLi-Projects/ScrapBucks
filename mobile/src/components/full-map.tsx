import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import {Alert, Button, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View} from "react-native";
import { useState, useEffect, useRef, cloneElement } from "react";
import { RecyclingLocations, RadiusOption} from "../../../shared/types/recyclingLocations";
import { collectorStyles } from "@/styles/collector-styles";
import { DistanceFilter, DistanceFilterPopup } from "./distance-filter";
import { PostMarkers, RecyclingpMarkers } from "../components/map-markers";
import { useMapPressHandlers } from "@/hooks/use-map-press-handlers";
import { Post } from "../../../shared/types/post";
import { useAuth } from "@/contexts/AuthContext";
import { days } from "../../../shared/types/post";
import { formatTime } from "../../../shared/types/post";
import { customerStyles } from "@/styles/customer-styles";
import { Image } from "react-native";


export function FullMap({
    isVisible,
    mapRegion,
    locations,
    selectedLocation,
    posts,
    selectedPost,
    onSelectPost,
    selectedRadius,
    pendingRadius,
    radiusOptions,
    modalVisible,
    onSelectLocation,
    onClearSelection,
    onClose,
    onOpenDistanceFilter,
    onCloseDistanceFilter,
    onRadiusChange,
    onApplyDistanceFilter,
  }: {
    isVisible: boolean;
    mapRegion: Region;
    locations: RecyclingLocations[];
    selectedLocation: RecyclingLocations | null;
    posts: Post[];
    selectedPost: Post | null;
    onSelectPost: (post: Post) => void;
    selectedRadius: number;
    pendingRadius: number;
    radiusOptions: RadiusOption[];
    modalVisible: boolean;
    onSelectLocation: (
      location: RecyclingLocations
    ) => void;
    onClearSelection: () => void;
    onClose: () => void;
    onOpenDistanceFilter: () => void;
    onCloseDistanceFilter: () => void;
    onRadiusChange: (value: number) => void;
    onApplyDistanceFilter: () => void;
  }) {
    const { user } = useAuth();
    const API_URL = process.env.EXPO_PUBLIC_API_URL;

    function handleClose() {
        onClearSelection();
        onClose();
    }

    async function requestPickup(post: Post) {
      if (!user) {
        Alert.alert("Error", "You must be logged in.");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/pickup-requests/${post.post_id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              collectorId: user.user_id,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          Alert.alert("Request failed", data.message);
          return;
        }

        Alert.alert("Success", "Pickup request sent.");
      } catch (error) {
        console.error("Request pickup failed:", error);
        Alert.alert("Error", "Could not connect to the server.");
      }
    }
    return (
      <Modal
        visible={isVisible}
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={collectorStyles.fullScreenContainer}>
          <FullScreenMapView
            isVisible={isVisible}
            mapRegion={mapRegion}
            locations={locations}
            selectedLocation={selectedLocation}
            posts={posts}
            selectedPost={selectedPost}
            onSelectPost={onSelectPost}
            onSelectLocation={onSelectLocation}
            onClearSelection={onClearSelection}
          />
          <MapBackButton onPress={handleClose} />
  
          <Pressable
            style={collectorStyles.fullScreenRadiusButton}
            onPress={onOpenDistanceFilter}
          >
            <Text style={collectorStyles.filterButtonText}>
              Recycling distance
            </Text>
          </Pressable>
  
          <DistanceFilterPopup
            modalVisible={modalVisible}
            radiusOptions={radiusOptions}
            pendingRadius={pendingRadius}
            onOpen={onOpenDistanceFilter}
            onClose={onCloseDistanceFilter}
            onPendingRadiusChange={onRadiusChange}
            onApply={onApplyDistanceFilter}
          />
  
          {selectedPost ? (
            <PostCard post={selectedPost} onRequestPickup={requestPickup}/>
          ) : (
            <LocationCard location={selectedLocation} />
          )}

        </View>
      </Modal>
    );
  }
  
  function FullScreenMapView({
    isVisible,
    mapRegion,
    locations,
    selectedLocation,
    posts,
    selectedPost,
    onSelectPost,
    onSelectLocation,
    onClearSelection,
  }: {
    isVisible: boolean
    mapRegion: Region;
    locations: RecyclingLocations[];
    selectedLocation: RecyclingLocations | null;
    onSelectLocation: (location: RecyclingLocations) => void;
    posts: Post[];
    selectedPost: Post | null;
    onSelectPost: (post: Post) => void;
    onClearSelection: () => void;
  }) {
    const fullMapRef = useRef<MapView | null>(null);
    const markerPressed = useRef(false);
    const {handleMarkerPress, handleMapPress, markMarkerPressed} = useMapPressHandlers(onSelectLocation, onClearSelection);
    const handlePostPress = (post: Post) => {
      markMarkerPressed(); 
      onSelectPost(post);
      fullMapRef.current?.animateToRegion(
        {
          latitude: Number(post.pickup_location.latitude),
          longitude: Number(post.pickup_location.longitude),
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        500
      );
    };

    useEffect(() => {
      if (!isVisible || !selectedLocation) {
        return;
      }
      setTimeout(() => {
        fullMapRef.current?.animateToRegion(
          {
            latitude: Number(selectedLocation.latitude),
            longitude: Number(selectedLocation.longitude),
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          },
          500
        );
      }, 100);

  
     
      if (locations.length > 0) {
        const coordinates = locations.map((location) => ({
          latitude: Number(location.latitude),
          longitude: Number(location.longitude),
        }));
    
        fullMapRef.current?.fitToCoordinates(coordinates, {
          edgePadding: {
            top: 100,
            right: 50,
            bottom: 300,
            left: 50,
          },
          animated: true,
        });
      }
    }, [isVisible, selectedLocation, locations]);

    // function handleMarkerPress(location: RecyclingLocations) {
    //     markerPressed.current = true;
    //     onSelectLocation(location);
    // }
      
    // function handleMapPress() {
    //     // setTimeout(() => {
    //     //     if (markerPressed.current) {
    //     //         markerPressed.current = false;
    //     //         return;
    //     //     }
        
    //     //     onClearSelection();
    //     // }, 100);
    //     if(markerPressed.current) {
    //         markerPressed.current = false;
    //         return;
    //     }
    //     onClearSelection();
    // }
    
    return (
      <MapView
        // onMarkerPress={(event) => {
        //     const markerId = event.nativeEvent.id;
        
        //     const location = locations.find(
        //     (item) =>
        //         String(item.recycling_location_id) === markerId
        //     );
        
        //     if (location) {
        //         handleMarkerPress(location);
        //     }
        // }}
      
        // onMarkerPress={handleMarkerPress}
        ref={fullMapRef}
        style={collectorStyles.map}
        initialRegion={mapRegion}
        showsUserLocation={true}
        onPress={handleMapPress}
        // onPress={onClearSelection}
      >
        <RecyclingpMarkers
          locations={locations}
          selectedLocation={selectedLocation}
          onSelectLocation={handleMarkerPress}
          showSelectedCallout={true}
        />

        <PostMarkers
          posts={posts}
          selectedPost={selectedPost}
          onSelectPost={handlePostPress}
        />

      </MapView>
    );
  }
  function MapBackButton({
    onPress,
  }: {
    onPress: () => void;
  }) {
    return (
      <Pressable
        style={collectorStyles.backButton}
        onPress={onPress}
      >
        <Text style={collectorStyles.backButtonText}>
          ‹
        </Text>
      </Pressable>
    );
  }
function LocationCard({
    location,
  }: {
    location: RecyclingLocations | null;
  }) {
    return (
      <View style={collectorStyles.locationCard}>
        <Text style={collectorStyles.locationTitle}>
          {location?.facility_name ?? "Select a location"}
        </Text>
  
        {location && (
          <Text style={collectorStyles.locationAddress}>
            {location.recycle_address},{" "}
            {location.city}
          </Text>
        )}
  
        <DirectionsButton location={location} />
      </View>
    );
  }

  function PostCard({post, onRequestPickup,}: {post: Post | null;  onRequestPickup: (post: Post) => void;}) {
    if (!post) {
      return null;
    }

    return (
      <View style={collectorStyles.postLocationCard}>
        <Text style={collectorStyles.locationTitle}> Pickup Post </Text>

        <Text style={collectorStyles.postText}>
          {post.pickup_location.address_line},{" "}
          {post.pickup_location.city},{" "}
          {post.pickup_location.zip_code}
        </Text>

        <Text style={collectorStyles.postText} > Price: ${post.price}</Text>
        <Text style={collectorStyles.postText} >{"\n"+post.description}</Text>
        <Text style={collectorStyles.postText}>Notes: {post.pickup_notes}</Text>
        <Text style={collectorStyles.postText}>{"\nPickup times"}</Text>
        {post.time_slots?.map((slot, index) => {
          const day = days.find(
            (day) => day.value === Number(slot.day_of_week)
          );

          return (
            <Text key={index} style={collectorStyles.postText}>
              {day?.label}:{" "}
              {formatTime(slot.start_time)} to {formatTime(slot.end_time)}
            </Text>
          );
        })}

        <PostDisplay post={post}/>
        
        <View style={customerStyles.PostTextBody}>
          <Button 
            title="Request Pickup"
            onPress={() => onRequestPickup(post)}
          />
        </View>
      </View>
    );
  }
  
  function DirectionsButton({
    location,
  }: {
    location: RecyclingLocations | null;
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
  
  
  function PostDisplay({ post }: { post: Post }) {
    const [imageIndex, setImageIndex] = useState(0);
  
    const photos = post.photos ?? [];
  
    function showPreviousImage() {
      setImageIndex((currentIndex) =>
        currentIndex === 0 ? photos.length - 1 : currentIndex - 1
      );
    }
  
    function showNextImage() {
      setImageIndex((currentIndex) =>
        currentIndex === photos.length - 1 ? 0 : currentIndex + 1
      );
    }
  
    if (photos.length === 0) {
      return (
        <View style={customerStyles.ImageSection}>
          <Text>No image available</Text>
        </View>
      );
    }
  
    return (
      <View style={customerStyles.ImageSection}>
        <Image
          style={customerStyles.PostImage}
          source={{ uri: photos[imageIndex] }}
          resizeMode="cover"
        />
  
        {photos.length > 1 && (
          <>
            <Pressable
              style={[customerStyles.Arrow, customerStyles.LeftArrow]}
              onPress={showPreviousImage}
            >
              <Text style={customerStyles.ArrowText}>‹</Text>
            </Pressable>
  
            <Pressable
              style={[customerStyles.Arrow, customerStyles.RightArrow]}
              onPress={showNextImage}
            >
              <Text style={customerStyles.ArrowText}>›</Text>
            </Pressable>
  
            <View style={customerStyles.Dots}>
              {photos.map((_, index) => (
                <View
                  key={index}
                  style={[
                    customerStyles.Dot,
                    index === imageIndex && customerStyles.ActiveDot,
                  ]}
                />
              ))}
            </View>
          </>
        )}
  
        <View style={customerStyles.InstructionBubble}>
          <Text style={customerStyles.InstructionText}>
            {post.delivery_instruction}
          </Text>
        </View>
      </View>
    );
  }