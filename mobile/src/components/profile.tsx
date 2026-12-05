import { Image } from "expo-image";
import {styles} from "../hooks/styles"
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable } from "react-native";
import { useAuth } from "@/contexts/AuthContext";



export function Profile() {
  const router = useRouter();
  const {user} = useAuth();
  
  return (
    <Pressable
      onPress={() => {
        console.log("Profile pressed");
        router.push({
          pathname: "/edit-profile",
        });
      }}
    >
      <Image style={styles.profileImage}
          source={
            user?.profile_photo ? 
            {uri: user.profile_photo}
            : require("../../assets/images/default-profile.jpg")
          }
          contentFit="cover"
          accessibilityLabel="Profile photo"
        />
    </Pressable>
  );
}