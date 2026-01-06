import React from "react"
import {
    Text,
    StyleSheet,
    Switch,
    Alert,
    View,
    PermissionsAndroid,
    Platform,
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
import { navigate, getPreviousPage } from "../modules/navigate.js";
import { resetData } from "../modules/data.js"
import { callApi, validateSession } from "../axiosAPI.js"
import { useIsFocused } from "@react-navigation/native";
import { setCameraPermission } from "../redux/permissionsSlice.js"
import { getGlobalCache } from "../modules/cache.js"
import { getFlight, lookup } from "../modules/parseFlight.js"
import { consoleLog } from "../modules/util.js"
import SafeArea from "../components/SafeArea.jsx"

const FLIGHTAWARE_REGEX = /^[a-zA-Z]+[0-9]+[a-zA-Z]*$/

const userStorage = new MMKVLoader().withEncryption().initialize()

const DUMMY_CPH = 10

function CustomFlight1({ navigation, route }) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const dispatch = useDispatch()

    const timeIcon = require("../assets/images/timeIcon.png")
    const takeoffIcon = require("../assets/images/originIcon.png")
    const descentIcon = require("../assets/images/destinationIcon.png")
    const aircraftTail = require("../assets/images/tail.png")

    const [tailNumber, setTailNumber] = useState("")
    const [errorText, setErrorText] = useState("")

    return (
        <SafeArea style={styles.body}>
            <Header navigation={navigation} />
            <LineBreak height="15%" />
            <Section height="70%" title={route.params?.isVoluntary != true ? "Flight not found" : "   Let's find your flight"}
                navigation={navigation}>

                <View>
                    <FormTextArea
                        placeholder="NNN123"
                        type="number"
                        icon={aircraftTail}
                        iconOpacity={0.5}
                        yShift={-5}
                        onChangeText={(txt) => {
                            const regexRes = FLIGHTAWARE_REGEX.exec(txt)
                            const str = regexRes ? regexRes[0] : null
                            if (txt != "" && str === null) {
                                consoleLog(txt, " - ", str)
                                setTailNumber("")
                                setErrorText("Tail number is invalid")
                            } else {
                                consoleLog(txt, " - ", str)
                                setErrorText("")
                                setTailNumber(str)
                            }
                        }}
                    />
                    <Text style={styles.formErrorText}>
                        {errorText}
                    </Text>
                    <LineBreak height="-3%" />

                    <BigButton
                        title="Go"
                        color="#73A566"
                        onPress={async () => {
                            if (tailNumber == "") {
                                setErrorText("Required")
                                return false
                            }
                            if (errorText != "") {
                                return false
                            }

                            getFlight(tailNumber, dispatch, navigation, "Custom Flight 2")

                        }}
                    />
                </View>


            </Section>
            <NavBar navigation={navigation} selected="home" />
        </SafeArea>
    )
}

export default CustomFlight1