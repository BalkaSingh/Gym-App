import React, { useState } from "react";
import { View, Text, TextInput, Button, ScrollView, ActivityIndicator } from "react-native";
import DropDown, { DropDownItem } from "@/components/ui/DropDown";
import * as Filters from "@/constants/Filters";
import { API_HOST } from "@/api.config";

const AiScreen = () => {
  const [selectedGoal, setSelectedGoal] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [duration, setDuration] = useState("");
  const [selectedBodyPart, setSelectedBodyPart] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [generatedWorkout, setGeneratedWorkout] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const goalOptions = ["Lose weight", "Build muscle", "Increase endurance"].map((goal) => ({
    label: goal,
    value: goal,
  }));

  const difficultyOptions = ["Beginner", "Intermediate", "Advanced"].map((difficulty) => ({
    label: difficulty,
    value: difficulty,
  }));

  const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp: any) => ({ label: bp, value: bp }));
  const equipmentsOptions: DropDownItem[] = Filters.equipmentList.map((e: any) => ({ label: e, value: e }));
  const levelsOptions: DropDownItem[] = Filters.levelList.map((l: any) => ({ label: l, value: l }));
  const typesOptions: DropDownItem[] = Filters.typeList.map((t: any) => ({ label: t, value: t }));

  const handleGenerate = async () => {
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
      const response = await fetch(`${API_HOST}/api/ai/ai-suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      const data = await response.json();
      setGeneratedWorkout(data.suggestion);
    } catch (error) {
      console.error("Error generating workout:", error);
      setGeneratedWorkout("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 p-4">
      <Text className="text-xl font-bold mb-4">AI Workout Generator</Text>

      <DropDown dropDownLabel="Select Goal" value={selectedGoal} setValue={setSelectedGoal} options={goalOptions} />
      <DropDown dropDownLabel="Select Difficulty" value={selectedDifficulty} setValue={setSelectedDifficulty} options={difficultyOptions} />

      <Text className="mt-4 mb-2 text-base">Duration (e.g., 30 minutes):</Text>
      <TextInput
        className="border rounded p-2 mb-4"
        placeholder="Enter duration"
        value={duration}
        onChangeText={setDuration}
      />

      <DropDown dropDownLabel="Select Body Part" value={selectedBodyPart} setValue={setSelectedBodyPart} options={bodyPartsOptions} />
      <DropDown dropDownLabel="Select Equipment" value={selectedEquipment} setValue={setSelectedEquipment} options={equipmentsOptions} />
      <DropDown dropDownLabel="Select Level" value={selectedLevel} setValue={setSelectedLevel} options={levelsOptions} />
      <DropDown dropDownLabel="Select Exercise Type" value={selectedType} setValue={setSelectedType} options={typesOptions} />

      <Button title="Generate Workout" onPress={handleGenerate} />

      {loading && (
        <View className="mt-6 items-center">
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Generating workout...</Text>
        </View>
      )}

      {generatedWorkout && !loading && (
        <View className="mt-6">
          <Text className="text-xl font-bold mb-2">Generated Workout:</Text>
          <Text>{generatedWorkout}</Text>
        </View>
      )}
    </ScrollView>
  );
};

export default AiScreen;
