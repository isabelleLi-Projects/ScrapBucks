import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import {Alert, Button, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View} from "react-native";
import { useState, useEffect, useRef, useCallback } from "react";
import { styles } from "../../hooks/styles";
import { Profile } from "../../components/profile";
import { distanceInMiles } from "../../utils/radiusCalc"  
import { RecyclingLocations, RadiusOption } from "../../../../shared/types/recyclingLocations";
import * as Location from "expo-location";
import { DEFAULT_REGION, DEFAULT_RADIUS_MILES, radiusOptions } from "../../../constants";
import { RecyclingpMarkers, PostMarkers } from "../../components/map-markers";
import { DistanceFilter, DistanceFilterPopup } from "../../components/distance-filter";
import {FullMap} from "../../components/full-map";
import { useMapPressHandlers } from "@/hooks/use-map-press-handlers";
import { Post } from "../../../../shared/types/post";
import { collectorStyles } from "@/styles/collector-styles";
import { useFocusEffect } from "expo-router";
import { PostCard } from "@/components/collector-post-card";
import { useAuth } from "@/contexts/AuthContext";
import { ViewTabs } from "@/components/view-tabs";
import { DirectionsButton } from "@/components/directions-button";



const API_URL = process.env.EXPO_PUBLIC_API_URL;


export default function CollectorView() {
  const { user } = useAuth();

  const loadPosts = useCallback(async () => {
    try {
      const url = `${API_URL}/api/posts/active`;

      console.log("Fetching:", url);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch posts");
      }

      const postsFromServer: Post[] = await response.json();

      console.log("Posts loaded:", postsFromServer);

      setPosts(postsFromServer);
    } catch (error) {
      console.error("Error loading posts:", error);
    }
  }, []);

  

  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, [loadPosts])
  );

  const [locations, setLocations] = useState<RecyclingLocations[]>([])
  const mapRef = useRef<MapView | null>(null);
  const [visibleLocations, setVisibleLocations] = useState<RecyclingLocations[]>([])
  const [userRegion, setUserRegion] = useState<Region | null>(null);
  const [hasLocationPermission, setHasLocationPermission] = useState<boolean | null>(null);
  
  const [selectedRadius, setSelectedRadius] = useState(DEFAULT_RADIUS_MILES); 
  const [distanceModalVisible, setDistanceModalVisible] = useState(false);
  const [pendingRadius, setPendingRadius] = useState(selectedRadius);
  const locationLabel = hasLocationPermission === true ? "your location" : "bakersfield default area";

  const [isMapFullScreen, setMapFullScreen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<RecyclingLocations | null>(null);
  const routeStart = userRegion ?? DEFAULT_REGION;

  const [currentMapRegion, setCurrentMapRegion] = useState<Region>(DEFAULT_REGION);

  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  
  const handlePostMarkerPress = useCallback((post: Post) => {
    console.log("Selected post:", post);
    setSelectedPost(post);
    setSelectedLocation(null);
  
    mapRef.current?.animateToRegion({
      latitude: post.pickup_location.latitude,
      longitude: post.pickup_location.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  }, []);
  const clearMapSelection = useCallback(() => {setSelectedLocation(null); setSelectedPost(null);}, []);
  const handleLocationSelect = (location: RecyclingLocations) => {setSelectedLocation(location); setSelectedPost(null);};
  //const handlePostSelect = (post: Post) => {setSelectedPost(post); setSelectedLocation(null);};

  const [acceptedPickups, setAcceptedPickups] = useState<Post[]>([]);
  const [pendingPickups, setPendingPickups] = useState<Post[]>([]);

 
  
  useEffect(() =>{

    async function fetchLocations() {
      try {
        const url = `${API_URL}/recycling-locations`;
        console.log("Fetching:", url);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const recycleLocationsData: RecyclingLocations[] = await response.json();
        
        setLocations(recycleLocationsData);
        setVisibleLocations(recycleLocationsData);
      }catch(error) {
        console.error("Failed to fetch recycling locations: ", error);
      }
    }
    fetchLocations();
  }, []);

  async function markPickedUp(postId: number) {
    if (!user) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/posts/${postId}/picked-up`,
        {
          method: "PATCH",
          headers: {"Content-Type": "application/json",},
          body: JSON.stringify({
            driverId: user.user_id,
          }),
        },
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message);
      }

      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.post_id === postId
            ? {...post, pickup_status: "pickup_completed",}
            : post
        )
      );
      // Remove it from the accepted list immediately
      setAcceptedPickups((currentPickups) =>
      currentPickups.filter((post) => post.post_id !== postId)
    );
    } catch (error) {
      console.error("Error marking post as picked up:", error);
      Alert.alert("Error", "Could not mark post as picked up.");
    }
  }

  
  useEffect(() => {
    async function getUserLocation() {
      try {
      
        const servicesEnabled = await Location.hasServicesEnabledAsync();

        if (!servicesEnabled) {
          console.warn("Location services are disabled on the device.");
          setUserRegion(DEFAULT_REGION);
          setHasLocationPermission(false);
          return;
        }

        const { status } = await Location.requestForegroundPermissionsAsync(); // phone's popup for location
        if (status === "granted"){
          setHasLocationPermission(true); 
        }
        if (status !== "granted"){
          console.log("Location permission denied");
          setUserRegion(DEFAULT_REGION);
          setHasLocationPermission(false);
          return; 
        }
        const userLocation = await Location.getCurrentPositionAsync({accuracy : Location.Accuracy.Low})

        // rerender the userLocation
        setUserRegion({
          latitude: userLocation.coords.latitude, 
          longitude: userLocation.coords.longitude,
          latitudeDelta: 0.05, // vertical zoom level ~3.5 miles 
          longitudeDelta: 0.05 // horizontal zoom level ~3.5 miles 
        });
        
        } catch (error) {
        console.warn("Could not get current location:", error);
        setUserRegion(DEFAULT_REGION);
        setHasLocationPermission(false);
      }
    }
    getUserLocation();
  }, []);

  useEffect(() =>  {
    if (!userRegion || locations.length === 0) {
      return;
    }
    showNearbyLocations(DEFAULT_RADIUS_MILES);
  }, [userRegion, locations])


  useEffect(() => {
    console.log("Selected location:", selectedLocation);
  }, [selectedLocation]);
  useEffect(() => {
    console.log("Selected post:", selectedPost);
  }, [selectedPost]);

  const userId = user?.user_id;

const fetchAcceptedPickups = useCallback(async () => {
  if (!userId) {
    return;
  }

  try {
    const url = `${API_URL}/api/pickup-requests/accepted/${userId}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Failed to fetch accepted pickups");
    }

    const data: Post[] = await response.json();

    console.log("Accepted pickups response:", data);

    const accepted = data.filter(
      (post) => post.pickup_status === "driver_accepted"
    );

    setAcceptedPickups(accepted);
  } catch (error) {
    console.error("Accepted pickups error:", error);
    setAcceptedPickups([]);
  }
}, [userId]);

