import { Tabs } from 'expo-router';
import React from 'react';
import { View, Platform, StyleSheet } from 'react-native';
// 1. Use MaterialCommunityIcons for better "Story" & "New Year" icons
import { MaterialCommunityIcons } from '@expo/vector-icons';
// 2. Import the font hook
import { useFonts, Poppins_500Medium, Poppins_700Bold } from '@expo-google-fonts/poppins';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  // Load fonts locally
  let [fontsLoaded] = useFonts({
    Poppins_500Medium,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  // Define colors for the glass effect
  const glassBackgroundColor = colorScheme === 'dark' 
    ? 'rgba(30, 30, 30, 0.85)'  // Dark mode glass
    : 'rgba(255, 255, 255, 0.85)'; // Light mode glass (Apple style)

  return (
  <Tabs
    screenOptions={{
      headerShown: false,
      tabBarButton: HapticTab,
      tabBarActiveTintColor: '#7c3aed',
      tabBarInactiveTintColor: '#9ca3af',
      
      // --- LIQUID GLASS STYLING ---
      tabBarStyle: {
        position: 'absolute',
        
        // UPDATE HERE: Changed from 25 to 50
        bottom: 50, 
        
        left: 10,
        right: 10,
        height: 60,
        backgroundColor: glassBackgroundColor,
        borderRadius: 35,
        borderTopWidth: 0,
        
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 15,
        elevation: 8,
        
        // Padding
        // Note: Since you moved it up to 50, you might want less padding 
        // on iOS because it is no longer touching the home indicator.
        // You can change '20' to '10' below if the icons look too high.
        paddingBottom: Platform.OS === 'ios' ? 20 : 10,
        paddingTop: 10,
        paddingVertical:20,
        paddingHorizontal:20,
      },
         
      // --- TEXT STYLING ---
      tabBarLabelStyle: {
        fontFamily: 'Poppins_500Medium',
        fontSize: 11,
        marginBottom: 0,
      },
    }}>
    {/* ... your Tabs.Screens remain the same ... */}
    <Tabs.Screen
        name="index"
        options={{
          title: 'AI Story',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "auto-fix" : "auto-fix"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />
      
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Happy New Year',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
              name={focused ? "party-popper" : "party-popper"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />
  </Tabs>
);
}