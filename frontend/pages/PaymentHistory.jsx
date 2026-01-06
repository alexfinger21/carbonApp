import { useRef, useState, useEffect, useCallback, React } from "react"
import {
    Image,
    ImageBackground,
    StatusBar,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    TextInput,
    Linking,
    Alert,
    Platform,
} from "react-native"

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import { StripeProvider, CardForm, useStripe, PaymentSheet, initStripe } from "@stripe/stripe-react-native"

import { callApi, validateSession } from "../axiosAPI.js"


import { Provider, useSelector, useDispatch } from "react-redux"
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
import DataRow from "../components/DataRow.jsx"
import { logOut, navigate } from "../modules/navigate.js"
import BadRequest from "../components/BadRequest.jsx"

import { displayTime, displayClock, displayLearnMore, consoleLog, fasterSpringSettings, displayDate, COLORS } from "../modules/util.js"
import { Pressable } from "react-native"

import { stripeInfo, offsetDescription, getDefaults, CACHE_SIZE } from "../modules/constants.js"

import Animated, { useSharedValue, withSpring } from "react-native-reanimated"
import { getGlobalCache } from "../modules/cache.js"
import BackgroundImage from "../components/BackgroundImage.jsx"
import SafeArea from "../components/SafeArea.jsx"

const userStorage = new MMKVLoader().withEncryption().initialize()

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const isInUs = timeZone.startsWith('America/')

const numberOnlyRegex = /^[0-9]+$/

const paymentState = {
    unattempted: 0,
    loading: 1,
    success: 2,
    error: 3,
}

function DisplayText({ text }) {
    if (text) {
        return (
            <Text style={[styles.normalText, { textAlign: "center", color: COLORS.GREY }]}>
                {text}
            </Text>
        )
    }
    return
}

//creates a returnURL for stripe
function encodeURL(info) {
    return encodeURIComponent(JSON.stringify(info))
}

//parses a returnURL from stripe
function decodeURL(url) {
    return JSON.parse(decodeURIComponent(url))
}

function DisplayDeparture({ departureTime }) {
    if (departureTime) {
        return (
            <DataRow field="Departure" value={displayTime(new Date(departureTime))} />
        )
    }
}

function DisplayAircraft({ aircraftType }) {
    if (aircraftType) {
        return (
            <DataRow field="Aircraft" value={aircraftType} />
        )
    }
}

function OffsetButton({ text, onPress, visible, letterSpacing = 0 }) {
    return (<TouchableOpacity style={[styles.offsetButton, { backgroundColor: visible ? COLORS.GREEN_A : COLORS.DARKER_GREY }]} onPress={onPress}>
        <Text style={[styles.offsetButtonText, { letterSpacing: letterSpacing }]}>
            {text}
        </Text>
    </TouchableOpacity>)
}

