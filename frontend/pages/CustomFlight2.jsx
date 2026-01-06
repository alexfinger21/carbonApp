import React from "react"

import {
    Text,
    Image,
    StyleSheet,
    Switch,
    Alert,
    View,
    PermissionsAndroid,
    Platform,
    ScrollView,
    TouchableOpacity
} from "react-native"

import { DOMParser } from "react-native-html-parser"

import { Provider, useSelector, useDispatch } from "react-redux"

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import styles from "../styles/mainStyles.js"

import Section from "../components/Section.jsx"
import Checkbox from "../components/Checkbox.jsx"
import FormTextArea from "../components/FormTextArea.jsx"
import BigButton from "../components/BigButton.jsx"
import Header from "../components/Header.jsx"
import Divider from "../components/Divider.jsx"
import LineBreak from "../components/LineBreak.jsx"
import NavBar from "../components/NavBar.jsx"
import LocationDropdown from "../components/LocationDropdown.jsx"

import { useEffect, useState } from "react"
import { navigate } from "../modules/navigate.js";
import { resetData } from "../modules/data.js"
import { callApi, validateSession } from "../axiosAPI.js"
import { useIsFocused } from "@react-navigation/native";
import { setCameraPermission } from "../redux/permissionsSlice.js"
import { getGlobalCache } from "../modules/cache.js"
import { lookup } from "../modules/parseFlight.js"
import { consoleLog } from "../modules/util.js"

const FLIGHTAWARE_REGEX = /^[a-zA-Z]+[0-9]+[a-zA-Z]*$/

const userStorage = new MMKVLoader().withEncryption().initialize()

const DUMMY_CPH = 10
const flightTimeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/

async function getInfoBetween(origin, destination, setErrorText) { //returns [success, cost, recs]
    consoleLog("o:", origin, " d:", destination)
    const url = `https://www.travelmath.com/flying-time/from/${origin}/to/${destination}`
    consoleLog(url)

    const response = await fetch(
        url
    )

    const html = await response.text()
    const errorPattern = '<font color="red">ERROR:</font>'
    if (html.indexOf(errorPattern) == -1) {
        setErrorText("")
        const info = await getTravelInfo(html)
        consoleLog("travel info: ")
        consoleLog(info)

        if (info.success) {
            return [{ seconds: info.seconds, miles: info.distance }, info.origin]
        }
        else {
            setErrorText(info.message != null && info.message != undefined ? info.message : "Could not determine flight path")
            return [false]
        }

    }
    else {
        setErrorText("Could not determine flight path")
        return [false]
    }
}


function DisplayStop({ name, isVisible, setStop, setErrorText }) {
    const stopIcon = require("../assets/images/stop.png")
    if (isVisible) {
        return (
            <View>
                <LineBreak height="3%" />
                <FormTextArea
                    placeholder={name}
                    type="number"
                    icon={stopIcon}
                    iconOpacity={0.5}
                    onChangeText={(txt) => {
                        setStop(txt)
                        setErrorText("")
                    }}
                />
            </View>
        )
    }
    return <></>
}

function ShowAircraft({aircraftType}) {
    <Text style={styles.normalText}>
        {aircraftType !== undefined ? `Flying in a ${aircraftType}` : "Unknown plane"}
    </Text>
}

