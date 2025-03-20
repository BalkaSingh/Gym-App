import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View, ScrollView, ActivityIndicator } from "react-native";
import PageHeading from "@/components/ui/PageHeading";
import Container from "@/components/ui/Container";
import DropDown, { DropDownItem } from "@/components/ui/DropDown";
import Button from "@/components/ui/Button";
import * as Filters from "@/constants/Filters";
import Loading from "@/components/ui/Loading";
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

  const bodyPartsOptions: DropDownItem[] = Filters.bodyPartList.map((bp: any) => ({
    label: bp,
    value: bp,
  }));
  const equipmentsOptions: DropDownItem[] = Filters.equipmentList.map((e: any) => ({
    label: e,
    value: e,
  }));
  const levelsOptions: DropDownItem[] = Filters.levelList.map((l: any) => ({
    label: l,
    value: l,
  }));
  const typesOptions: DropDownItem[] = Filters.typeList.map((t: any) => ({
    label: t,
    value: t,
  }));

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
    <Container>
      <ScrollView>
        <PageHeading text="EasyWorkout AI"/>

        <Text style={styles.sectionTitle}>AI Workout Generator</Text>

        <DropDown dropDownLabel="Select Goal" value={selectedGoal} setValue={setSelectedGoal} options={goalOptions} />
        <DropDown
          dropDownLabel="Select Difficulty"
          value={selectedDifficulty}
          setValue={setSelectedDifficulty}
          options={difficultyOptions}
        />

        <Text style={styles.label}>Duration (e.g., 30 minutes):</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter duration"
          value={duration}
          onChangeText={setDuration}
        />

        <DropDown dropDownLabel="Select Body Part" value={selectedBodyPart} setValue={setSelectedBodyPart} options={bodyPartsOptions} />
        <DropDown dropDownLabel="Select Equipment" value={selectedEquipment} setValue={setSelectedEquipment} options={equipmentsOptions} />
        <DropDown dropDownLabel="Select Level" value={selectedLevel} setValue={setSelectedLevel} options={levelsOptions} />
        <DropDown dropDownLabel="Select Exercise Type" value={selectedType} setValue={setSelectedType} options={typesOptions} />

        <View style={styles.buttonContainer}>
          <Button onPress={handleGenerate} text="Generate Workout"/>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <Loading size="large" color="#0000ff" />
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
    color: "#333",
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fff",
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
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  generatedText: {
    fontSize: 16,
    lineHeight: 24,
  },
});

export default AiScreen;
