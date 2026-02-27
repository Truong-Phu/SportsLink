import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import HomeScreen from "../screens/Home/HomeScreen";
import PlayerDetailScreen from "../screens/Home/PlayerDetailScreen"; 

const Stack = createStackNavigator();

export default function ExploreStack() {
  return (
      <Stack.Navigator>
        <Stack.Screen
          name="HomeScreen"
          component={HomeScreen}
          options={{ title: "Trang chủ", headerShown: false }} 
        />
        <Stack.Screen
          name="PlayerDetail"
          component={PlayerDetailScreen}
          options={{ title: "Chi tiết người chơi" }}
        />
      </Stack.Navigator>
    );
}