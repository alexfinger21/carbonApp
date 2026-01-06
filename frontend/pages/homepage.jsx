import React, { useEffect, useRef, useState } from "react"

import {
    Image,
    StatusBar,
    Text,
    View,
    Pressable,
    Linking,
    TouchableOpacity,
    Platform
} from "react-native"
import Animated, { useSharedValue } from 'react-native-reanimated'


import MMKVStorage, { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import { callApi, validateSession } from "../axiosAPI.js"

import { setFormError, setFlightNumber, setFlightType } from "../redux/identSlice.js"

import { Provider, useSelector, useDispatch } from "react-redux"

import styles, { Colors } from "../styles/mainStyles.js"

import DropShadow from "react-native-drop-shadow"

import Section from "../components/Section.jsx"
import Checkbox from "../components/Checkbox.jsx"
import FormTextArea from "../components/FormTextArea.jsx"
import Header from "../components/Header.jsx"
import Divider from "../components/Divider.jsx"
import LineBreak from "../components/LineBreak.jsx"
import NavBar from "../components/NavBar.jsx"

import { navigate, logOut } from "../modules/navigate.js"
import { resetData } from "../modules/data.js"
import { getFlight } from "../modules/parseFlight.js"
import { COLORS, consoleLog, lazyLoadPayments, useAppState } from "../modules/util.js"
import Topbar from "../components/Topbar.jsx"
import ImageButton from "../components/ImageButton.jsx"
import { getGlobalCache } from "../modules/cache.js"
import BackgroundImage from "../components/BackgroundImage.jsx"
import BigButton from "../components/BigButton.jsx"
import MediumButton from "../components/MediumButton.jsx"
import { setPaymentHistory, setPaymentHistoryFullDisplay } from "../redux/paymentHistorySlice.js"
import DynamicButtonViewer from "../components/DynamicButtonViewer.jsx"
import SafeArea from "../components/SafeArea.jsx"

const FLIGHTAWARE_REGEX = /^[a-zA-Z]+[0-9]+[a-zA-Z]*$/
const userStorage = new MMKVLoader().withEncryption().initialize()

function FlightTypeSelection({ opt, onClick }) {
    return (
        <DropShadow style={[styles.flightTypeToggle, styles.toggleShadow]}>
            <TouchableOpacity onPress={() => onClick("Private")} style={[styles.flightTypePrivate, { backgroundColor: opt == "Private" ? Colors.GREEN : Colors.GREY }]}>
                <Text style={[styles.flightTypeText, { color: opt == "Private" ? Colors.LIGHT_GREY : Colors.BLACK }]}>Private</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onClick("Commercial")} style={[styles.flightTypeCommercial, { backgroundColor: opt == "Commercial" ? Colors.GREEN : Colors.GREY }]}>
                <Text style={[styles.flightTypeText, { color: opt == "Commercial" ? Colors.LIGHT_GREY : Colors.BLACK }]}>Commercial</Text>
            </TouchableOpacity>
        </DropShadow>
    )
}

function RecentFlights({ componentId, style, flights }) {
    const icon = require("../assets/images/flightIcon.png")
    const arrow = require("../assets/images/arrow.png")

    return flights.map((fl, i) => {
        const date = new Date(fl.arrival)

        const year = date.getUTCFullYear()
        const month = String(date.getUTCMonth() + 1).padStart(2, '0') // Months are zero-based
        const day = String(date.getUTCDate()).padStart(2, '0')

        const formattedTime = `${year}-${month}-${day}`

        return (
            <TouchableOpacity key={i} style={[styles.flightContainer, { marginLeft: "7%" }]} onPress={() => {
                navigate(componentId, "Flight Details", { info: fl })
            }}>
                <Image source={icon} style={styles.flightIcon} />
                <View style={styles.flightTextContainer}>
                    <Text style={[styles.normalText, styles.bold]}>
                        {`${formattedTime}, at ${fl.duration}`}
                    </Text>
                    <Text style={styles.normalText} numberOfLines={1}>
                        {`To ${fl.destination}`}
                    </Text>
                </View>
            </TouchableOpacity>
        )
    })
}

