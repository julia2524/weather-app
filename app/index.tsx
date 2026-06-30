import Fontisto from "@expo/vector-icons/Fontisto";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const API_KEY = "7f0fe16511829df85fabab69da72bd40";

const icons: {
  [key: string]: keyof typeof Fontisto.glyphMap;
} = {
  Clouds: "cloudy",
  Clear: "day-sunny",
  Rain: "rain",
  Snow: "snow",
};
type Day = {
  dt: number;
  dt_txt: string;
  main: {
    temp: number;
  };
  weather: {
    main: string;
    description: string;
    icon: string;
  }[];
};
type Today = {
  base: string;
  clouds: {
    all: number;
  };
  cod: number;
  coord: {
    lat: number;
    lon: number;
  };
  dt: number;
  id: number;
  main: {
    feels_like: number;
    grnd_level: number;
    humidity: number;
    pressure: number;
    sea_level: number;
    temp: number;
    temp_max: number;
    temp_min: number;
  };
  name: string;
  sys: {
    country: string;
    id: number;
    sunrise: number;
    sunset: number;
    type: number;
  };
  timezone: number;
  visibility: number;
  weather: {
    description: string;
    icon: string;
    id: number;
    main: string;
  }[];
  wind: {
    deg: number;
    gust: number;
    speed: number;
  };
};
export default function HomeScreen() {
  const [city, setCity] = useState("로딩 중...");
  const [today, setToday] = useState<Today | null>();
  const [days, setDays] = useState<Day[]>([]);
  const [ok, setOk] = useState(true);
  const ask = async () => {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) {
      setOk(false);
    }
    const {
      coords: { latitude, longitude },
    } = await Location.getCurrentPositionAsync({ accuracy: 5 });
    const position = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });
    setCity(position[0].city!);
    const dailyResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    );
    const dailyJson = await dailyResponse.json();
    setToday(dailyJson);

    const forcastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
    );
    const forcastJson = await forcastResponse.json();
    setDays(
      forcastJson.list.filter((weather: any) =>
        weather.dt_txt.includes("12:00:00")
      )
    );
  };
  useEffect(() => {
    ask();
  }, []);
  return (
    <View style={styles.container}>
      <View style={styles.city}>
        <Text style={styles.cityName}>{city}</Text>
      </View>
      <ScrollView
        pagingEnabled
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.weather}
      >
        {!today ? (
          <View style={styles.day}>
            <ActivityIndicator color="white" size="large" />
          </View>
        ) : (
          <View style={styles.day}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.temp}>
                {parseFloat(String(today?.main.temp)).toFixed(1)}
              </Text>
              <Fontisto
                name={icons[today?.weather[0].main]}
                size={38}
                color="white"
              />
            </View>
            <Text style={styles.description}>{today?.weather[0].main}</Text>
            <Text style={styles.tinyText}>{today?.weather[0].description}</Text>
          </View>
        )}
        {days.length === 0 ? (
          <View style={styles.day}>
            <ActivityIndicator color="white" size="large" />
          </View>
        ) : (
          days.map((day, index) => (
            <View key={index} style={styles.day}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.temp}>
                  {parseFloat(String(day.main.temp)).toFixed(1)}
                </Text>
                <Fontisto
                  name={icons[today!.weather[0].main]}
                  size={38}
                  color="white"
                />
              </View>
              <Text style={styles.description}>{day.weather[0].main}</Text>
              <Text style={styles.tinyText}>{day?.weather[0].description}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "tomato", color: "white" },
  city: {
    flex: 1.4,
    justifyContent: "center",
    alignItems: "center",
  },
  cityName: {
    fontSize: 50,
    fontWeight: "500",
    color: "white",
  },
  weather: { marginLeft: 25 },
  day: {
    width: SCREEN_WIDTH,
  },
  temp: {
    marginTop: 50,
    fontSize: 95,
    fontWeight: "500",
    color: "white",
  },
  description: {
    fontSize: 40,
    fontWeight: "500",
    marginTop: -10,
    color: "white",
  },
  tinyText: {
    fontSize: 20,
    color: "white",
  },
});