useEffect(() => {
  fetchAcceptedPickups();
}, [fetchAcceptedPickups]);


  
  const fetchPendingPickups = useCallback(async () => {
    if (!user?.user_id) {
      return;
    }
    try {
      const url = `${API_URL}/api/pickup-requests/pending/${userId}`
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch pending pickups");
      }
  
      const data: Post[] = await response.json();
  
      const pending = data.filter(
        (post) => post.pickup_status === "finding_driver"
      );
      setPendingPickups(pending);
  
    } catch (error) {
      console.error("Pending pickups error:", error);
      setPendingPickups([]);
    }
  },[userId])

  useEffect(() => {
    fetchPendingPickups();
  }, [fetchPendingPickups]);

  function fitByLocations(locationToFit: RecyclingLocations[]) {
    
    const coordinates = locationToFit.map((location) => ({
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
    }))
    .filter((coordinate) => 
      Number.isFinite(coordinate.latitude) && Number.isFinite(coordinate.longitude),
    )
    if (coordinates.length === 0) {
      return;
    }
    if (coordinates.length === 1) {
      mapRef.current?.animateToRegion(
        {
          latitude: coordinates[0].latitude,
          longitude: coordinates[0].longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        500, // allows 500ms to zoom
      );
    }else {
      mapRef.current?.fitToCoordinates(coordinates, {
          edgePadding: {
            // clips the markers that sit right on the edge of the rectangle
            top: 40,
            bottom: 40,
            right: 40,
            left: 40,
          },
          animated: true,
        }
      )
    }
  }
  function showNearbyLocations(radiusMiles: number) {
    const searchCenter = userRegion ?? DEFAULT_REGION;
    const nearbyLocations = locations.filter((location) => {
      const distance = distanceInMiles(
        searchCenter.latitude,
        searchCenter.longitude,
        Number(location.latitude), //Recycling Locations's latitude
        Number(location.longitude), //Recycling Locations's longitude
      );
      return distance <= radiusMiles;
    });
    setVisibleLocations(nearbyLocations);
    fitByLocations(nearbyLocations);
  }
  
  return (
    <View style={styles.container}>
      <Profile />

      <Text style={collectorStyles.title}>
        Collector
      </Text>
      <ScrollView showsVerticalScrollIndicator={false}>

      <DistanceFilter
        pendingRadius={pendingRadius}
        radiusOptions={radiusOptions}
        modalVisible={distanceModalVisible}
        onOpen={() => {
          setPendingRadius(selectedRadius);
          setDistanceModalVisible(true);
        }}
        onClose={() => setDistanceModalVisible(false)}
        onPendingRadiusChange={setPendingRadius}
        onApply={() => {
          setSelectedRadius(pendingRadius);
          setDistanceModalVisible(false);
          showNearbyLocations(pendingRadius);
        }}
      />
      <DistanceFilterPopup
        modalVisible={distanceModalVisible}
        radiusOptions={radiusOptions}
        onOpen={() => setDistanceModalVisible(true)}
        onClose={() => setDistanceModalVisible(false)}
        pendingRadius={pendingRadius}
        onPendingRadiusChange={setPendingRadius}
        onApply={() => {
          setSelectedRadius(pendingRadius);
          setDistanceModalVisible(false);
          showNearbyLocations(pendingRadius);
        }}
      />

      <SmallViewMap
        mapRef={mapRef}
        locations={visibleLocations}
        selectedLocation = {selectedLocation}
        mapRegion={currentMapRegion}
        posts={posts}
        selectedPost={selectedPost}
        onSelectPost={handlePostMarkerPress}
        onSelectLocation={setSelectedLocation}
        onRegionChangeComplete={setCurrentMapRegion}
        onClearSelection={() => setSelectedLocation(null)}
        onOpenFullScreen={() => setMapFullScreen(true)}
      />

      <FullMap
        isVisible={isMapFullScreen}
        mapRegion={currentMapRegion}
        locations={visibleLocations}
        selectedLocation={selectedLocation}
        posts={posts}
        selectedPost={selectedPost}
        selectedRadius={selectedRadius}
        pendingRadius={pendingRadius}
        radiusOptions={radiusOptions}
        modalVisible={distanceModalVisible}
        onSelectLocation={handleLocationSelect}
        onSelectPost={handlePostMarkerPress}
        onClearSelection={clearMapSelection} 
        onClose={() => setMapFullScreen(false)}
        onOpenDistanceFilter={() => {
          setPendingRadius(selectedRadius);
          setDistanceModalVisible(true);
        }}
        onCloseDistanceFilter={() =>
          setDistanceModalVisible(false)
        }
        onRadiusChange={setPendingRadius}
        onApplyDistanceFilter={() => {
          setSelectedRadius(pendingRadius);
          setDistanceModalVisible(false);
          showNearbyLocations(pendingRadius);
          
        }}
        onPickupRequested={fetchPendingPickups}
        
      />
       
       <Text style={collectorStyles.title}>
        Requested Pickups
      </Text>
      <PendingPickupList pendingPickups={pendingPickups}/>

      <Text style={collectorStyles.title}>
        Accepted Pickups
      </Text>
      <AcceptedPickupList acceptedPickups={acceptedPickups} onMarkPickedUp={markPickedUp}/>
    </ScrollView>
    <ViewTabs />
    </View>
  );
}