function CustomFlight2({ navigation, route }) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const assistiveData = route.params?.assistiveData
    const defaults = route.params?.defaults

    const dispatch = useDispatch()
    const [flightTime, setFlightTime] = useState({ set: false })
    const [origin, setOrigin] = useState("");
    const [destination, setDestination] = useState("");
    const [numStops, setNumStops] = useState(0)
    const [stopA, setStopA] = useState("")
    const [stopB, setStopB] = useState("")
    const [stopC, setStopC] = useState("")

    const [errorText, setErrorText] = useState("")
    const [flightTimeError, setFlightTimeError] = useState("")

    const timeIcon = require("../assets/images/timeIcon.png")
    const takeoffIcon = require("../assets/images/originIcon.png")
    const descentIcon = require("../assets/images/destinationIcon.png")
    const addStopIcon = require("../assets/images/addStop.png")
    const removeStopIcon = require("../assets/images/removeStop.png")
    const stopIcon = require("../assets/images/stop.png")

    const costPerHour = assistiveData?.costPerHour != undefined ? assistiveData.costPerHour : defaults.costPerHour
    const carbonPerHour = assistiveData?.carbonPerHour != undefined ? assistiveData.carbonPerHour : defaults.carbonPerHour
    const recsPerHour = assistiveData?.recsPerHour != undefined ? assistiveData.recsPerHour : defaults.recsPerHour

    return (
        <SafeArea style={styles.body}>
            <Header navigation={navigation} />
            <LineBreak height="8%" />
            <Section height="78%" navigation={navigation}
                title={"New Flight"}
            >
                <ShowAircraft aircraftType={assistiveData?.aircraftType}/>
                <LineBreak height="2%" />
                <Text style={styles.normalText}>
                    Please enter your flight time
                </Text>
                <LineBreak height="3%" />
                <FormTextArea
                    placeholder="00:00"
                    type="number"
                    icon={timeIcon}
                    iconOpacity={0.5}
                    onChangeText={async (txt) => {
                        consoleLog("text: ", txt)
                        if (txt == "") {
                            setFlightTime({ set: false })
                            setFlightTimeError("")
                        }
                        else if (txt != undefined && txt != null && flightTimeRegex.test(txt)) {
                            setFlightTimeError("")
                            const raw = txt.split(":")
                            const seconds = raw[0] * 60 * 60 + raw[1] * 60
                            const cost = costPerHour * seconds / 3600;
                            const recs = recsPerHour * seconds / 3600;
                            
                            const carbon = carbonPerHour * seconds / 3600;
                            //const costInfo = 
                            const info = {
                                set: true,
                                duration: txt,
                                carbon: "" + carbon.toFixed(2),
                                recs: "" + recs.toFixed(2),
                                
                                cost: "$" + cost.toFixed(2),
                                aircraftType: assistiveData?.aircraftType
                                //recs: "" + costInfo.recs,
                                //cost: "$" + costInfo.cost.toFixed(2),
                            }
                            setFlightTime(info)
                        }
                        else {
                            setFlightTime({ set: false })
                            setFlightTimeError("Flight time is formatted incorrectly")
                        }
                    }}
                />


                <Text style={styles.formErrorText}>
                    {flightTimeError}
                </Text>
                <LineBreak height="-4%" />
                <Divider text="OR" />
                <LineBreak height="3%" />
                <Text style={styles.normalText}>
                    Enter your origin and destination
                </Text>
                <LineBreak height="3%" />
                <FormTextArea
                    placeholder="Origin"
                    type="number"
                    icon={takeoffIcon}
                    iconOpacity={0.5}
                    onChangeText={(txt) => {
                        setOrigin(txt)
                        setErrorText("")
                    }}
                />

                <DisplayStop name="Stop A" isVisible={numStops > 0} setStop={setStopA} setErrorText={setErrorText} />
                <DisplayStop name="Stop B" isVisible={numStops > 1} setStop={setStopB} setErrorText={setErrorText} />
                <DisplayStop name="Stop C" isVisible={numStops > 2} setStop={setStopC} setErrorText={setErrorText} />


                <LineBreak height="3%" />

                <FormTextArea
                    placeholder="Destination"
                    type="number"
                    icon={descentIcon}
                    iconOpacity={0.5}
                    onChangeText={(txt) => {
                        setDestination(txt)
                        setErrorText("")
                    }}
                />

                <LineBreak height="3%" />

                <View style={styles.addStopRow}>
                    <TouchableOpacity style={[styles.addStopContainer, { opacity: numStops == 3 ? 0.5 : 1 }]} onPress={() => {
                        if (numStops < 3) {
                            setNumStops(numStops + 1)
                        }
                    }}>
                        <Image source={addStopIcon} style={[styles.addStopIcon, {//add stop
                            opacity: 0.6,
                        }
                        ]
                        } />
                        <Text
                            style={styles.addStopText}
                        >
                            Add Stop
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.addStopContainer, { opacity: numStops > 0 ? 1 : 0.5 }]} isVisible={numStops > 1} onPress={() => {//remove stop
                        if (numStops > 0) {
                            setNumStops(numStops - 1)
                        }
                    }}>
                        <Image source={removeStopIcon} style={[styles.addStopIcon, {
                            opacity: 0.6,
                        }
                        ]
                        } />
                        <Text
                            style={styles.addStopText}
                        >
                            Remove Stop
                        </Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.formErrorText}>
                    {errorText}
                </Text>

                <BigButton
                    title="Go"
                    color="#73A566"
                    onPress={async () => {

                        //prioritize flight time over orgin/stops/destination
                        if (flightTime.set == true) {
                            consoleLog("Info from timed flight is ")
                            consoleLog(flightTime)
                            navigate(navigation, "Flight Details", { info: flightTime })
                            return
                        }

                        if (origin == "" || destination == "") {
                            setErrorText("Locations cannot be empty!")
                            return
                        }

                        let info = {}

                        let totalSeconds = 0
                        let totalMiles = 0
                        if (numStops == 0) {
                            if (origin == destination) {
                                setErrorText("Origin cannot equal destination")
                                return
                            }
                            const url = `https://www.travelmath.com/flying-time/from/${origin}/to/${destination}`
                            consoleLog(url)

                            const response = await fetch(
                                url
                            )

                            const html = await response.text()
                            const errorPattern = '<font color="red">ERROR:</font>'
                            if (html.indexOf(errorPattern) == -1) {
                                info = await getTravelInfo(html)
                                if (info.success) {
                                    totalSeconds = info.seconds
                                    totalMiles = info.distance
                                }
                                else {
                                    setErrorText("Could not determine flight path")
                                    return
                                }
                            }
                            else {
                                setErrorText("Could not determine flight path")
                                return
                            }
                        }
                        else if (numStops == 1) {
                            consoleLog("OH.\n\n\n")
                            const [originToA, _] = await getInfoBetween(origin, stopA, setErrorText)
                            const [aToDestination, A] = await getInfoBetween(stopA, destination, setErrorText)
                            if (originToA && aToDestination) {
                                //info.stops = `Passing through ${A}`
                                info.stops = `Passing through ${stopA}`
                                totalSeconds = originToA.seconds + aToDestination.seconds
                                totalMiles = originToA.miles + aToDestination.miles
                            }
                            else {
                                setErrorText("Could not determine flight path")
                                return
                            }
                        }
                        else if (numStops == 2) {
                            const [originToA, _] = await getInfoBetween(origin, stopA, setErrorText)
                            const [aToB, A] = await getInfoBetween(stopA, stopB, setErrorText)
                            const [bToDestination, B] = await getInfoBetween(stopB, destination, setErrorText)
                            if (originToA && aToB && bToDestination) {
                                //info.stops = `Passing through ${A} and ${B}`
                                info.stops = `Passing through ${stopA} and ${stopB}`
                                totalSeconds = originToA.seconds + aToB.seconds + bToDestination.seconds
                                totalMiles = originToA.miles + aToB.miles + bToDestination.miles
                            }
                            else {
                                setErrorText("Could not determine flight path")
                                return
                            }
                        }
                        else if (numStops == 3) {
                            const [originToA] = await getInfoBetween(origin, stopA, setErrorText)
                            const [aToB, A] = await getInfoBetween(stopA, stopB, setErrorText)
                            const [bToC, B] = await getInfoBetween(stopB, stopC, setErrorText)
                            const [cToDestination, C] = await getInfoBetween(stopC, destination, setErrorText)
                            if (originToA && aToB && bToC && cToDestination) {
                                //info.stops = `Passing through ${A}, ${B}, and ${C}`
                                info.stops = `Passing through ${stopA}, ${stopB}, and ${stopC}`
                                totalSeconds = originToA.seconds + aToB.seconds + bToC.seconds + cToDestination.seconds
                                totalMiles = originToA.miles + aToB.miles + bToC.miles + cToDestination.miles
                            }
                            else {
                                setErrorText("Could not determine flight path")
                                return
                            }
                        }
                        consoleLog("TOTAL SECONDS: " + totalSeconds)
                        const hours = "" + parseInt(totalSeconds / 3600)
                        const minutes = "" + parseInt((totalSeconds - hours * 3600) / 60)
                        const cost = costPerHour * totalSeconds / 3600
                        const carbon = carbonPerHour * totalSeconds / 3600
                        const recs = recsPerHour * totalSeconds / 3600
                        info.origin = origin
                        info.destination = destination
                        info.duration = `${hours}:${minutes.padStart(2, "0")}`
                        info.distance = totalMiles
                        info.cost = "$" + cost.toFixed(2)
                        info.carbon = carbon.toFixed(2)
                        info.recs = recs.toFixed(2)
                        info.aircraftType = assistiveData?.aircraftType
                        navigate(navigation, "Flight Details", { info })
                    }
                    }
                />
                <LineBreak height="5%" />
            </Section>
            <NavBar navigation={navigation} selected="home" />
        </SafeArea>
    )
}