function DisplayRoutedFlight({ info, roundTrip }) {
    const travelIcon = require("../assets/images/travelIcon.png")

    return (<View>
        <DisplayText text={info.stops} />
        <View style={{
            flexDirection: "row",
            paddingHorizontal: "5%",
            flex: 1,
        }}>
            <View style={{ flex: 1, flexDirection: "column", gap: 3 }}>
                {info.departure ?
                    <Text numberOfLines={1} style={[styles.normalText, { color: COLORS.GREY }]}>
                        {displayDate(new Date(info.departure), false)}
                    </Text>
                    : <></>
                }
                <Text style={styles.massiveText} adjustsFontSizeToFit={true} numberOfLines={1}>
                    {info.origin.length < 8 ? info.origin : info.origin.substring(0, 6) + "..."}
                </Text>
                {
                    info.departure ?
                        <Text style={[styles.normalText, { color: COLORS.GREY }]}>
                            {displayClock(new Date(info.departure))}
                        </Text>
                        : <></>
                }

            </View>
            <View style={{ flex: 1, gap: 3 }}>
                <Image source={travelIcon} tintColor={COLORS.
                    GREY} style={{
                        width: "100%",
                        height: "100%",
                        resizeMode: "contain"
                    }} />
                {
                    info.arrival && info.destination ?
                        <Text style={[styles.normalText, { color: COLORS.GREY, position: "absolute", bottom: 0, textAlign: "center" }]}>
                            {info.duration}
                        </Text>
                        : <></>
                }

            </View>
            <View style={{ flex: 1, gap: 3 }}>
                {info.arrival ?
                    <Text numberOfLines={1} style={[styles.normalText, { color: COLORS.GREY, textAlign: "right" }]}>
                        {displayDate(new Date(info.arrival), false)}
                    </Text>
                    : <></>
                }
                <Text style={[styles.massiveText, { textAlign: "right" }]} adjustsFontSizeToFit={true} numberOfLines={1}>
                    {info.destination.length < 8 ? info.destination : info.destination.substring(0, 6) + "..."}
                </Text>
                {info.arrival ?

                    <Text style={[styles.normalText, { color: COLORS.GREY, textAlign: "right" }]}>
                        {displayClock(new Date(info.arrival))}
                    </Text>
                    : <></>
                }
            </View>
        </View>
        {info.arrival == undefined && info.departure == undefined ?
            <Text style={[styles.normalText, { color: COLORS.GREY, textAlign: "center" }]}>
                {info.duration}
            </Text>
            : <></>
        }

        <View style={styles.dividerContainer}>
            <View style={[styles.dividerRectangle, { backgroundColor: COLORS.DARKEST_GREY }]}></View>
            <View style={[styles.dividerRectangle, { backgroundColor: COLORS.DARKEST_GREY }]}></View>
        </View>

        <View style={styles.dividerContainer}>

        </View>



        <View style={{
            flexDirection: "row",
            paddingHorizontal: "5%",
            flex: 1,
        }}>
            <View style={{ flex: 1, flexDirection: "column" }}>
                <Text style={[styles.smallText, { color: COLORS.GREY }]}>
                    Distance
                </Text>
                <Text style={[styles.normalText, { color: COLORS.LIGHT_GREY }]}>
                    {info.distance + " miles"}
                </Text>

            </View>
            <View style={{ flex: 2 }}>
                <Text style={[styles.smallText, { color: COLORS.GREY, textAlign: "right" }]}>
                    Total CO2
                </Text>
                <Text style={[styles.normalText, { color: COLORS.LIGHT_GREY, textAlign: "right" }]}>
                    {info.carbon ? info.carbon * (roundTrip ? 2 : 1) + " Ibs" : ""}
                </Text>
            </View>
        </View>

        <View style={styles.dividerContainer}>
            <View style={[styles.dividerRectangle, { backgroundColor: COLORS.DARKEST_GREY }]}></View>
            <View style={[styles.dividerRectangle, { backgroundColor: COLORS.DARKEST_GREY }]}></View>
        </View>

        <LineBreak height="4%" />
    </View>)
}

function DisplayTimedFlight({ info, roundTrip }) {
    return (
        <View>
            <View style={{
                flexDirection: "row",
                paddingHorizontal: "5%",
                flex: 1,
            }}>
                <View style={{ flex: 1, flexDirection: "column" }}>
                    <Text style={[styles.smallText, { color: COLORS.GREY }]}>
                        Duration
                    </Text>
                    <Text style={[styles.normalText, { color: COLORS.LIGHT_GREY }]}>
                        {info.duration}
                    </Text>

                </View>
                <View style={{ flex: 2 }}>
                    <Text style={[styles.smallText, { color: COLORS.GREY, textAlign: "right" }]}>
                        Total CO2
                    </Text>
                    <Text style={[styles.normalText, { color: COLORS.LIGHT_GREY, textAlign: "right" }]}>
                        {info.carbon ? info.carbon * (roundTrip ? 2 : 1) + " Ibs" : ""}
                    </Text>
                </View>
            </View>

            <View style={styles.dividerContainer}>
                <View style={[styles.dividerRectangle, { backgroundColor: COLORS.DARKEST_GREY }]}></View>
                <View style={[styles.dividerRectangle, { backgroundColor: COLORS.DARKEST_GREY }]}></View>
            </View>

            <LineBreak height="4%" />
        </View>
    )
}

/*
<Text style={styles.normalText}>
                    {info.origin && info.destination ? "From " + info.origin + " to " + info.destination : ""}
                </Text>
                <DisplayText text={info.stops} />
                */


//MARK: PAYMENT SCREEN
function DisplayPaymentScreen({ navigation, info }) {
    const [roundTrip, setRoundTrip] = useState(false)
    const [percent, setPercent] = useState(100)
    const [custom, setCustom] = useState(false)
    const infoIcon = require("../assets/images/infoIcon.png")
    const cost = Math.floor(percent * parseFloat(info.cost.substring(1)) * (roundTrip ? 2 : 1))
    const [canOpen, setCanOpen] = useState(true)
    const displayCost = "$" + (Math.floor(cost) / 100).toFixed(2)
    const isRoutedFlight = info.origin && info.destination
    consoleLog("INFO: ")
    consoleLog(info)
    //consoleLog("STOPS: ", info.stops)
    //info.registration


    const checked = useSharedValue(0)

    function setCheckboxOpacity() {
        checked.value = withSpring(checked.value == 0 ? 1 : 0, fasterSpringSettings)
    }

    return <View style={styles.pageContainer}>
        <Section height={Platform.isPad ? "75%" : "68%"} navigation={navigation} title={info.old_flight ? "Payment History" : (info.registration ? info.registration : "New Flight")} >
            {isRoutedFlight ? <DisplayRoutedFlight info={info} roundTrip={roundTrip} /> : <DisplayTimedFlight info={info} roundTrip={roundTrip} />}
            <View style={styles.sectionScrollContainer}>
                <View style={{ flex: 1, gap: 3 }}>
                    <View style={{
                        flexDirection: "row",
                        paddingHorizontal: "5%",
                        flex: 1,
                    }}>
                        <View style={{ flex: 1, flexDirection: "column" }}>
                            <Text style={[styles.smallText, { color: COLORS.GREY }]}>
                                Offset Amount
                            </Text>
                            <Text style={[styles.normalText, { color: COLORS.LIGHT_GREY }]}>
                                {info.offset_percent + "%"}
                            </Text>

                        </View>
                        <View style={{ flex: 2 }}>
                            <Text style={[styles.smallText, { color: COLORS.GREY, textAlign: "right" }]}>
                                Total Offset
                            </Text>
                            <Text style={[styles.normalText, { color: COLORS.LIGHT_GREY, textAlign: "right" }]}>
                                {"$" + Number.parseFloat(info.cost).toFixed(2)}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        </Section>
    </View>
}


