import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TextInput } from "react-native";
import Container from "../../components/ui/Container";
import PageHeading from "../../components/ui/PageHeading";
import Button from "../../components/ui/Button";
import { API_HOST } from "@/api.config";

export default function AiWorkoutSuggestions() {
  const [selectedGoal, setSelectedGoal] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [duration, setDuration] = useState(""); // new input
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGetSuggestion = async () => {
    setLoading(true);
    setError("");
    setAiSuggestion("");

    try {
      const response = await fetch(`${API_HOST}/api/ai/ai-suggestions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          goal: selectedGoal,
          difficulty: selectedDifficulty,
          duration: duration || "30 minutes", // default if empty
        }),
      });

      if (!response.ok) throw new Error("Failed to fetch suggestion");

      const data = await response.json();
      setAiSuggestion(data.suggestion);
    } catch (err) {
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const renderButton = (text: string, value: string, selectedValue: string, onPress: (value: string) => void) => (
    <Button
      text={text}
      onPress={() => onPress(value)}
      style={{ backgroundColor: selectedValue === value ? "#4CAF50" : undefined }}
    />
  );

  return (
    <Container>
      <View style={styles.container}>
        <PageHeading text="AI Workout Suggestions" />

        <Text style={styles.label}>Select your goal:</Text>
        <View style={styles.buttonRow}>
          {renderButton("Build Muscle", "muscle building", selectedGoal, setSelectedGoal)}
          {renderButton("Lose Weight", "weight loss", selectedGoal, setSelectedGoal)}
          {renderButton("Improve Endurance", "endurance", selectedGoal, setSelectedGoal)}
        </View>

        <Text style={styles.label}>Select difficulty:</Text>
        <View style={styles.buttonRow}>
          {renderButton("Beginner", "beginner", selectedDifficulty, setSelectedDifficulty)}
          {renderButton("Intermediate", "intermediate", selectedDifficulty, setSelectedDifficulty)}
          {renderButton("Advanced", "advanced", selectedDifficulty, setSelectedDifficulty)}
        </View>

        <Text style={styles.label}>Workout duration (e.g., "30 minutes"):</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter duration"
          value={duration}
          onChangeText={setDuration}
        />

        <Button
          text={loading ? "Loading..." : "Get Workout Suggestion"}
          onPress={handleGetSuggestion}
          disabled={!selectedGoal || !selectedDifficulty || loading}
        />

        {loading && <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />}

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : aiSuggestion ? (
          <ScrollView style={styles.suggestionBox}>
            <Text style={styles.suggestionText}>{aiSuggestion}</Text>
          </ScrollView>
        ) : null}
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    alignItems: "center",
    gap: 20,
    width: "100%",
    paddingVertical: 20,
  },
  buttonRow: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  label: {
    fontWeight: "bold",
    fontSize: 18,
  },
  input: {
    width: "90%",
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
  },
  suggestionBox: {
    marginTop: 20,
    backgroundColor: "#f0f0f0",
    padding: 15,
    borderRadius: 10,
    width: "90%",
  },
  suggestionText: {
    fontSize: 16,
  },
  errorText: {
    color: "red",
    marginTop: 20,
    textAlign: "center",
  },
});
