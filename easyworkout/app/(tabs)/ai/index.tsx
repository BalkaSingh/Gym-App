import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View, ScrollView, useColorScheme, Platform } from "react-native";
import PageHeading from "@/components/ui/PageHeading";
import Container from "@/components/ui/Container";
import DropDown, { DropDownItem } from "@/components/ui/DropDown";
import Button from "@/components/ui/Button";
import * as Filters from "@/constants/Filters";
import Loading from "@/components/ui/Loading";
import { API_HOST } from "@/api.config";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { useSession } from "@/components/auth/ctx";
import { router } from "expo-router";
import Markdown from 'react-native-markdown-display';

/**
 * AI Workout Generator screen component
 * 
 * - Allows users to select options for their workout and generates a workout suggestion using an Gemini AI API.
 */
const AiScreen = () => {
  const { user, updateUser, session } = useSession();
  const [aiRequestsLeft, setAiRequestsLeft] = useState(user?.aiRequestsLeft || 2);
  const [selectedGoal, setSelectedGoal] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [duration, setDuration] = useState("");
  const [selectedBodyPart, setSelectedBodyPart] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [generatedWorkout, setGeneratedWorkout] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const colorScheme = useColorScheme();
  const authFetch = useAuthFetch();

  // Clear the generated workout if the logged in user changes so that you don't see the previous user's workout
  useEffect(() => {
    setGeneratedWorkout(null);
  }, [session]);
  
  // the screen should not be accessible if the user is not logged in
  if (!user) {
    router.replace("/login");
    return;
  }

  const goalOptions = ["Lose weight", "Build muscle", "Increase endurance"].map((goal) => ({ label: goal, value: goal}));
  const difficultyOptions = ["Beginner", "Intermediate", "Advanced"].map((difficulty) => ({ label: difficulty, value: difficulty }));
  const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp: any) => ({ label: bp, value: bp }));
  const equipmentsOptions: DropDownItem[] = Filters.equipmentList.map((e: any) => ({ label: e, value: e }));
  const levelsOptions: DropDownItem[] = Filters.levelList.map((l: any) => ({ label: l, value: l }));
  const typesOptions: DropDownItem[] = Filters.typeList.map((t: any) => ({ label: t, value: t }));
  const durationOptions = ["30 minutes", "60 minutes", "90 minutes", "120 minutes"].map((duration) => ({ label: duration, value: duration }));


  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const aiBoxTheme = colorScheme === "light" ? style.lightThemeBox : style.darkThemeBox;

  /**
   * handleGenerate async function
   * 
   * - Sends workout preferences to the Gemini AI API and sets the generated workout response.
   * - Displays loading state and handles API errors.
   */
  const handleGenerate = async () => {
    if (aiRequestsLeft <= 0) {
      setGeneratedWorkout("You have used all your AI requests for today. Please try again tomorrow.");
      return;
    }
    // Optional factors to create a workout otherwise AI will suggest a good general workout
    const requestData = {
      goal: selectedGoal || "any",
      difficulty: selectedDifficulty || "any",
      duration: duration.trim() || "30 minutes",
      bodyPart: selectedBodyPart || "any",
      equipment: selectedEquipment || "any",
      level: selectedLevel || "any",
      type: selectedType || "any",
    };

    try {
      setLoading(true);
      setGeneratedWorkout(null);
      const response = await authFetch(`${API_HOST}/api/ai/ai-suggestions`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session}`,
        },
        body: JSON.stringify(requestData),
      });
    
      const data = await response.json();

      // 429 status means you ran out of requests
      if (response.status === 429) {
        setAiRequestsLeft(0);
        updateUser({ ...user, aiRequestsLeft: 0 });
        setGeneratedWorkout(data.message);
        return;
      }

      if (!response.ok) {
        setGeneratedWorkout("Failed to generate workout. Please try again.");
        return;
      }

      setGeneratedWorkout(data.suggestion);
      setAiRequestsLeft(data.aiRequestsLeft);
      updateUser({ ...user, aiRequestsLeft: data.aiRequestsLeft });
    } catch (error) {
      setGeneratedWorkout("API Server failed to reponse. The server is currently busy. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <View style={style.aiContainer}>
        <PageHeading text="EasyWorkout AI"/>

        <Text style={[style.sectionTitle, textColor]}>AI Workout Generator</Text>

        <View style={style.filters}>
          {/* New options */}
          <DropDown dropDownLabel="Select Goal" value={selectedGoal} setValue={setSelectedGoal} options={goalOptions} />
          <DropDown dropDownLabel="Select Difficulty Level" value={selectedDifficulty} setValue={setSelectedDifficulty} options={difficultyOptions} />
          <DropDown dropDownLabel="Select Workout Duration" value={duration} setValue={setDuration} options={durationOptions} />
          {/* Options from existing db information to add unique value to workout suggestion creation */}
          <DropDown dropDownLabel="Select Body Part" value={selectedBodyPart} setValue={setSelectedBodyPart} options={bodyPartsOptions} />
          <DropDown dropDownLabel="Select Equipment Type" value={selectedEquipment} setValue={setSelectedEquipment} options={equipmentsOptions} />
          <DropDown dropDownLabel="Select Experience Level" value={selectedLevel} setValue={setSelectedLevel} options={levelsOptions} />
          <DropDown dropDownLabel="Select Exercise Type" value={selectedType} setValue={setSelectedType} options={typesOptions} />
        </View>

        <Button onPress={handleGenerate} text="Generate Workout" width="40" />

        {loading && (
          <View style={style.loadingContainer}>
            <Loading size="large" />
            <Text style={[{ marginTop: 10 }, textColor]}>Generating workout...</Text>
          </View>
        )}


        {generatedWorkout && !loading && (
          <View style={style.generatedContainer}>
            <Text style={[style.generatedTitle, textColor]}>Generated Workout:</Text>
            <View style={[style.generatedBox, aiBoxTheme]}>
              <Markdown 
              style={{
                body: {color: textColor.color},
              }}>
                {generatedWorkout}
              </Markdown>
            </View>
          </View>
        )}
      </View>
    </Container>
  );
};

function DurationInput({duration, setDuration, label, width}: any) {
  const colorScheme = useColorScheme();

  const inputTheme = colorScheme === "light" ? style.lightTheme : style.darkTheme;
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;
  const inputWidth = width && Platform.OS === "web" ? `${width}%` : "100%";

  return (
    <View style={style.durationInput}>
      <Text style={[style.label, textColor]}>{label}</Text>
      <TextInput 
        style={[style.input, inputTheme, { width: inputWidth as any }]}
        placeholder="Enter duration"
        value={duration} 
        onChangeText={setDuration}
        placeholderTextColor="#888"
      />
    </View>
  )
}

const style = StyleSheet.create({
  aiContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#333',
    textAlign: 'center',
    fontFamily: 'Outfit'
  },
  input: {
    width: '100%',
    height: 50,
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 10,
    marginBottom: 10,
    fontFamily: 'Outfit'
  },
  filters: {
    width: '100%'
  },
  loadingContainer: {
    marginTop: 30,
    alignItems: "center",
  },
  generatedContainer: {
    marginTop: 30,
  },
  generatedTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  generatedBox: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "lightgray",
  },
  generatedText: {
    fontSize: 16,
    lineHeight: 24,
  },
  durationInput: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  },
  lightThemeBox: {
    backgroundColor: Colors.white,
    borderColor: Colors.light.border,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  darkThemeBox: {
    backgroundColor: Colors.dark.card,
    borderColor: Colors.dark.border,
    shadowColor: Colors.white,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  lightTheme: {
    borderColor: Colors.light.tint,
    color: Colors.black
  },
  darkTheme: {
    borderColor: Colors.dark.tint,
    color: Colors.white
  },
  lightThemeText: {
    color: Colors.black,
    fontFamily: 'Outfit'
  },
  darkThemeText: {
    color: Colors.white,
    fontFamily: 'Outfit'
  },
});

export default AiScreen;
