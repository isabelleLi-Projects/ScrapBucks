import { useEffect, useState, useRef, useCallback } from "react";
import { StyleSheet, View, Image, Text, ScrollView, Pressable, Button, Modal, Alert } from "react-native";
import { styles } from "../../hooks/styles"
import { Profile } from "../../components/profile"
import { Post, PickupStatus, days, PickupRequest } from "../../../../shared/types/post";
import { Dropdown } from "react-native-element-dropdown";
import { useFocusEffect, useRouter } from "expo-router";
import { ViewTabs } from "../../components/view-tabs";
import { useAuth } from "@/contexts/AuthContext";
import { formatTime } from "../../../../shared/types/post";
import { customerStyles } from "@/styles/customer-styles";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
//const API_URL = "http://localhost:3000";
//const API_URL = "http://10.1.10.149:3000"; // get ip with ipconfig getifaddr en0
// const API_URL = "http://10.0.0.11:3000" // Isabelle's ip

export default function CustomerView() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.user_id; 
  console.log("Customer user ID:", userId);

  const [activeTab, setActiveTab] = useState<"current" | "archived">("current");
  const [posts, setPosts] = useState<Post[]>([]);
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  
  const loadPosts = useCallback(async () => {
  try {
    if (!userId) {return;}
    const url = `${API_URL}/api/posts/user/${userId}`;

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
}, [userId]);


  const loadRequests = useCallback(async () => {
    if (!userId) {
      return;
    }

    try {
      console.log("Loading requests for:", userId);
      const response = await fetch(`${API_URL}/api/pickup-requests/user/${userId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch pickup requests");
      }

      const requestsFromServer: PickupRequest[] = await response.json();

      console.log("Requests loaded:", requestsFromServer);
      setRequests(requestsFromServer);
    } catch (error) {
      console.error("Error loading pickup requests:", error);
    }
  }, [userId]);

useFocusEffect(
  useCallback(() => {
    loadPosts();
    loadRequests();
  }, [loadPosts, loadRequests])
);

  const currentPosts = posts.filter((post) => post.post_status !== "archived");
  const archivedPosts = posts.filter((post) => post.post_status === "archived");

  const postsToDisplay = activeTab === "current" ? currentPosts : archivedPosts;

  async function archivePost(postId: number) {
    try {
      const response = await fetch(
        `${API_URL}/api/posts/${postId}/archive`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        throw new Error("Could not archive post");
      }

      setPosts((currentPosts) =>
        currentPosts.map((post) => post.post_id === postId ? { ...post, post_status: "archived" } : post)
      );
    } catch (error) {
      console.error("Error archiving post:", error);
      Alert.alert("Error", "Could not archive post.");
    }
  }

  async function updateRequest(requestId: number, status: "accepted" | "declined") {
    try {
      const response = await fetch(`${API_URL}/api/pickup-requests/${requestId}/status`,
        {
          method: "PATCH",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update request");
      }

      setRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.request_id === requestId
            ? { ...request, request_status: status }
            : request
        )
      );

      if (status === "accepted") {
        await loadPosts();
      }
    } catch (error) {
      console.error("Error updating request:", error);
      Alert.alert("Error", "Could not update request.");
    }
  }

    return (
        <View style={styles.container}>
          <Profile/>
          <View style={customerStyles.TabRow}>
            <Text style={customerStyles.Header}>My Posts</Text>
            {/* tab for switching between current post and old posts */}
            <View style={customerStyles.TabContainer}>
              <Pressable
                style={[customerStyles.Tab, activeTab === "current" && customerStyles.ActiveCurrentTab,]}
                onPress={() => setActiveTab("current")}>
                <Text style={[ customerStyles.TabText,
                  activeTab === "current" && customerStyles.ActiveTabText,
                ]}>Current</Text>
              </Pressable>
              <Pressable
                style={[customerStyles.Tab, activeTab === "archived" && customerStyles.ActiveOldTab,]}
                onPress={() => setActiveTab("archived")}
              >
                <Text style={[ customerStyles.TabText,
                  activeTab === "archived" && customerStyles.ActiveTabText,
                ]}>Archived</Text>
              </Pressable>
            </View>
          </View>
            
          <ScrollView style={customerStyles.PostContainer} showsVerticalScrollIndicator={false}>
            {activeTab === "archived" && archivedPosts.length === 0 && (
              <View style={customerStyles.EmptyPostContainer}>
                <Text style={customerStyles.EmptyPostText}>You do not have any archived posts.</Text>
              </View>
            )}
            {activeTab === "current" && currentPosts.length === 0 ? (
              <View style={customerStyles.EmptyPostContainer}>
                <Text style={customerStyles.EmptyPostText}>You do not have a current post.</Text>
                <Button title="Create Post" onPress={() => router.push("/create-post")}/>
              </View>
            ) : (
              postsToDisplay.map((post) => (
                <PostDisplay key={post.post_id} 
                  post={post} requests={requests} 
                  onArchive={archivePost}
                  onUpdateRequest={updateRequest}/>
              ))
            )}
          </ScrollView>
          <ViewTabs />
        </View>
    );
}

function PostDisplay({post, requests, onArchive, onUpdateRequest}: {post: Post; requests: PickupRequest[]; onArchive: (postId: number) => void; 
    onUpdateRequest: (requestId: number, status: "accepted" | "declined") => void;}) {
  console.log("Post ID:", post.post_id, "Requests:",requests);
  const [imageIndex, setImageIndex] = useState(0);
  const router = useRouter();
  const requestsForPost = requests.filter((request) => request.post_id === post.post_id && request.request_status === "pending");
  
  function showPreviousImage() {
    setImageIndex((currentIndex) =>
      currentIndex === 0
        ? post.photos.length - 1
        : currentIndex - 1
    );
  }

  function showNextImage() {
    setImageIndex((currentIndex) =>
      currentIndex === post.photos.length - 1
        ? 0
        : currentIndex + 1
    );
  }

  const javascriptDay = new Date().getDay();
  const today = javascriptDay === 0 ? 7 : javascriptDay;
  const [selectedDay, setSelectedDay] = useState(today);
  const selectedTimeSlots = post.time_slots.filter((slot) => slot.day_of_week === selectedDay);
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <View style={customerStyles.PostFrame}>
      {post.post_status !== "archived" && (
        <>
          <Pressable style={customerStyles.moreButton}
            onPress={() => setMenuVisible((visible) => !visible)}
          >
            <Text style={customerStyles.moreText}>⋮</Text>
          </Pressable>

          {menuVisible && (
            <>
              <Pressable style={customerStyles.menuBackdrop} onPress={() => setMenuVisible(false)}/>
              <View style={customerStyles.menu}>
                <Pressable
                  style={customerStyles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    router.push({pathname: "/edit-post", params: {postId: String(post.post_id)},});
                  }}
                >
                  <Text>Edit post</Text>
                </Pressable>

                <Pressable
                  style={customerStyles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    onArchive(post.post_id);
                  }}
                >
                  <Text>Archive post</Text>
                </Pressable>
              </View>
            </>
          )}
        </>
      )}

      <View style={customerStyles.PostTextFrame}>
        <Text style={customerStyles.PostTextHeading}>
        Pickup information
        </Text>
        <ScrollView showsVerticalScrollIndicator={false}>

        {post.post_status === "active" && post.expires_at && (
          <Text style={customerStyles.PostTextBody}>
            Expires {formatExpiration(post.expires_at)}
          </Text>
        )}

        {post.post_status === "expired" && (
          <Text style={customerStyles.PostTextBody}>This post has expired</Text>
        )}

        <Text style={customerStyles.PostTextBody}>
          Price: ${post.price}
        </Text>
        <Text style={customerStyles.PostTextBody}>
          Description: {post.description}
        </Text>
        <Text style={customerStyles.PostTextBody}>
          {"\n"}Location: {post.pickup_location.address_line}, {post.pickup_location.city}
        </Text>
        <Text style={customerStyles.PostTextBody}>
          Pickup notes: {post.pickup_notes}
        </Text>

        <View style={customerStyles.TimeHeader}>
            <Text style={customerStyles.PostTextBody}>Pickup times:</Text>

            <Dropdown
              style={customerStyles.Dropdown}
              containerStyle={customerStyles.DropdownMenu}
              itemContainerStyle={customerStyles.DropdownItem}
              itemTextStyle={customerStyles.DropdownText}
              data={days}
              labelField="label"
              valueField="value"
              value={selectedDay}
              onChange={(item) => {setSelectedDay(item.value);}}
              placeholder="Select a day"
              maxHeight={200}
              selectedTextStyle={customerStyles.DropdownText}
              placeholderStyle={customerStyles.DropdownText}
            />
          </View>
          {selectedTimeSlots.length > 0 ? (selectedTimeSlots.map((slot, index) => (
              <Text key={index} style={customerStyles.PostTextBody}>
                {formatTime(slot.start_time)} -{" "}{formatTime(slot.end_time)}
              </Text>
            ))
          ) : (
            <Text style={customerStyles.PostTextBody}>
              No pickup times available.
            </Text>
          )}
        </ScrollView>
      </View>

      <View style={customerStyles.ImageSection}>
        <Image
          style={customerStyles.PostImage}
          source={{ uri: post.photos[imageIndex] }}
          resizeMode="cover"
        />

        {post.photos.length > 1 && (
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
              {post.photos.map((_, index) => (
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

      {post.post_status !== "archived" ? 
      (<ProgressTracker status={post.pickup_status} />) 
      : <Text style={customerStyles.PostTextBody}>{'\n'}This post is archived.</Text>}

      {requestsForPost.map((request) => (
        <View key={request.request_id} style={customerStyles.RequestNotification}>
          <Text style={customerStyles.RequestText}>
            {request.collector_name} requested this pickup.
          </Text>

          <Text style={customerStyles.RequestTime}>
            Requested{" "} {new Date(request.created_at).toLocaleString()}
          </Text>

          {request.request_status === "pending" && (
            <View style={customerStyles.RequestButtons}>
              <Pressable style={customerStyles.AcceptButton}
                onPress={() => onUpdateRequest(request.request_id, "accepted")}
              >
                <Text style={customerStyles.ButtonText}>Accept</Text>
              </Pressable>

              <Pressable
                style={customerStyles.RejectButton}
                onPress={() => onUpdateRequest(request.request_id, "declined")}
              >
                <Text style={customerStyles.ButtonText}>Reject</Text>
              </Pressable>
            </View>
          )}
        </View>
      ))}

      {post.pickup_status === "driver_accepted" && (
        <Text style={customerStyles.DriverMessage}>
          {post.driver_name ?? "Your driver"} is on their way.
        </Text>
      )}

      
    </View>
  );
}



function ProgressTracker({ status }: { status: PickupStatus }) {
  const steps = [
    { key: "finding_driver", label: "Finding driver" }, // index 0
    { key: "driver_accepted", label: "Driver accepted" }, // index 1
    { key: "pickup_completed", label: "Picked up" }, // index 2
  ];

  const currentStep = steps.findIndex((step) => step.key === status);

  return (
    <View style={customerStyles.ProgressTracker}>
      {steps.map((step, index) => {
        const isCompleted = index <= currentStep;
        const lineIsCompleted = index < currentStep;

        return (
          <View style={customerStyles.ProgressStep} key={step.key}>
            <View style={customerStyles.CircleAndLine}>
              <View style={[customerStyles.ProgressCircle, isCompleted && customerStyles.CompletedCircle]}>
                {isCompleted}
              </View>

              {index < steps.length - 1 && (
                <View style={[customerStyles.ProgressLine, lineIsCompleted && customerStyles.CompletedLine]}/>
              )}
            </View>

            <Text style={customerStyles.ProgressLabel}>
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function formatExpiration(dateValue: string) {
  const date = new Date(dateValue.replace(" ", "T"));

  return date.toLocaleString([], {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

