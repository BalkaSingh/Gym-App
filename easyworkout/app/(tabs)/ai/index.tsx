import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View, ScrollView } from "react-native";
import PageHeading from "@/components/ui/PageHeading";
import Container from "@/components/ui/Container";
import DropDown, { DropDownItem } from "@/components/ui/DropDown";
import Button from "@/components/ui/Button";
import * as Filters from "@/constants/Filters";
import Loading from "@/components/ui/Loading";
import { API_HOST } from "@/api.config";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import { useSession } from "@/components/auth/ctx";
import { router } from "expo-router";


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
  const authFetch = useAuthFetch();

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
      <ScrollView>
        <PageHeading text="EasyWorkout AI"/>

        <Text style={styles.sectionTitle}>AI Workout Generator</Text>

        {/* New options */}
        <DropDown dropDownLabel="Select Goal" value={selectedGoal} setValue={setSelectedGoal} options={goalOptions} />
        <DropDown dropDownLabel="Select Difficulty" value={selectedDifficulty} setValue={setSelectedDifficulty} options={difficultyOptions} />
        <Text style={styles.label}>Duration (e.g., 30 minutes):</Text>
        <TextInput style={styles.input} placeholder="Enter duration" value={duration} onChangeText={setDuration} />

        {/* Options from existing db information to add unique value to workout suggestion creation */}
        <DropDown dropDownLabel="Select Body Part" value={selectedBodyPart} setValue={setSelectedBodyPart} options={bodyPartsOptions} />
        <DropDown dropDownLabel="Select Equipment" value={selectedEquipment} setValue={setSelectedEquipment} options={equipmentsOptions} />
        <DropDown dropDownLabel="Select Level" value={selectedLevel} setValue={setSelectedLevel} options={levelsOptions} />
        <DropDown dropDownLabel="Select Exercise Type" value={selectedType} setValue={setSelectedType} options={typesOptions} />

        <View style={styles.buttonContainer}>
          <Button onPress={handleGenerate} text="Generate Workout"/>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <Loading size="large" color="blue" />
            <Text style={{ marginTop: 10 }}>Generating workout...</Text>
          </View>
        )}


        {generatedWorkout && !loading && (
          <View style={styles.generatedContainer}>
            <Text style={styles.generatedTitle}>Generated Workout:</Text>
            <View style={styles.generatedBox}>
              <Text style={styles.generatedText}>{generatedWorkout}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </Container>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "lightgray",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "white",
  },
  buttonContainer: {
    marginVertical: 20,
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
});

export default AiScreen;
