import { uploadImage } from "@/utils/cloudinary";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import * as ImagePicker from 'expo-image-picker';
import { Pressable, StyleSheet, View, Text, TextInput, TouchableWithoutFeedback, Keyboard, ActivityIndicator, Alert } from "react-native";
import { Image } from "expo-image";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function EditProfile() {
    const router = useRouter();
    const {user, updateUser, signOut} = useAuth();

    const [displayName, setDisplayName] = useState(user?.display_name ?? "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isOpeningPicker, setIsOpeningPicker] = useState(false);
    const [saving, setSaving] = useState(false);

    const hasUnsavedChanges =
    displayName !== (user?.display_name ?? "") ||
    email !== (user?.email ?? "") ||
    selectedImage !== null;

    const imageSource = selectedImage ? {uri: selectedImage}
        : user?.profile_photo
            ? {uri: user.profile_photo}
            : require("../../assets/images/default-profile.jpg");

    async function chooseImage() {
      if (isOpeningPicker) return;
      setIsOpeningPicker(true);
      try{
        const image = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });
        // set the new image
        if (!image.canceled) {
            setSelectedImage(image.assets[0].uri)
        }
      }finally{
        setIsOpeningPicker(false);
      }
    }

    async function saveProfile() {
        if (!user) return;
        try {
            setSaving(true);
            let profilePhoto = user.profile_photo;

            if (selectedImage) {
                const uploadedPhoto = await uploadImage(selectedImage); // cloudinary upload
                profilePhoto = uploadedPhoto.url; // profilePhoto is stored on cloudinary
            }

            const response = await fetch(`${API_URL}/api/users/${user.user_id}/profile`, 
            {
                method: "PATCH",
                headers: {"Content-Type": "application/json",},
                body: JSON.stringify({
                    display_name: displayName.trim(),
                    email: email.trim(),
                    profile_photo: profilePhoto,
                }),
            });
            if (!response.ok) {
                throw new Error("Failed to update profile");
            }
            updateUser({
                ...user,
                display_name: displayName,
                email: email,
                profile_photo: profilePhoto,
            });

            router.back();
        } catch (error) {
            console.error(error);
        } finally {
            setSaving(false);
        }
    }
    async function logout() {
      await signOut();
      router.replace("/login")
    }
    
    async function handleLogout() {
      if (!hasUnsavedChanges) {
        logout();
        return;
      }
      Alert.alert(
        "Unsaved changes", // title
        "Are you sure you want to log out?", // message
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Log out",
            style:"destructive",
            onPress: () => {
              logout();
            },
          },
        ]
      );
    }


    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAwareScrollView>
          <View style={editProfileStyles.Screen}>
              <View style={editProfileStyles.Header}>
              <Pressable onPress={() => router.back()}>
                  <Text style={editProfileStyles.BackButton}>← Back</Text>
              </Pressable>
          
              <Text style={editProfileStyles.HeaderText}>Edit profile</Text>
          
              <Pressable 
                onPress={() => { 
                  console.log('Save pressed'); 
                  saveProfile(); 
                }} 
                disabled={saving}
              >
                <Text style={editProfileStyles.SaveText}>
                  {saving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
              </View>
          
              <View style={editProfileStyles.PhotoSection}>
                <Image
                      source={imageSource}
                      style={editProfileStyles.ProfileImage}
                      contentFit="cover"
                />
              </View>
              
              {/* <Pressable
                onPress={chooseImage}
                style={editProfileStyles.PhotoSection}
              >
                <View style={editProfileStyles.CameraButton}>
                    <Text style={editProfileStyles.CameraText}>📷</Text>
                </View>
              </Pressable> */}
          
              <Pressable
                onPress={chooseImage}
                disabled={isOpeningPicker}
                style={[
                  editProfileStyles.ChangePhotoButton,
                  isOpeningPicker && { opacity: 0.6 },
                ]}
              >
                {isOpeningPicker ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : (
                  <Text style={editProfileStyles.ChangePhotoText}>Change photo</Text>
                )}
              </Pressable>
          
              <View style={editProfileStyles.Form}>
                <Text style={editProfileStyles.Label}>Display name</Text>
          
                <TextInput
                    value={displayName}
                    onChangeText={setDisplayName}
                    style={editProfileStyles.Input}
                />
          
                <Text style={editProfileStyles.Label}>Email</Text>
          
                <TextInput
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={editProfileStyles.Input}
                />
              </View>
              <Pressable
                onPress={handleLogout}
              >
                <Text style={editProfileStyles.LogOutText}>
                    Log Out
                </Text>
              </Pressable>
          </View>
        </KeyboardAwareScrollView>
      </TouchableWithoutFeedback>
    );
    
}

const editProfileStyles = StyleSheet.create({
    Screen: {
      flex: 1,
      backgroundColor: "#FFFFF",
      paddingHorizontal: 30,
    },
  
    Header: {
      height: 200,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      color: '#100b12'
    },
  
    BackButton: {
      fontSize: 15,
      lineHeight: 50,
      marginHorizontal: 0,
      fontWeight: "400",
      borderRadius: 24,
      color: "#100b12",
      
    },
  
    HeaderText: {
      fontSize: 25,
      fontWeight: "500",
      color: "#29445C",
    },
  
    SaveText: {
      fontSize: 15,
      fontWeight: "500",
      color: "#100b12",
    },
  
    PhotoSection: {
      alignSelf: "center",
      position: "sticky",
    },
  
    ProfileImage: {
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: "#D9E1E8",
      borderWidth: 4,
      borderColor: "#FFFFFF",
    },
  
    // CameraButton: {
    //   position: "absolute",
    //   right: -70,
    //   bottom: 2,
    //   width: 42,
    //   height: 42,
    //   borderRadius: 21,
    //   alignItems: "center",
    //   justifyContent: "center",
    //   backgroundColor: "#FFF4C2",
    //   borderWidth: 2,
    //   borderColor: "#FFFFFF",
    //   elevation: 3,
    // },
  
    // CameraText: {
    //   fontSize: 19,
    // },
  
    ChangePhotoButton: {
      alignSelf: "center",
      marginTop: 18,
      paddingVertical: 10,
      paddingHorizontal: 22,
      borderRadius: 22,
      backgroundColor: "#FFF4C2",
      shadowColor: "#29445C",
      shadowOpacity: 0.12,
      shadowRadius: 4,
      elevation: 2,
    },
  
    ChangePhotoText: {
      fontSize: 16,
      fontWeight: "700",
      color: "#29445C",
    },
  LogOutText: {
      marginTop: 70,
      alignSelf: "center",
      fontSize: 20,
      fontWeight: "800",
      color: "#29445C",
    },
  
    Form: {
      marginTop: 45,
    },
  
    Label: {
      marginTop: 30,
      marginBottom: 7,
      fontSize: 17,
      fontWeight: "700",
      color: "#29445C",
    },
  
    Input: {
      height: 50,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: "#D9D9D9",
      fontSize: 17,
      color: "#29445C",
      shadowColor: "#29445C",
      shadowOpacity: 0.08,
      shadowRadius: 5,
      elevation: 2,
    },
  });