async function getTravelInfo(html) {
    try {
        html = html.replace("async", "") //get rid of tags the parser can't parse
        const parser = new DOMParser()
        const doc = parser.parseFromString(html, "text/html")
        const rawflighttime = doc.getElementById("flyingtime").textContent.split(" ")
        let flighttime = ""
        let seconds = 0
        if (rawflighttime.length > 2) { //normal
            seconds = rawflighttime[0] * 60 * 60 + rawflighttime[2] * 60
            flighttime = `${rawflighttime[0]}:${rawflighttime[2].padStart(2, "0")} hours`
        }
        else { //places are close together, only minutes
            seconds = rawflighttime[0] * 60
            flightttime = `${rawflighttime[0].padStart(2, "0")} hours`
        }
        const ind = html.indexOf("miles")
        const sliceA = html.substring(ind - 10, ind)
        const distance = parseInt(sliceA.substring(sliceA.indexOf(">") + 1).replace(",", ""))
        const originInd = html.indexOf("The flight time from ") + 21
        const separatorInd = originInd + html.substring(originInd).indexOf(" to ")
        const destinationInd = separatorInd + 4
        const destinationEndInd = separatorInd + html.substring(separatorInd).indexOf(" is:")
        const origin = html.substring(originInd, separatorInd)
        const destination = html.substring(destinationInd, destinationEndInd)

        consoleLog("SECONDS: ", seconds)

        return {
            success: true,
            decodedOrigin: origin,
            decodedDestination: destination,
            distance, seconds,
            duration: flighttime,
        }
    }
    catch (err) {
        consoleLog(err)
        return {
            success: false
        }
    }
}

export default CustomFlight2