function DisplayLoading() {
    return (
        <Section height="70%">
            <Text style={[styles.bigText, styles.centered]}>
                Sending payment...
            </Text>
            <LineBreak height="3%" />
            <ActivityIndicator size="large" color="#73A566" style={styles.activityIndicator} />
        </Section>
    )
}

function DisplaySuccess({ navigation }) {
    const checkmarkCircle = require("../assets/images/checkmarkCircle.png")
    return (
        <Section height="70%">
            <LineBreak height="5%" />
            <View style={styles.imageAndText}>
                <Image source={checkmarkCircle} style={styles.checkmarkCircle} />
                <Text style={[styles.successMessage]}>
                    Payment Sent
                </Text>
            </View>
            <LineBreak height="3%" />
            <Text style={[styles.normalText]}>
                Your offset transaction is successful. Thank you for your contribution. A CO2 offset receipt will be delivered to the provided email at the end of the month which will include all transactions. If you would like more details of how offsets work please visit our website noted below.
            </Text>
            <BigButton
                title="Continue"
                color={COLORS.GREEN_A}
                onPress={async () => {
                    navigation.navigate("Homepage")
                }}
            />
            <BigButton
                title="More Details"
                color={COLORS.DARK_GREY}
                onPress={async () => {
                    const url = "https://skies.green"
                    Linking.canOpenURL(url).then(supported => {
                        if (supported) {
                            Linking.openURL(url)
                        }
                        else {
                            displayLearnMore()
                        }
                    })
                }}
            />

        </Section>
    )
}

function DisplayError({ navigation, message }) {
    const xCircle = require("../assets/images/xCircle.png")

    return (
        <Section height="30%" navigation={navigation}>
            <LineBreak height="4%" />
            <View style={styles.imageAndText}>
                <Image source={xCircle} style={styles.checkmarkCircle} />
                <Text style={[styles.successMessage]}>
                    Sorry!
                </Text>
            </View>
            <Text style={[styles.normalText, { width: "80%", textAlign: "center" }]}>
                {message != undefined && message != "" ? message : "Payment is unavailable for this flight"}
            </Text>
        </Section>
    )
}


function PaymentHistory({ navigation, route }) {
    let info = route.params.info
    consoleLog(info)
    if (route.params.redirect_status == "succeeded") { //stripe redirect
        return (<SafeArea style={styles.body}>
            <Header navigation={navigation} />
            <LineBreak height="5%" />
            <DisplaySuccess navigation={navigation} />
            <NavBar navigation={navigation} selected="home" />
        </SafeArea>)
    }
    if (info == undefined) {
        if (route.params.redirect_status != undefined && route.params.returnURL != undefined) { //cashapp declined or something
            info = decodeURL(route.params.returnURL)
            consoleLog(info)
        }
        else { //not a redirect from stripe
            return <SafeArea style={styles.body}>
                <Header navigation={navigation} />
                <LineBreak height="5%" />
                <BadRequest navigation={navigation} />
                <NavBar navigation={navigation} selected="home" />
            </SafeArea>
        }
    }
    const username = userStorage.getString("username")
    const email = userStorage.getString("email")
    const session = userStorage.getString("session")

    const dispatch = useDispatch()
    const { percent, money } = useSelector((state) => state.payment)


    return (
        <SafeArea style={styles.body}>
            <BackgroundImage />
            <Header navigation={navigation} />
            <LineBreak height={Platform.isPad ? "0%" : "5%"} />
            <DisplayPaymentScreen info={info} navigation={navigation} dispatch={dispatch} />
            <NavBar navigation={navigation} selected="home" />
        </SafeArea>
    )
}



export default PaymentHistory
