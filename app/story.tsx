import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  Animated,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
// 1. Import Stack to customize the Header
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_700Bold } from '@expo-google-fonts/poppins';

// 2. Define Types matching your Backend Response
type StoryLine = {
  text: string;
  prompt: string; 
};

// YOUR SPECIFIC API CONFIGURATION
const API_KEY = process.env.Image_Api_Key || "AIzaSyBcS_2GpHl9FHVAZUpkndHcSMzOXAPlkb8";
const WORKER_URL = process.env.IMAGE_URL || "https://ai-image.abineshabin002.workers.dev/";

const Story = () => {
  const router = useRouter();
  const { story } = useLocalSearchParams();
  
  // 3. Load Fonts
  let [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_700Bold,
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  
  // STORE ALL IMAGES HERE: { 0: "base64...", 1: "base64..." }
  const [images, setImages] = useState<Record<number, string>>({});
  
  // Track which images we have already started fetching to avoid duplicate requests
  const fetchedIndices = useRef(new Set<number>());

  // 4. Robust Parsing Logic
  const lines: StoryLine[] = useMemo(() => {
    if (!story) return [];
    try {
      const rawString = Array.isArray(story) ? story[0] : story;
      const parsed = JSON.parse(rawString);
      return parsed.lines || parsed || []; 
    } catch (e) {
      console.error("Failed to parse story data:", e);
      return [];
    }
  }, [story]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const currentStory = lines[currentIndex];
  const words = currentStory ? currentStory.text.split(" ") : [];

  // Determine if the CURRENT page's image is ready
  const currentImageUri = images[currentIndex];
  const isImageReady = !!currentImageUri;

  // 5. BACKGROUND PRELOADER (Fetches ALL images at once)
  useEffect(() => {
    if (lines.length === 0) return;

    lines.forEach((line, index) => {
      // If we haven't fetched this index yet, start fetching
      if (!fetchedIndices.current.has(index)) {
        fetchedIndices.current.add(index);
        fetchImageForIndex(index, line.prompt);
      }
    });
  }, [lines]);

  // Helper function to fetch a specific index and update state
  const fetchImageForIndex = async (index: number, prompt: string) => {
    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: prompt }),
      });

      if (!res.ok) throw new Error(`API Error: ${res.status}`);

      const blob = await res.blob();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = reader.result as string;
        
        // Update the images object with the new image at this specific index
        setImages((prev) => ({
          ...prev,
          [index]: base64data
        }));
      };

    } catch (error) {
      console.error(`Image fetch failed for index ${index}:`, error);
      // Optional: Remove from fetchedIndices so we can try again if needed
      fetchedIndices.current.delete(index);
    }
  };

  // 6. Handle Image Fade-In Animation
  useEffect(() => {
    if (isImageReady) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [currentIndex, isImageReady]); 

  // 7. Text Animation Logic (Strictly waits for Image Ready & Resets on Index Change)
  useEffect(() => {
    if (!currentStory) return;

    // RULE 1: If image is NOT ready, force reset text and wait
    if (!isImageReady) {
        setActiveWordIndex(-1);
        return; 
    }

    // RULE 2: If image IS ready, start reading timer
    const readingInterval = setInterval(() => {
      setActiveWordIndex((prev) => {
        if (prev < words.length - 1) {
          return prev + 1;
        } else {
          clearInterval(readingInterval);
          return prev;
        }
      });
    }, 400); 

    return () => clearInterval(readingInterval);
  }, [currentIndex, currentStory, isImageReady, words.length]); 

  // --- UPDATED NAVIGATION HANDLERS ---
  const handleNext = () => {
    if (currentIndex < lines.length - 1) {
      // 1. Immediately reset text animation to start
      setActiveWordIndex(-1); 
      // 2. Change page
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      // 1. Immediately reset text animation to start
      setActiveWordIndex(-1);
      // 2. Change page
      setCurrentIndex(currentIndex - 1);
    }
  };

  // 8. Ensure Fonts & Data are loaded before rendering
  if (!currentStory || !fontsLoaded) {
    return (
      <View className="flex-1 bg-[#f0f2f5] items-center justify-center">
        <ActivityIndicator size="large" color="#6c5ce7" />
        <Text style={{ fontFamily: 'Poppins_500Medium' }} className="mt-4 text-gray-500">
          Loading your story...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#f0f2f5] items-center justify-center p-5">
      {/* --- BEAUTIFUL APP BAR CONFIGURATION --- */}
     {/* --- REAL APP BAR CONFIGURATION --- */}
      <Stack.Screen 
        options={{
            headerTitle: "Story Time ",
            headerTitleStyle: {
                fontFamily: 'Poppins_500Medium',
                fontSize: 18,
                color: '#1f2937', 
            },
            headerStyle: {
                backgroundColor: '#ffffff', // White background to make it distinct
            },
            headerShadowVisible: true, // SHOWS the shadow/line (Essential for "Real" feel)
            headerTitleAlign: 'left',
            headerTintColor: '#000000', // Purple back arrow to match your theme
            // Correctly hides the "Back" text
            
            // Optional: Android Elevation for a strong shadow
            headerRight: () => (
                 <View style={{ width: 40 }} /> // Balances the back arrow for perfect centering
            ),
        }} 
      />

      <StatusBar barStyle="dark-content" backgroundColor="#f0f2f5" />
      
      {/* --- Image Section --- */}
      <View 
        className="bg-white p-3 rounded-[25px] mb-10 shadow-xl shadow-black/30" 
        style={{ elevation: 15 }} 
      >
        <View className="w-[85vw] h-[85vw] rounded-[20px] overflow-hidden bg-gray-200 justify-center items-center">
          
          {/* Show Loader if the specific image for this page isn't ready yet */}
          {!isImageReady && (
            <ActivityIndicator size="large" color="#6c5ce7" className="absolute z-10" />
          )}

          {isImageReady ? (
            <Animated.Image
              source={{ uri: currentImageUri }}
              className="w-full h-full"
              resizeMode="cover"
              style={{ opacity: fadeAnim }} 
            />
          ) : null}
        </View>
      </View>

      {/* --- Text Section --- */}
      <View className="min-h-[140px] w-[90%] mb-5 items-center justify-center">
        <Text className="text-center leading-[32px]">
          {words.map((word, index) => {
            const isCurrent = index === activeWordIndex;
            const isRead = index < activeWordIndex;

            // Default Style (Unread): Regular Gray
            let textStyle = { 
                fontFamily: 'Poppins_400Regular', 
                color: '#9ca3af', // gray-400
                fontSize: 18 
            }; 
            
            // Read Style: Medium Dark
            if (isRead) {
               textStyle = { 
                fontFamily: 'Poppins_500Medium', 
                color: '#1f2937', // gray-800
                fontSize: 18 
               };
            }
            
            // Current Word Style: Bold Purple
            if (isCurrent) {
                textStyle = { 
                    fontFamily: 'Poppins_700Bold', 
                    color: '#9333ea', // purple-600
                    fontSize: 24 
                };
            }

            return (
              <Text key={index} style={textStyle}>
                {word}{' '}
              </Text>
            );
          })}
        </Text>
      </View>

      {/* --- Controls Section --- */}
      <View className="flex-row w-full justify-between items-center px-2.5">
        
        <TouchableOpacity
          onPress={handlePrev}
          disabled={currentIndex === 0} 
          className={`py-3 px-6 rounded-full border border-gray-200 shadow-sm ${
            currentIndex === 0 ? 'opacity-30 bg-gray-100' : 'bg-white'
          }`}
        >
          <Text style={{ fontFamily: 'Poppins_700Bold' }} className="text-gray-800 text-base">
            Previous
          </Text>
        </TouchableOpacity>

        <View className="bg-gray-200 px-4 py-1.5 rounded-2xl">
            <Text style={{ fontFamily: 'Poppins_700Bold' }} className="text-gray-500">
              {currentIndex + 1} / {lines.length}
            </Text>
        </View>

        <TouchableOpacity
          onPress={handleNext}
          disabled={currentIndex === lines.length - 1}
          className={`py-3 px-6 rounded-full shadow-md ${
            currentIndex === lines.length - 1
              ? 'opacity-30 bg-gray-500' 
              : 'bg-gray-800'
          }`}
        >
          <Text style={{ fontFamily: 'Poppins_700Bold' }} className="text-white text-base">
            Next
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default Story;