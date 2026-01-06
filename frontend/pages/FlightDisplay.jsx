import React from "react";
import {
    Image,
    StatusBar,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
} from "react-native";

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import { callApi, validateSession } from "../axiosAPI.js"

import {
    Colors,
} from "react-native/Libraries/NewAppScreen";

import { Provider, useSelector, useDispatch } from "react-redux";
import { store } from "../redux/store.js"

import styles from "../styles/mainStyles.js"

import Section from "../components/Section.jsx"
import Checkbox from "../components/Checkbox.jsx"
import FormTextArea from "../components/FormTextArea.jsx"
import BigButton from "../components/BigButton.jsx"
import Header from "../components/Header.jsx"
import Divider from "../components/Divider.jsx"
import LineBreak from "../components/LineBreak.jsx"
import NavBar from "../components/NavBar.jsx"
import { navigate } from "../modules/navigate.js";

import { displayTime } from "../modules/util.js";
import { consoleLog } from "../modules/util.js";
import SafeArea from "../components/SafeArea.jsx";


const userStorage = new MMKVLoader().withEncryption().initialize()

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const isInUs = timeZone.startsWith('America/');

function findRegistration(flights) {
    for (const f of flights) {
        if (f.registration != null && f.registration != undefined) {
            return f.registration
        }
    }
    return "not found"
}

function displayDestination(dest) {
    const text = "To " + dest
    if (text.length > 25) {
        return text.substring(0, 16) + "..."
    }
    return text
}


function Flight({ navigation, info }) {
    const icon = require("../assets/images/flightIcon.png")
    const arrow = require("../assets/images/arrow.png")
    const departure = new Date(info.departure)
    return (
        <TouchableOpacity style={styles.flightContainer} onPress={() => {
            navigate(navigation, "Flight Details", { info: info})
        }}>
            <Image source={icon} style={styles.flightIcon} />
            <View style={styles.flightTextContainer}>
                <Text style={[styles.normalText, styles.bold]}>
                    {displayTime(departure)}
                </Text>
                <Text style={styles.normalText} numberOfLines={1}>
                    {displayDestination(info.destination)}
                </Text>
            </View>
            <Image source={arrow} style={styles.flightArrow} />
        </TouchableOpacity>
    )
}

function RenderFlights({ navigation, flights, aircraft }) {
    return flights.map((flight, i) => {
        return (
            <Flight navigation={navigation} info={flight} key={i} aircraft={aircraft} />
        )
    })
}

function FlightDisplay({ navigation, route },) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const dispatch = useDispatch()
    const assistiveData = route.params?.assistiveData
    const aircraft = route.params?.aircraft

    consoleLog("RECEIVED FLIGHTS:")
    //consoleLog(JSON.stringify(route.params, null, " "))

    return (
        <SafeArea style={styles.body}>
            <Header navigation={navigation} />
            <LineBreak height="10%" />
            <Section height="70%" navigation={navigation} style={{flexDirection: "column"}} overflow={"hidden"} title={"Plane " + findRegistration(route.params.flights)}>
                <View style={{flexDirection: "column", height: "100%"}}>
                    <Text style={styles.normalText}>
                        Choose from recent & upcoming flights
                    </Text>
                    <LineBreak height="3%" />
                    <ScrollView style={{ flex: 1, flexGrow: 1 }} contentContainerStyle={[styles.flightDisplay]}>
                        <RenderFlights navigation={navigation} flights={route.params.flights}/>
                    </ScrollView>
                    <LineBreak height="5%" />
                </View>
            </Section>
            <NavBar navigation={navigation} selected="home" />
        </SafeArea>
    )
}



export default FlightDisplay