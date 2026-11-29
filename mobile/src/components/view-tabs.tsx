import { Pressable, Text, View, StyleSheet } from "react-native";
import { usePathname, useRouter } from "expo-router";

export function ViewTabs() {
  const router = useRouter();
  const pathname = usePathname();

  const isCustomer = pathname.includes("customer_view");

  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.tab, isCustomer && styles.selectedTab]}
        onPress={() => router.replace("/customer_view")}
      >
        <Text style={styles.text}>Customer</Text>
      </Pressable>

      <Pressable
        style={[styles.tab, !isCustomer && styles.selectedTab]}
        onPress={() => router.replace("/collector_view")}
      >
        <Text style={styles.text}>Collector</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginVertical: 12,
    borderRadius: 10,
    backgroundColor: "#E5E5E5",
    padding: 4,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 8,
  },
  selectedTab: {
    backgroundColor: "#FFFFFF",
  },
  text: {
    fontWeight: "600",
  },
});