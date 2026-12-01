import { View, Text, Pressable, Button, ScrollView } from "react-native";
import { days, formatTime, Post } from "../../../shared/types/post";
import { collectorStyles } from "@/styles/collector-styles";
import { customerStyles } from "@/styles/customer-styles";
import { cloneElement, useState } from "react";
import { Image } from "react-native";
import { DirectionsButton } from "./directions-button";

type PostCardProps = {
    post: Post | null;
    onRequestPickup?: (post: Post) => void;
    onMarkPickedUp?: (postId: number) => void;
    isCollectorView?: boolean
    postNumber?: number;
    selectedPost?: Post | null;
};

export function PostCard({
    post,
    onRequestPickup,
    onMarkPickedUp,
    isCollectorView,
    postNumber,
    selectedPost,
  }: PostCardProps) {
    if (!post) {
        return null;
    }

    console.log("Post card button check:", {
  postId: post.post_id,
  pickupStatus: post.pickup_status,
  isCollectorView,
  hasMarkFunction: !!onMarkPickedUp,
});
    const ContentWrapper = isCollectorView ? View : ScrollView;


    return (
    <View
        style={
          isCollectorView
            ? collectorStyles.pickupCards
            : collectorStyles.postLocationCard
        }
    >
       {!isCollectorView && (
            <Text style={collectorStyles.locationTitle}>Pickup Post </Text>
        )}

        {isCollectorView && (
            <Text style={collectorStyles.locationTitle}>Post #{postNumber} </Text>
        )}
        <ContentWrapper
          style={!isCollectorView ? { maxHeight: 400 } : undefined}
          contentContainerStyle={
            !isCollectorView ? { paddingBottom: 16 } : undefined
          }
          {...(!isCollectorView && {
            showsVerticalScrollIndicator: false,
          })}
        >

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

        {onRequestPickup && (
          <View style={collectorStyles.requestPickupBody}>
            <Button
              title="Request Pickup"
              onPress={() => onRequestPickup(post)}
            />
            <DirectionsButton location={post.pickup_location} />
          </View>
        )}

        {isCollectorView &&
          post.pickup_status === "driver_accepted" &&
          onMarkPickedUp && (
            <View style={collectorStyles.pickedUpButtonContainer}>
              <Button
                title="Mark as Picked Up"
                onPress={() => onMarkPickedUp(post.post_id)}
              />
              <DirectionsButton location={post.pickup_location} />
            </View>
          )}

        {isCollectorView &&
          post.pickup_status === "finding_driver" && (
            <DirectionsButton
              location={post.pickup_location}
            />
          )}

      </ContentWrapper>
        
      </View>
    );

    
  }
  export function PostDisplay({ post }: { post: Post }) {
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
  