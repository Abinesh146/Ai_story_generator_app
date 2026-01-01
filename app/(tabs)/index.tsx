import { ImageBackground, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
// 1. Import Google Fonts
import { useFonts, Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';

export default function HomeScreen() {
  const [seed, setSeed] = useState("");
  const [loading, setLoading] = useState(false);

  // 2. Load Fonts
  let [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  const handleGenerate = async () => {
    if (!seed.trim()) {
      Alert.alert("Please enter a story idea");
      return;
    }
    try {
      setLoading(true);
      // NOTE: Ensure your API path is correct (e.g. http://localhost... or relative if configured)
      const response = await fetch("/api/story", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seed })
      });
      
      if (!response.ok) throw new Error("Failed to generate story");
      const data = await response.json();
      
      router.push({
        pathname: "/story",
        params: { story: JSON.stringify(data.lines) }
      });
    } catch (error) {
      Alert.alert("Error", (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!fontsLoaded) {
    return <View className="flex-1 bg-black items-center justify-center"><ActivityIndicator /></View>;
  }

  return (
    <ImageBackground
      // Fixed path slashes to forward slashes for React Native
      source={require("@/assets/images/OAICF90.jpg")}
      resizeMode="cover"
      className="flex-1"
    >
      {/* Dark Gradient Overlay */}
      <View className="flex-1 bg-black/60 px-8 justify-center items-center">

        {/* HERO SECTION */}
        <View className="w-full mb-10 items-center">
          <Text 
            style={{ fontFamily: 'Poppins_700Bold' }} 
            className="text-4xl text-white text-center leading-tight shadow-md"
          >
            Create Magic
          </Text>
          <Text 
            style={{ fontFamily: 'Poppins_400Regular' }} 
            className="text-base text-gray-300 text-center mt-2"
          >
            Turn your small ideas into big stories.
          </Text>
        </View>

        {/* INPUT SECTION */}
        <View className="w-full gap-y-4">
          
          {/* Input Field - Compact & Boxy */}
          <View className="bg-white/95 rounded-[5px] px-3 py-2.5">
            <TextInput
              style={{ fontFamily: 'Poppins_400Regular' }}
              className="text-base text-gray-800"
              placeholder="What's on your mind?"
              placeholderTextColor="#6b7280"
              value={seed}
              onChangeText={setSeed}
              editable={!loading}
              multiline={false} 
            />
          </View>

          {/* Button - Compact & Boxy */}
          <TouchableOpacity
            disabled={loading}
            onPress={handleGenerate}
            activeOpacity={0.8}
            className={`rounded-[5px] py-3 items-center justify-center shadow-lg ${
              loading ? "bg-sky-500/80" : "bg-sky-600"
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text 
                style={{ fontFamily: 'Poppins_600SemiBold' }} 
                className="text-white text-base uppercase tracking-wider"
              >
                Generate Story
              </Text>
            )}
          </TouchableOpacity>
        </View>

      </View>
    </ImageBackground>
  );
}