import { API_HOST } from "@/api.config";
import { useSession } from "@/components/auth/ctx";
import Container from "@/components/ui/Container";
import DropDown, { DropDownItem } from "@/components/ui/DropDown";
import ErrorMessage from "@/components/ui/ErrorMessage";
import PageHeading from "@/components/ui/PageHeading";
import { Colors } from "@/constants/Colors";
import { useAuthFetch } from "@/hooks/useAuthFetch";
import React, { useCallback, useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, View, useColorScheme } from "react-native";

import {
  LineChart,
  BarChart,
  PieChart,
  ProgressChart,
  ContributionGraph,
  StackedBarChart
} from "react-native-chart-kit";

// https://www.npmjs.com/package/react-native-chart-kit
export default function ProgressDataScreen() {
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [totalWorkoutsComplete, setTotalWorkoutsComplete] = useState<number>(0);
  const [totalSetsComplete, setTotalSetsComplete] = useState<number>(0);
  const [totalRepsComplete, setTotalRepsComplete] = useState<number>(0);
  const [totalWeightLifted, setTotalWeightLifted] = useState<number>(0);
  const [monthsToGoBack, setMonthsToGoBack] = useState<string>("3");
  const [months, setMonths] = useState<string[]>([]);
  const [avgReps, setAvgReps] = useState<number[]>([]);
  const [avgSets, setAvgSets] = useState<number[]>([]);
  const [avgWeights, setAvgWeights] = useState<number[]>([]);
  const { session } = useSession();
  const authFetch = useAuthFetch();
  const colorScheme = useColorScheme();

  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  const monthOptions: DropDownItem[] = [
    { label: '3', value: '3' },
    { label: '6', value: '6' },
    { label: '12', value: '12' },
  ]

  // source: https://codingnomads.com/handle-multiple-fetch-requests-javascript-promise-all
  const fetchData = useCallback(() => {

    const m = parseInt(monthsToGoBack)

    const promises = [];
    const getTotalNumbers = authFetch(`${API_HOST}/api/progress/totals`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session}`
      }
    });

    const getAverages = authFetch(`${API_HOST}/api/progress/average/${m}`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session}`
      }
    });

    promises.push(getTotalNumbers, getAverages);
    Promise.all(promises)
      .then(responses => {
        return Promise.all(responses.map(response => response.json()));
      })
      .then(jsons => {
        const totals = jsons[0];
        setTotalWorkoutsComplete(totals.workouts);
        setTotalRepsComplete(totals.reps);
        setTotalSetsComplete(totals.sets);
        setTotalWeightLifted(totals.weight);

        const averages: {
          month: string,
          averageReps: number,
          averageSets: number,
          averageWeight: number
        }[] = jsons[1];

        const months = averages.map(({ month }) => month);
        const reps = averages.map(({ averageReps }) => Number(averageReps));
        const sets = averages.map(({ averageSets }) => averageSets);
        const weights = averages.map(({ averageWeight }) => averageWeight);

        setMonths(months);
        setAvgReps(reps);
        setAvgSets(sets);
        setAvgWeights(weights);
      })
      .catch(error => setError((error as Error).message))
      .finally(() => setLoading(false))
  }, [authFetch, monthsToGoBack, session]);

  useEffect(() => {
    fetchData();
  }, [fetchData, session]);

  return (
    <Container>
      <PageHeading text="Progression Data" />
      { error && <ErrorMessage message={error} /> }
      { loading && <Text style={textColor}>This might take a little while...</Text> }
      <View style={style.totalsContainer}>
        <Text style={[style.accomplished, textColor]}>Here's what you've accomplished so far 🔥</Text>
        <View style={style.row}>
          <Text style={[style.stat, textColor]}>🟩 Workouts: {totalWorkoutsComplete}</Text>
          <Text style={[style.stat, textColor]}>🟦 Sets: {totalSetsComplete}</Text>
        </View>
        <View style={style.row}>
          <Text style={[style.stat, textColor]}>🟧 Reps: {totalRepsComplete}</Text>
          <Text style={[style.stat, textColor]}>🟨 Lifted: {totalWeightLifted} lbs</Text>
        </View>
      </View>

      <View style={{ marginTop: 20 }}>
        <DropDown value={monthsToGoBack} setValue={setMonthsToGoBack} options={monthOptions} dropDownLabel="Choose month span" />
      </View>

      { avgReps.length > 0 ? 
        <Graph title={`Average reps per workout over the past ${monthsToGoBack} months`} xAxis={months} yAxis={avgReps}/>
        :
        <Text style={textColor}>You have insufficient data to graph reps for now...</Text>
      }

      { avgReps.length > 0 ? 
        <Graph title={`Average sets per workout over the past ${monthsToGoBack} months`} xAxis={months} yAxis={avgSets} />
        :
        <Text style={textColor}>You have insufficient data to graph sets for now...</Text>
      } 

      { avgReps.length > 0 ? 
        <Graph title={`Average weights per workout over the past ${monthsToGoBack} months`} xAxis={months} yAxis={avgWeights}/>
        :
        <Text style={textColor}>You have insufficient data to graph weights for now...</Text>
      }

    </Container>
  );
}

function Graph({
  title,
  xAxis,
  yAxis
}: {
  title: string,
  xAxis: string[],
  yAxis: number[]
}) {
  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? style.lightThemeText : style.darkThemeText;

  return (
    <View style={style.graphContainer}>
      <Text style={[style.graphTitle, textColor]}>{title}</Text>
      <LineChart
        data={{
          labels: xAxis,
          datasets: [
            {
              data: yAxis
            }
          ]
        }}
        width={Dimensions.get("window").width - 50} // from react-native
        height={220}
        yAxisLabel=""
        yAxisSuffix=""
        yAxisInterval={1} // optional, defaults to 1
        chartConfig={{
          backgroundColor: "#e26a00",
          backgroundGradientFrom: "#fb8c00",
          backgroundGradientTo: "#ffa726",
          decimalPlaces: 0, // optional, defaults to 2dp
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          style: {
            borderRadius: 16
          },
          propsForDots: {
            r: "6",
            strokeWidth: "2",
            stroke: "#ffa726"
          }
        }}
        bezier
        style={{
          marginVertical: 8,
          borderRadius: 16
        }}
      /> 
    </View>
  )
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
  },
  graphTitle: {
    fontWeight: 'bold',
    fontSize: 24,
    textAlign: 'center'
  },
  graphContainer: {
    marginVertical: 20,
    width: '100%'
  },
  lightThemeText: {
    color: Colors.black,
    fontFamily: 'Outfit'
  },
  darkThemeText: {
    color: Colors.white,
    fontFamily: 'Outfit'
  }
}); 