/*
            <View style={styles.homepageButtonContainer}>
             <ImageButton
                  image={leaderboardPageIcon}
                  color="#73A566"
                  style={buttonStyle}
                  imageStyle={styles.leaderboardButtonImage}
                  onPress={async () => {
                        navigate(navigation, "Leaderboard")
                   }}
                />
             <ImageButton
                  image={leaderboardPageIcon}
                  color="#73A566"
                  style={buttonStyle}
                  imageStyle={styles.leaderboardButtonImage}
                  onPress={async () => {
                        navigate(navigation, "Leaderboard")
                   }}
                />
            </View>
            */

/*
<View style={styles.checkboxContainer}> 
                <MediumButton title="Payment History" color={COLORS.BLACK} textcolor={COLORS.GREY} onPress={() => {
                        dispatch(setPaymentHistoryFullDisplay(!paymentHistoryFullDisplay))
                    }}>
                </MediumButton>
                <MediumButton title="Payment History" color={COLORS.BLACK} textcolor={COLORS.GREY} onPress={() => {
                        dispatch(setPpaymentaymentHistoryFullDisplay(!paymentHistoryFullDisplay))
                    }}>
                </MediumButton>
            </View>
            */

let heightVal = 0
function Homepage({ navigation, componentId, route }) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")
    const firstLoad = userStorage.getBool("firstLoad")

    const aircraftTail = require("../assets/images/tail.png")
    const paymentHistoryIcon = require("../assets/images/paymentHistoryIcon.png")

    const leaderboardPageIcon = require("../assets/images/leaderboardIcon.png")
    const buttonStyle = { backgroundColor: COLORS.LIGHT_GREEN, width: "40%", borderRadius: 20, aspectRatio: 1, marginLeft: "inherit", marginRight: "inherit" }

    const aircraftCache = getGlobalCache("aircraft") // --> need to make this live reload when more flights are searched for
    //consoleLog("CACHE ON HOMEPAGE", aircraftCache)

    const dispatch = useDispatch()
    const { paymentHistory, paymentHistoryFullDisplay } = useSelector(state => state.paymentHistory)
    const [morePayments, setMorePayments] = useState(true)
    const [showLoading, setShowLoading] = useState(true)
    const [atBottom, setAtBottom] = useState(0) 
    useEffect(() => {
        (async () => {
            const payments = await lazyLoadPayments(username, session, 0, 5)
    
            //Potential for bugs here
            if (payments.data) {
                for (const [i, v] of Object.entries(payments.data)) {
                    const dictEntry = {}
                    dictEntry.p_id = v[0]
                    dictEntry.offset_percent = v[2]
                    dictEntry.cost = String(v[3])
                    dictEntry.recs = v[4]
                    dictEntry.carbon = v[6]
                    dictEntry.aircraftType = v[9]
                    dictEntry.arrival = v[10]
                    dictEntry.departure = v[11]
                    dictEntry.destination = v[12]
                    dictEntry.distance = v[13]
                    dictEntry.duration = v[14]
                    dictEntry.fa_flight_id = v[15]
                    dictEntry.flight_number = v[18]
                    dictEntry.iata = v[18]
                    dictEntry.icao = v[18]
                    dictEntry.origin = v[19]
                    dictEntry.registration = v[20]
                    dictEntry.stops = v[21]
                    dictEntry.old_flight = true
                    payments.data[i] = dictEntry
                }

                payments.data.splice(0, 0, -1, -1)
                payments.data.push(-1, -1)
    
                //consoleLog("payment data", payments)
    
                if (payments.success) {
                    dispatch(setPaymentHistory(payments.data))
                }
            }
        })()
    }, [navigation])

    /*useEffecst(() => {
        if (route.params && route.params.details == 1) {
            consoleLog("deep linking works!!")
        }
    }, [route.params])*/

    
    useEffect(() => {
        if (atBottom && morePayments) {
            (async () => {
                setShowLoading(true)
                const payments = await lazyLoadPayments(username, session, Math.max(0, paymentHistory.length - 4),Math.max(0, paymentHistory.length - 4) + 5)
        
                //Potential for bugs here
                if (payments.data && payments.data.length > 0) {
                    for (const [i, v] of Object.entries(payments.data)) {
                        const dictEntry = {}
                        dictEntry.p_id = v[0]
                        dictEntry.offset_percent = v[2]
                        dictEntry.cost = String(v[3])
                        dictEntry.recs = v[4]
                        dictEntry.carbon = v[6]
                        dictEntry.aircraftType = v[9]
                        dictEntry.arrival = v[10]
                        dictEntry.departure = v[11]
                        dictEntry.destination = v[12]
                        dictEntry.distance = v[13]
                        dictEntry.duration = v[14]
                        dictEntry.fa_flight_id = v[15]
                        dictEntry.flight_number = v[18]
                        dictEntry.iata = v[18]
                        dictEntry.icao = v[18]
                        dictEntry.origin = v[19]
                        dictEntry.registration = v[20]
                        dictEntry.stops = v[21]
                        dictEntry.old_flight = true
                        payments.data[i] = dictEntry
                    }
        
                    const pHist = [...paymentHistory]

                    pHist.splice(pHist.length-3, 0, ...payments.data)
       
        
                    if (payments.success) {
                        dispatch(setPaymentHistory(pHist))
                    }
                } else {
                    setMorePayments(false)
                }
                setShowLoading(false)
            })()

            setTimeout(() => {
                setAtBottom(false)
            }, 500)
        }
    }, [atBottom])
    

    if (firstLoad == true) {
        userStorage.setBool("firstLoad", false)
        setTimeout(async () => {
            if (navigation.getState().routes[1] != undefined && navigation.getState().routes[1].path != undefined) {
                return //navigation through a deep link
            }
            if (userStorage.getBool("rememberMe") != true) {
                userStorage.setBool("rememberMe", false)
                logOut(navigation)
            }
        }, 0)
    }
    setTimeout(async () => {
        //check if session has expired
        if (atBottom != true) {
            if (username == null || session == null || (!await validateSession(username, session))) {
                resetData()
                navigate(componentId, "Login")
            }
        }
    }, 0)

    return (
        <SafeArea style={styles.body}>
            <Header componentId={componentId} />
            <BackgroundImage />
            <Topbar componentId={componentId} />
            <LineBreak height={Platform.isPad ? "8%" : "16%"} />

            <View style={styles.checkboxContainer}>
                <MediumButton
                    title="Payment History"
                    subtitle="click to view"
                    color={"#000"}
                    textColor={COLORS.GREY}
                    subtitleColor={COLORS.DARK_GREY}
                    icon={paymentHistoryIcon}
                    onPress={() => {
                        dispatch(setPaymentHistoryFullDisplay(!paymentHistoryFullDisplay))
                    }}>
                </MediumButton>
            </View>


            <DynamicButtonViewer showLoading={showLoading} open={paymentHistoryFullDisplay} heightVal={heightVal} setAtBottom={setAtBottom} componentId={componentId} data={paymentHistory} maxInView={5} />

            <NavBar componentId={componentId} selected="home" />
        </SafeArea>
    )
}

//leaderboard display
/*
    <Section height="65%" showBackButton={false} title="Payment History" navigation={navigation}>
    <RecentFlights flights={paymentHistory} navigation={navigation}/>
    </Section>
    */
/* leaderboard icons

<ImageButton
                  image={leaderboardPageIcon}
                  color="#73A566"
                  style={buttonStyle}
                  imageStyle={styles.leaderboardButtonImage}
                  onPress={async () => {
                        navigate(navigation, "Leaderboard")
                   }}
                />
             <ImageButton
                  image={leaderboardPageIcon}
                  color="#73A566"
                  style={buttonStyle}
                  imageStyle={styles.leaderboardButtonImage}
                  onPress={async () => {
                        navigate(navigation, "Leaderboard")
                   }}
                />

                */

export default Homepage
