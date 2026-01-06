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

function DisplayRoutedFlight({info, roundTrip}) {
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
                    <Text numberOfLines={1}  style={[styles.normalText, { color: COLORS.GREY }]}>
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

function DisplayTimedFlight({info, roundTrip}) {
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
function DisplayPaymentScreen({ componentId, info, dispatch, createPaymentSheet }) {
    const [roundTrip, setRoundTrip] = useState(false)
    const [percent, setPercent] = useState(100)
    const [custom, setCustom] = useState(false)
    const infoIcon = require("../assets/images/infoIcon.png")
    const cost = Math.floor(percent * parseFloat(info.cost.substring(1)) * (roundTrip ? 2 : 1))
    const [canOpen, setCanOpen] = useState(true)
    const displayCost = "$" + (Math.floor(cost) / 100).toFixed(2)
    const isRoutedFlight = info.origin && info.destination
    consoleLog("INFO: ")
    //consoleLog(info)
    //consoleLog("STOPS: ", info.stops)
    //info.registration


    const checked = useSharedValue(0)

    function setCheckboxOpacity() {
        checked.value = withSpring(checked.value == 0 ? 1 : 0, fasterSpringSettings)
    }

    return <View style={styles.pageContainer}>
        <Section height={Platform.isPad ? "75%" : "68%"} componentId={componentId} title={info.old_flight ? "Payment History" : (info.registration ? info.registration : "New Flight")} >
            {isRoutedFlight ? <DisplayRoutedFlight info={info} roundTrip={roundTrip}/> : <DisplayTimedFlight info={info} roundTrip={roundTrip}/>}
            <View style={styles.sectionScrollContainer}>
                <Text style={[styles.normalText, { textAlign: "center" }]}>
                    Choose Offset Amount
                </Text>
                <LineBreak height="1%" />
                <View style={styles.offsetButtonContainer}>
                    <OffsetButton
                        text="33%"
                        letterSpacing={2}
                        onPress={() => {
                            setPercent(33)
                            setCustom(false)
                        }}
                        visible={!custom && percent == 33}
                    />
                    <OffsetButton
                        text="66%"
                        letterSpacing={2}
                        onPress={() => {
                            setPercent(66)
                            setCustom(false)
                        }}
                        visible={!custom && percent == 66}
                    />
                    <OffsetButton
                        text="100%"
                        letterSpacing={2}
                        onPress={() => {
                            setPercent(100)
                            setCustom(false)
                        }}
                        visible={!custom && percent == 100}
                    />
                    <OffsetButton
                        text="CUSTOM"
                        letterSpacing={-1}
                        onPress={() => {
                            setCustom(true)
                        }}
                        visible={custom}
                    />
                </View>
                {custom &&
                    <View>
                        <LineBreak height="5%" />
                        <View style={styles.customPaymentContainer}>
                            <Text style={[styles.customPaymentText, { marginLeft: "5%" }]}>Custom Amount: </Text>
                            <TextInput style={styles.customPaymentInput} value={percent + ""} onChangeText={(txt) => {
                                if (txt.length == 0 || txt == "100" || (/^[0-9]*$/.exec(txt) && parseInt(txt) <= 100 && txt.length < 3)) {
                                    setPercent(txt)
                                }
                            }} keyboardType="numeric" />
                            <Text style={styles.customPaymentText}>%</Text>
                        </View>
                        <LineBreak height="-3%" />
                    </View>

                }
                <LineBreak height="5%" />
                <Checkbox
                    checked={checked}
                    label="Round Trip"
                    style={{ marginLeft: "5%", marginRight: "auto" }}
                    onPress={() => {
                        consoleLog("pressed")
                        setCheckboxOpacity()
                        setRoundTrip(!roundTrip)
                    }}
                />
                <LineBreak height="3%" />
                <BigButton
                    title={"PAY " + displayCost}
                    textStyle={{ letterSpacing: 2 }}
                    color={COLORS.GREEN_A}
                    onPress={async () => {
                        if (!canOpen) {
                            return
                        }
                        setCanOpen(false)
                        consoleLog("cost:", cost)
                        if (cost < 50) {
                            Alert.alert("Payment Unavailable", "Offset must be over $0.50")
                            setCanOpen(true)
                            return
                        }
                        consoleLog("RECS PAY: ", info.recs, "CARBON: ", info.carbon)
                        consoleLog("info", info)

                        const flightData = {...info}
                        const opened = await createPaymentSheet(cost, percent, info.recs, info.carbon, flightData)
                        setCanOpen(true)
                        //navigate(componentId, "Payment", { info: info })
                    }}
                />

                <LineBreak height="1%" />
                <Pressable style={styles.learnMoreContainer}
                    onPress={() => {
                        displayLearnMore()
                    }}
                >
                    <Image source={infoIcon} style={styles.infoIcon} />
                    <Text style={styles.learnMore}>Learn More</Text>
                </Pressable>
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

function DisplaySuccess({ componentId }) {
    const checkmarkCircle = require("../assets/images/checkmarkCircle.png")
    return (
        <Section height="70%">
            <LineBreak height="5%"/>
            <View style={styles.imageAndText}>
                <Image source={checkmarkCircle} style={styles.checkmarkCircle} />
                <Text style={[styles.successMessage]}>
                    Payment Sent
                </Text>
            </View>
            <LineBreak height="3%"/>
            <Text style={[styles.normalText]}>
                Your offset transaction is successful. Thank you for your contribution. A CO2 offset receipt will be delivered to the provided email at the end of the month which will include all transactions. If you would like more details of how offsets work please visit our website noted below.
            </Text>
            <BigButton
                title="Continue"
                color={COLORS.GREEN_A}
                onPress={async () => {
                    navigate(componentId, "Homepage")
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

function DisplayError({ componentId, message }) {
    const xCircle = require("../assets/images/xCircle.png")

    return (
        <Section height="30%" componentId={componentId}>
            <LineBreak height="4%"/>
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


function FlightDetails({ componentId, route, props }) {
    const {info, redirect_status, returnURL} = props
    if (redirect_status == "succeeded") { //stripe redirect
        return (<SafeArea style={styles.body}>
            <Header componentId={componentId} />
            <LineBreak height="5%" />
            <DisplaySuccess componentId={componentId} />
            <NavBar componentId={componentId} selected="home" />
        </SafeArea>)
    }
    if (info == undefined) {
        if (redirect_status != undefined && returnURL != undefined) { //cashapp declined or something
            info = decodeURL(route.params.returnURL)
            //consoleLog(info)
        }
        else { //not a redirect from stripe
            return <SafeArea style={styles.body}>
                <Header componentId={componentId} />
                <LineBreak height="5%" />
                <BadRequest componentId={componentId} />
                <NavBar componentId={componentId} selected="home" />
            </SafeArea>
        }
    }
    const username = userStorage.getString("username")
    const email = userStorage.getString("email")
    const session = userStorage.getString("session")
    //consoleLog(info)

    const dispatch = useDispatch()
    const { percent, money } = useSelector((state) => state.payment)
    const [state, setState] = useState(paymentState.unattempted)
    const { initPaymentSheet, presentPaymentSheet, confirmPaymentSheetPayment, handleURLCallback } = useStripe()

    const handleDeepLink = useCallback(
        async (url) => {
            if (url) {
                const stripeHandled = await handleURLCallback(url)
                if (stripeHandled) {
                    consoleLog("Stripe redirect successful")
                }
            }
        }, [handleURLCallback]
    )

    useEffect(() => { // handling return urls: https://stripe.com/docs/payments/accept-a-payment?platform=react-native&ui=payment-sheet#react-native-set-up-return-url
        const getUrlAsync = async () => {
            const initialUrl = await Linking.getInitialURL()
            handleDeepLink(initialUrl)
        }

        getUrlAsync();

        const deepLinkListener = Linking.addEventListener('url', (event) => {
            handleDeepLink(event.url);
        })

        return () => deepLinkListener.remove(); //cleanup function, called on re-render or component removal
    }, [handleDeepLink]) //second param --> dependency, call when handleDeepLink changes

    useEffect(() => {
        const key = getDefaults().publishableKey
        initStripe(
            {
                publishableKey: key
            }
        )

        const cache = getGlobalCache("aircraft")
        consoleLog("Set viewed to true")
        cache.setViewed(info?.fa_flight_id)
        consoleLog(info?.fa_flight_id)


        userStorage.setString("aircraftCacheData", JSON.stringify(cache))
    }, []) //called every re-render


    //returns true if succeeded, false otherwise
    async function getPaymentInfo(cost, offset_percent, recs, carbon, flightData) {
        consoleLog("Requesting payment: ")
        const response = await callApi({

            url: "/request-payment",
            method: "post",

            data: {
                username: username,
                session: session,
                cost: parseInt(cost),
                offset_percent: parseInt(offset_percent),
                recs: parseInt(recs),
                carbon: parseInt(carbon),
                flightData: flightData,
            }
        })

        consoleLog("Raw payment response:")
        consoleLog(response.data)

        const res = {
            success: response.data.success,
            clientSecret: response.data.clientSecret,
            ephemeralKeySecret: response.data.ephemeralKeySecret,
            publishableKey: response.data.publishableKey,
            customerId: response.data.customerId,
            message: response.data.message,
        }

        consoleLog("Payment Request Response:")
        consoleLog(res)
        return res
    }

    const createPaymentSheet = async (cost, offset_percent, recs, carbon, flightData) => {
        consoleLog("Trying a cost of ", cost)
        const {
            clientSecret,
            ephemeralKeySecret,
            customerId,
            publishableKey,
        } = await getPaymentInfo(cost, offset_percent, recs, carbon, flightData)

        if (!clientSecret) {
            setState("Payment is unavailable for this flight")
            return
        }
        //error is optional
        let paymentData = {
            merchantDisplayName: "Green Skies",
            returnURL: "greenskies://FlightDetails/" + encodeURL(info),
            customerId: customerId,
            customerEphemeralKeySecret: ephemeralKeySecret,
            paymentIntentClientSecret: clientSecret,
            allowsDelayedPaymentMethods: true, //complete payment after a delay, like SEPA Debit and Sofort.

            billingDetailsCollectionConfiguration: {
                name: PaymentSheet.CollectionMode.NEVER,
                email: PaymentSheet.CollectionMode.NEVER,
                address: PaymentSheet.AddressCollectionMode.NEVER,
                attachDefaultsToPaymentMethod: true
            },
            //style
            appearance: {
                font: "Montserrat-Medium",
                colors: {
                    primary: COLORS.GREEN_A,
                    background: '#000000',
                    componentBackground: COLORS.DARKEST_GREY,
                    componentBorder: COLORS.DARKEST_GREY,
                    secondaryText: COLORS.GREY,
                    componentText: COLORS.GREY,
                    placeholderText: COLORS.DARK_GREY,
                    icon: COLORS.GREEN_B,
                }
            }
        }
        if (email != undefined && email != "" && email.toLowerCase() != "none") {
            paymentData.defaultBillingDetails = {
                email: email ? email : undefined,
            }
        }
        const { error } = await initPaymentSheet(paymentData)
        if (!error) {
            consoleLog("Created payment sheet")
        }
        else {
            consoleLog(error)
            setState("Payment is unavailable")
            return false
        }

        openPaymentSheet()

        return true
    }

    const openPaymentSheet = async () => {
        const { error } = await presentPaymentSheet()

        if (error) {
            consoleLog(error)
            if (error.code != "Canceled") {
                setState("Payment is not available for this flight.")
            }
        } else {
            //confirmPaymentSheetPayment()
            setState(paymentState.success)
        }
    }

    const Display = () => {
        consoleLog(state)
        switch (state) {
            case paymentState.unattempted:
                return <DisplayPaymentScreen info={info} componentId={componentId} dispatch={dispatch} createPaymentSheet={createPaymentSheet} />
            case paymentState.loading:
                return <DisplayLoading />
            case paymentState.success:
                return <DisplaySuccess componentId={componentId} />
            default:
                return <DisplayError message={state} componentId={componentId} />
        }
    }

    return (
        <SafeArea style={styles.body}>
            <BackgroundImage />
            <Header componentId={componentId} />
            <LineBreak height={Platform.isPad ? "0%": "5%"} />
            <Display />
            <NavBar componentId={componentId} selected="home" />
        </SafeArea>
    )
}



export default FlightDetails
