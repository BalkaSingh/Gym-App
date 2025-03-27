import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Container from "@/components/ui/Container";
import ErrorMessage from "@/components/ui/ErrorMessage";
import PageHeading from "@/components/ui/PageHeading";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function ProgressDataScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [totalWorkoutsComplete, setTotalWorkoutsComplete] = useState<number>(0);
  const [totalSetsComplete, setTotalSetsComplete] = useState<number>(0);
  const [totalRepsComplete, setTotalRepsComplete] = useState<number>(0);
  const [totalWeightLifted, setTotalWeightLifted] = useState<number>(0);
  const { session } = useSession();

  // source: https://codingnomads.com/handle-multiple-fetch-requests-javascript-promise-all
  const fetchData = useCallback(() => {
    const promises = [];
    const getTotalNumbers = fetch(`${API_HOST}/api/progress/totals`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session}`
      }
    });
    promises.push(getTotalNumbers);
    Promise.all(promises)
      .then(responses => {
        return Promise.all(responses.map(response => response.json()));
      })
      .then(jsons => {
        const totals = jsons[0];
        console.log(totals);
        setTotalWorkoutsComplete(totals.workouts);
        setTotalRepsComplete(totals.reps);
        setTotalSetsComplete(totals.sets);
        setTotalWeightLifted(totals.weight);
      })
      .catch(error => setError((error as Error).message))
      .finally(() => setLoading(false))
  }, [session]);

  useEffect(() => {
    fetchData();
  }, [fetchData, session]);

  return (
    <Container>
      <PageHeading text="Progression Data" />
      { error && <ErrorMessage message={error} /> }
      { loading && <Text>This might take a little while...</Text> }
      <View style={style.totalsContainer}>
        <Text style={style.accomplished}>Here's what you've accomplished so far 🔥</Text>
        <View style={style.row}>
          <Text style={style.stat}>🟩 Workouts: {totalWorkoutsComplete}</Text>
          <Text style={style.stat}>🟦 Sets: {totalSetsComplete}</Text>
        </View>
        <View style={style.row}>
          <Text style={style.stat}>🟧 Reps: {totalRepsComplete}</Text>
          <Text style={style.stat}>🟨 Lifted: {totalWeightLifted} lbs</Text>
        </View>
      </View>
    </Container>
  );
}

const style = StyleSheet.create({
  totalsContainer: {
    alignItems: 'center',
    marginTop: 10,
    width: '100%'
  },
  accomplished: {
    marginTop: 10,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  row: {
    marginTop: 20,
    paddingHorizontal: 20,
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  stat: {
    fontWeight: 'bold',
    fontSize: 20
  }
}); 