function SmallViewMap({
  mapRef,
  locations,
  selectedLocation,
  mapRegion,
  posts,
  selectedPost,
  onSelectPost,
  onSelectLocation,
  onRegionChangeComplete,
  onClearSelection,
  onOpenFullScreen,
}: {
  mapRef: React.RefObject<MapView | null>;
  locations: RecyclingLocations[];
  selectedLocation: RecyclingLocations | null;
  posts: Post[];
  selectedPost: Post | null;
  onSelectPost: (post: Post) => void;
  mapRegion: Region;
  onSelectLocation: (
    location: RecyclingLocations
  ) => void;
  onClearSelection: () => void;
  onRegionChangeComplete: (region: Region) => void;
  onOpenFullScreen: () => void;
}) {
  const {
    handleMarkerPress,
    handleMapPress,
  } = useMapPressHandlers(
    onSelectLocation,
    onClearSelection
  );
  return (
    <View style={collectorStyles.mapFrame}>
      <MapView
        ref={mapRef}
        style={collectorStyles.map}
        initialRegion={mapRegion}
        // onMarkerPress={(event) => {
        //   const { latitude, longitude } = event.nativeEvent.coordinate;

        //   // Find the location closest to where the user tapped
        //   const tappedLocation = locations.reduce<RecyclingLocations | null>(
        //     (closest, location) => {
        //       if (!closest) {
        //         return location;
        //       }

        //       const closestDistance = distanceInMiles(
        //         latitude,
        //         longitude,
        //         Number(closest.latitude),
        //         Number(closest.longitude)
        //       );

        //       const currentDistance = distanceInMiles(
        //         latitude,
        //         longitude,
        //         Number(location.latitude),
        //         Number(location.longitude)
        //       );

        //       return currentDistance < closestDistance ? location : closest;
        //     },
        //     null
        //   );

        //   if (!tappedLocation) {
        //     return;
        //   }

        //   const tappedId =
        //     tappedLocation.recycling_location_id ??
        //     tappedLocation.calrecycle_id;

        //   const overlappingLocationExists = locations.some((location) => {
        //     const locationId =
        //       location.recycling_location_id ?? location.calrecycle_id;

        //     // Ignore the marker that was tapped
        //     if (String(locationId) === String(tappedId)) {
        //       return false;
        //     }

        //     const distance = distanceInMiles(
        //       Number(tappedLocation.latitude),
        //       Number(tappedLocation.longitude),
        //       Number(location.latitude),
        //       Number(location.longitude)
        //     );

        //     // Adjust this value if necessary
        //     return distance < 10;
        //   });

        //   if (overlappingLocationExists) {
        //     // Zoom only; do not select a location
        //     mapRef.current?.animateToRegion(
        //       {
        //         latitude,
        //         longitude,
        //         latitudeDelta: Math.max(mapRegion.latitudeDelta * 0.35, 0.001),
        //         longitudeDelta: Math.max(mapRegion.longitudeDelta * 0.35, 0.001),
        //       },
        //       500
        //     );

        //     return;
        //   }

        //   // The marker is separated now, so it can be selected
        //   handleMarkerPress(tappedLocation);
        // }}
        onMarkerPress={(event) => {
          const { latitude, longitude } = event.nativeEvent.coordinate;
        
          mapRef.current?.animateToRegion(
            {
              latitude,
              longitude,
              latitudeDelta: Math.max(mapRegion.latitudeDelta * 0.35, 0.001),
              longitudeDelta: Math.max(mapRegion.longitudeDelta * 0.35, 0.001),
            },
            500
          );
        
          const location = locations.reduce<RecyclingLocations | null>(
            (closest, currentLocation) => {
              if (!closest) {
                return currentLocation;
              }
        
              const closestDistance = distanceInMiles(
                latitude,
                longitude,
                Number(closest.latitude),
                Number(closest.longitude)
              );
        
              const currentDistance = distanceInMiles(
                latitude,
                longitude,
                Number(currentLocation.latitude),
                Number(currentLocation.longitude)
              );
        
              return currentDistance < closestDistance
                ? currentLocation
                : closest;
            },
            null
          );
        
          if (location) {
            handleMarkerPress(location);
          }
        }}
        onRegionChangeComplete={onRegionChangeComplete}
        showsUserLocation={true}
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
          onSelectPost={onSelectPost}
        />
      </MapView>

      

    
      <Pressable
        style={collectorStyles.fullScreenButton}
        onPress={onOpenFullScreen}
      >
        <Text style={collectorStyles.fullScreenButtonText}>
          ⛶
        </Text>
      </Pressable>

    </View>
  );
}






function Pickup() {
  return (
    <View style={collectorStyles.pickup}> 
        <Text>Pickup information</Text>
    </View>
  );
}

function AcceptedPickupList({
  acceptedPickups,
  onMarkPickedUp,
}: {
  acceptedPickups: Post[];
  onMarkPickedUp: (postId: number) => void;
}) {
  return (
    <View style={collectorStyles.pickupFrame}>
      <ScrollView>
        {acceptedPickups.map((post, index) => (
          <PostCard
            key={post.post_id}
            post={post}
            isCollectorView={true}
            postNumber={index + 1}
            onMarkPickedUp={onMarkPickedUp}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function PendingPickupList({
  pendingPickups,
}: {
  pendingPickups: Post[];
}) {
  return (
    <View style={collectorStyles.pickupFrame}>
      <ScrollView>
        {pendingPickups.map((post, index) => (
          <><PostCard
            key={post.post_id}
            post={post}
            isCollectorView={true}
            postNumber={index + 1} />
            {/* <DirectionsButton
              location={post.pickup_location} 
            /> */}
        </>
             ))}
      </ScrollView>
    </View>
  );
}


