import styles, { BORDER_RADIUS } from "../styles/mainStyles.js"
import React, { useState, useRef, useEffect, useReducer } from "react"
import {
    StyleSheet,
    TouchableOpacity,
    Text,
    Image,
    View,
    TextInput,
    useWindowDimensions,
    Pressable,
    ActivityIndicator,
    ScrollView,
    Platform,
} from "react-native"

import { displayDestination, displayTime, springSettings } from "../modules/util.js"
import { Provider, useSelector, useDispatch } from "react-redux"
import MMKVStorage, { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import Animated, { useSharedValue, withSpring, interpolate, interpolateColor, useAnimatedStyle, Extrapolation, ReduceMotion } from 'react-native-reanimated'
import { COLORS, consoleLog } from "../modules/util.js"
import { getTravelInfo, getInfoBetween } from "../modules/routing.js"
import Divider from "./Divider.jsx"
import LineBreak from "./LineBreak.jsx"
import BigButton from "./BigButton.jsx"
import FormTextArea from "./FormTextArea.jsx"
import { navigate } from "../modules/navigate.js"
import { getDefaults } from "../modules/constants.js"
import { flightResults, getFlight } from "../modules/parseFlight.js"

import store from "../redux/store.js"
import { setTopbarState, setTopbarValue, addAssistiveData, topbarStates } from "../redux/topbarSlice.js"
import { getGlobalCache } from "../modules/cache.js"
import FormErrorText from "./FormErrorText.jsx"
import zIndex from "@mui/material/styles/zIndex.js"

const FLIGHTAWARE_REGEX = /^[a-zA-Z]+[0-9]+[a-zA-Z]*$/
const TAIL_NUMBER_REGEX = /^\s*[nN][1-9](\d{0,2}[a-zA-Z]{2}|\d{0,3}[a-zA-Z]|\d{0,4})$/
const FLIGHT_NUMBER_REGEX = /^(\s*([a-zA-Z]{2,3})([\- ])*[a-zA-Z0-9]{1,4})/
const FLIGHT_TIME_REGEX = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/

const userStorage = new MMKVLoader().withEncryption().initialize()


const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity)

function parseTime(costPerHour) {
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
    }
    return info
}

function DisplayStop({ name, isVisible, setStop, setErrorText }) {
    const stopIcon = require("../assets/images/stop.png")
    const [val, setVal] = useState("")
    if (isVisible) {
        return (
            <View>
                <LineBreak height="3%" />
                <FormTextArea
                    placeholder={name}
                    type="number"
                    icon={stopIcon}
                    iconOpacity={val ? 0.8 : 0.5}
                    onChangeText={(txt) => {
                        setStop(txt)
                        setVal(txt)
                        setErrorText("")
                    }}
                />
            </View>
        )
    }
    return <></>
}

function SearchBar({ componentId, isFixed, onFocus, searchText, placeholder, regex, value, setValue, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef, children }) {
    const plusIcon = require("../assets/images/addflight.png")
    const [hasError, setError] = useState(false)
    const [inputValue, setInputValue] = useState(value ?? "")
    const dispatch = useDispatch()

    const windowHeight = useWindowDimensions().height

    const topbarState = useSelector(state => state.topbar.topbarState)


    const plusStyle = useAnimatedStyle(() => ({
        transform: [
            {
                rotate:
                    interpolate(
                        rotation.value,
                        [-1, 0, 1],
                        [-360, 0, 360],
                        Extrapolation.EXTEND
                    ) + 'deg',
            },
        ]
    }))
    const searchStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(
            height.value,
            [0, 1],
            ["#000", COLORS.GREEN + "35"], //add 2 values to hex color to add transparency
        ),
        borderColor: interpolateColor(
            height.value,
            [0, 1],
            [COLORS.GREEN, COLORS.GREEN + "00"], //add 2 values to hex color to add transparency
        )

    }))
    const topbarContentStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: (height.value - 1) * windowHeight * 0.015 }
        ]
    }))
    const searchTextStyle = useAnimatedStyle(() => ({
        opacity: height.value,
    }))


    return <View>
        <AnimatedTouchableOpacity
            style={[styles.topbarSearch, searchStyle, { height: MIN_HEIGHT }]}
            onPressOut={() => {
                if (textInputRef.current.isFocused()) {
                    dispatch(setTopbarState(topbarStates.closed))
                    textInputRef.current.blur()
                }
                else {
                    textInputRef.current.focus()
                    if (onFocus) {
                        onFocus()
                    }
                    if (topbarState == topbarStates.closed) {
                        dispatch(setTopbarState(topbarStates.open))
                    }
                }
            }}>
            <TouchableOpacity style={{ marginLeft: "3%" }} onPressOut={() => {
                if (topbarState == topbarStates.closed) {
                    dispatch(setTopbarState(topbarStates.open))
                }
                else {
                    dispatch(setTopbarState(topbarStates.closed))
                }
            }}>
                <Animated.Image source={plusIcon} tintColor={COLORS.GREEN_A} style={[styles.topbarIcon, plusStyle]} />
            </TouchableOpacity>
            <View pointerEvents="none" style={styles.topbarTextContainer}>
                <TextInput
                    disabled
                    autoCorrect={false}
                    spellCheck={false}
                    value={inputValue}
                    style={[styles.topbarText, hasError ? { color: "red" } : null]}
                    placeholder={isFixed ? "" : (placeholder ?? "New Flight")}
                    placeholderTextColor={COLORS.GREY}
                    ref={textInputRef}
                    onEndEditing={async (e) => {
                        const txt = e.nativeEvent.text
                        const regexRes = regex.exec(txt)
                        const str = regexRes ? regexRes[0] : null
                        if (txt != "" && str == txt) {
                            //setError(false)
                            if (str !== null) {
                                setValue(str)
                            }
                        }
                    }}
                    onChangeText={(txt) => {
                        const regexRes = regex.exec(txt)
                        const str = regexRes ? regexRes[0] : null
                        setInputValue(txt)
                        if (txt == "") {
                            setError(false)
                            setValue(str)
                        }
                        else {
                            if (str == txt) {
                                setError(false)
                            }
                            else {
                                setError(true)
                            }
                            setValue(str)
                        }
                    }}
                />
                {isFixed ?
                    <View style={[{ position: "absolute", top: "20%", width: "auto", height: "auto", backgroundColor: COLORS.GREY, borderRadius: 100 }]}>
                        <Text style={[styles.topbarFixedText]} >{placeholder}</Text>
                    </View> : <></>
                }

            </View>
        </AnimatedTouchableOpacity>
        <Animated.View style={[styles.topbarContentContainer, topbarContentStyle]}>
            <LineBreak height="1%" />
            <Animated.Text style={[styles.searchText, searchTextStyle]}>{searchText}</Animated.Text>
            {children}
        </Animated.View>
    </View>
}

function SearchOption({ label, icon, style, onPress, onRemove, visible = true }) {
    const removeIcon = require("../assets/images/remove.png")
    if (visible) {
        return (<AnimatedTouchableOpacity style={styles.searchOptionContainer} onPress={onPress} >
            <Image source={icon} style={[styles.searchOptionIcon, style]} />
            <Text style={styles.searchOptionText} >{label}</Text>
            {onRemove != null ?
                <TouchableOpacity onPress={onRemove} style={styles.searchOptionSecondaryIconContainer}>
                    <Image source={removeIcon} style={[styles.searchOptionSecondaryIcon]} />
                </TouchableOpacity>
                : null
            }
        </AnimatedTouchableOpacity>)
    }

}

function DetectedElement({ label, subtext, icon, style, onPress, isVisible, isGreen = true }) {
    const selectIcon = require("../assets/images/selectIcon.png")
    return (<AnimatedTouchableOpacity style={[styles.searchOptionContainer, styles.detectedElementBox, !isGreen ? { backgroundColor: COLORS.DARKEST_GREY, paddingTop: 3, paddingBottom: 6, paddingLeft: 9, paddingRight: 9 } : null]} onPress={onPress} >
        <Image source={icon} style={[styles.searchOptionIcon, style]} tintColor={isGreen ? COLORS.GREEN_A : null} />
        <View style={[styles.detectedElementContainer]}>
            <View style={{ width: "auto", height: "auto", borderRadius: BORDER_RADIUS, backgroundColor: isGreen ? COLORS.GREEN_A : "transparent" }}>
                <Text style={[styles.detectedElementText, isGreen ? { color: "#000" } : null]} >{label}</Text>
            </View>
            <Text style={[styles.detectedElementSubtext, isGreen ? { color: COLORS.GREEN_B } : null]} >{subtext}</Text>
        </View>
        <Image source={selectIcon} style={[styles.detectedElementSelect]} tintColor={isGreen ? COLORS.GREEN_B : null} />
    </AnimatedTouchableOpacity>)
}

//MARK: DETAILED VIEW FOR INCOMPLETE FLIGHT
function DisplayDetailedView({ componentId, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef }) {
    const routeIcon = require("../assets/images/routeIcon.png")
    const timerIcon = require("../assets/images/timerIcon.png")
    const backIcon = require("../assets/images/backArrow.png")
    const dispatch = useDispatch()
    const topbarValue = useSelector(state => state.topbar.topbarValue)

    return (<View>
        <SearchBar
            componentId={componentId}
            value={topbarValue}
            rotation={rotation}
            height={height}
            MIN_HEIGHT={MIN_HEIGHT}
            MAX_HEIGHT={MAX_HEIGHT}
            textInputRef={textInputRef}
            regex={FLIGHTAWARE_REGEX}
            isFixed={true}
            placeholder={topbarValue}
            searchText="Select calculation"
            onFocus={() => {
                dispatch(setTopbarState(topbarStates.open))
            }}
            setValue={(newValue) => {
                dispatch(setTopbarState(topbarStates.open))
                dispatch(setTopbarValue(newValue))
            }}>
            <LineBreak height="2%" />
            <SearchOption label="Calculate by Route" icon={routeIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.routedFlight))
            }} />
            <SearchOption label="Calculate by Time" icon={timerIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.timedFlight))
            }} />
            <SearchOption label="Go Back" icon={backIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.open))
            }} />

        </SearchBar>
    </View>)
}

//MARK: FLIGHT SELECTION

function RenderFlights({ componentId, flights, aircraft }) {
    const flightIcon = require("../assets/images/flightIcon.png")
    const dispatch = useDispatch()
    return flights.map((flight, i) => {
        const departure = new Date(flight.departure)

        return (
            <DetectedElement
                key={i}
                isGreen={false}
                label={displayTime(departure)}
                subtext={displayDestination(flight.destination)}
                icon={flightIcon}
                style={{ width: "11.5%", transform: [{ translateY: 2 }] }}
                isVisible={true}
                onPress={async () => {
                    dispatch(setTopbarState(topbarStates.closed))
                    navigate(componentId, "Flight Details", { info: flight })
                }}
            />

        )
    })
}

function DisplayFlightSelection({ componentId, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef }) {
    const routeIcon = require("../assets/images/routeIcon.png")
    const timerIcon = require("../assets/images/timerIcon.png")
    const backIcon = require("../assets/images/backArrow.png")
    const dispatch = useDispatch()
    const topbarValue = useSelector(state => state.topbar.topbarValue)
    const topbarData = useSelector(state => state.topbar.assistiveData)
    /*consoleLog("DATA!!")
    consoleLog(topbarData)
    consoleLog(topbarValue)*/

    const flights = topbarData[topbarValue]


    return (<View>
        <SearchBar
            placeholder={topbarValue}
            isFixed={true}
            rotation={rotation}
            height={height}
            MIN_HEIGHT={MIN_HEIGHT}
            MAX_HEIGHT={MAX_HEIGHT}
            textInputRef={textInputRef}
            onFocus={() => {
                dispatch(setTopbarState(topbarStates.open))
            }}
            searchText="Choose from recent & upcoming flights"
            setValue={(newValue) => {
                dispatch(setTopbarState(topbarStates.open))
                dispatch(setTopbarValue(newValue))
            }}
        >
            <LineBreak height="3%" />
            <ScrollView style={{ height: "100%", width: "100%" }} contentContainerStyle={[styles.flightDisplay]}>
                <RenderFlights componentId={componentId} flights={flights} />
            </ScrollView>

        </SearchBar>
    </View>)
}

//MARK: DEFAULT SCREEN


function DisplayRecentTails({ componentId }) {
    const tailIcon = require("../assets/images/tail.png")
    const dispatch = useDispatch()
    const [tailsKey, setKey] = useState(0)
    const aircraftCache = getGlobalCache("aircraft")
    //consoleLog("AIRCRAFT CACHE", aircraftCache)
    const tails = aircraftCache.retrieveMostRecent(4).tails
    let tailsExist = false
    const display = tails.map((tail, i) => {
        if (!tail || tail == "") {
            return
        }
        tailsExist = true
        return (
            <SearchOption
                key={i}
                label={tail}
                icon={tailIcon}
                style={{ width: "7%", transform: [{ translateY: -2 }] }}
                onPress={() => {
                    dispatch(setTopbarState(topbarStates.loading))
                    getFlight({
                        flightName: tail,
                        dispatch,
                        componentId,
                    })
                        .then(({ info, flightResult }) => {
                            consoleLog("\n\nFLIGHT RES: ", flightResult)
                            switch (flightResult) {
                                case flightResults.incomplete:
                                    dispatch(setTopbarValue(tail))
                                    dispatch(addAssistiveData({ tail: tail, data: info }))
                                    dispatch(setTopbarState(topbarStates.detailedView))
                                    break
                                case flightResults.multiple:
                                    dispatch(setTopbarValue(tail))
                                    dispatch(addAssistiveData({ tail: tail, data: info }))
                                    dispatch(setTopbarState(topbarStates.flightSelection))
                                    break
                                case flightResults.singular:
                                    navigate(componentId, "Flight Details", { info: info })
                                    dispatch(setTopbarState(topbarStates.closed))
                                    break
                            }
                        })
                        .catch((reason) => {
                            consoleLog("PARSE FLIGHT ERROR1: ", reason)
                        })
                }}
                onRemove={() => {
                    aircraftCache.removeItem(tail)
                    setKey(value => value + 1) //update
                }}
            />
        )
    })
    if (tailsExist) {
        return (
            <View>
                <LineBreak height="-5%" />
                <Divider text={"Recent Tails"} />
                {display}
            </View>
        )
    }
    return <></>
}

function DisplayRecentFlights({ componentId }) {
    const aircraftCache = getGlobalCache("aircraft")
    const flights = aircraftCache.retrieveMostRecent(4).flights
    consoleLog("flights found: ", flights)
    const flightIcon = require("../assets/images/takeoffIcon.png")
    const dispatch = useDispatch()
    let flightsExist = false
    const [flightsKey, setKey] = useState(0)

    const display = flights.map((flight, i) => {
        flightsExist = true
        return (
            <SearchOption
                key={i}
                label={flight.icao}
                icon={flightIcon}
                style={{ width: "9.5%", transform: [{ translateY: 0 }] }}
                onPress={() => {
                    dispatch(setTopbarState(topbarStates.loading))
                    getFlight({
                        flightName: flight.icao,
                        dispatch,
                        componentId,
                    })
                        .then(({ info, flightResult }) => {
                            consoleLog("\n\nFLIGHT RES: ", flightResult)
                            switch (flightResult) {
                                case flightResults.incomplete:
                                    dispatch(addAssistiveData({ tail: topbarValue, data: info }))
                                    dispatch(setTopbarState(topbarStates.detailedView))
                                    break
                                case flightResults.multiple:
                                    dispatch(addAssistiveData({ tail: topbarValue, data: info }))
                                    dispatch(setTopbarState(topbarStates.flightSelection))
                                    break
                                case flightResults.singular:
                                    navigate(componentId, "Flight Details", { info: info })
                                    dispatch(setTopbarState(topbarStates.closed))
                                    break
                            }
                        })
                        .catch((reason) => {
                            consoleLog("PARSE FLIGHT ERROR2: ", reason)
                        })
                }}
                onRemove={() => {
                    aircraftCache.removeItem(flight.icao)
                    setKey(value => value + 1) //rerender
                }}
            />
        )
    })
    return <View>
        {flightsExist ?
            <View>
                <LineBreak height="-5%" />
                <Divider text={"Recent Flights"} />
                {display}
            </View>
            : <></>
        }
    </View>
}

function DisplayDefaultScreen({ componentId, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef }) {
    const routeIcon = require("../assets/images/routeIcon.png")
    const timerIcon = require("../assets/images/timerIcon.png")
    const tailIcon = require("../assets/images/tail.png")
    const flightIcon = require("../assets/images/takeoffIcon.png")
    const qrCodeIcon = require("../assets/images/navbar/unselected/scanQr.png")
    const dispatch = useDispatch()
    const topbarValue = useSelector(state => state.topbar.topbarValue)

    function DetectedOption() {
        if (topbarValue == "" || topbarValue == null) {
            return
        }
        const isTailNumber = topbarValue.at(0).toLowerCase() == "n"
        const filtered = isTailNumber ? TAIL_NUMBER_REGEX.exec(topbarValue) : FLIGHT_NUMBER_REGEX.exec(topbarValue)
        consoleLog(isTailNumber, filtered)
        if (filtered == null) {
            return
        }
        return <DetectedElement
            label={filtered[0].toUpperCase()}
            subtext={isTailNumber ? "Found Tail Number" : "Found Flight Number"}
            icon={isTailNumber ? tailIcon : flightIcon}
            style={isTailNumber ? { width: "9%", transform: [{ translateY: -2 }] } : { width: "10.5%", transform: [{ translateY: 0 }] }}
            isVisible={true}
            onPress={async () => {
                if (topbarValue != "") {
                    dispatch(setTopbarState(topbarStates.loading))
                    getFlight({
                        flightName: filtered[0],
                        dispatch,
                        componentId,
                    })
                        .then(({ info, flightResult }) => {
                            consoleLog("\n\nFLIGHT RES: ", flightResult)
                            switch (flightResult) {
                                case flightResults.incomplete:
                                    dispatch(addAssistiveData({ tail: topbarValue, data: info }))
                                    dispatch(setTopbarState(topbarStates.detailedView))
                                    break
                                case flightResults.multiple:
                                    dispatch(addAssistiveData({ tail: topbarValue, data: info }))
                                    dispatch(setTopbarState(topbarStates.flightSelection))
                                    break
                                case flightResults.singular:
                                    navigate(componentId, "Flight Details", { info: info })
                                    dispatch(setTopbarState(topbarStates.closed))
                                    break
                            }
                        })
                        .catch((reason) => {
                            consoleLog("PARSE FLIGHT ERROR3: ", reason)
                        })
                }
            }}
        />

    }

    return (<View style={{ width: "100%" }}>
        <SearchBar
            componentId={componentId}
            value={topbarValue}
            rotation={rotation}
            height={height}
            MIN_HEIGHT={MIN_HEIGHT}
            MAX_HEIGHT={MAX_HEIGHT}
            textInputRef={textInputRef}
            regex={FLIGHTAWARE_REGEX}
            searchText="Enter tail or flight number"
            setValue={(newValue) => {
                dispatch(setTopbarValue(newValue))
            }}>

            <LineBreak height="1%" />
            <DetectedOption />
            <DisplayRecentTails componentId={componentId} />

            <DisplayRecentFlights componentId={componentId} />

            <LineBreak height="-5%" />
            <Divider text={"More"} />
            <SearchOption label="Calculate by Route" icon={routeIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.routedFlight))
            }} />
            <SearchOption label="Calculate by Time" icon={timerIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.timedFlight))
            }} />
            <SearchOption label="Scan QR Code" icon={qrCodeIcon} isVisible={true} onPress={() => {
                navigate(componentId, "Scan QR")
            }} />
        </SearchBar >
    </View >)
}

//MARK: LOADING SCREEN
function DisplayLoadingScreen({ componentId, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef }) {
    const dispatch = useDispatch()
    const topbarValue = useSelector(state => state.topbar.topbarValue)

    return (<View>
        <SearchBar
            componentId={componentId}
            value={topbarValue}
            rotation={rotation}
            height={height}
            MIN_HEIGHT={MIN_HEIGHT}
            MAX_HEIGHT={MAX_HEIGHT}
            textInputRef={textInputRef}
            regex={FLIGHTAWARE_REGEX}
            setValue={(newValue) => {
                dispatch(setTopbarValue(newValue))
            }}
        />

        <ActivityIndicator size="large" color={COLORS.GREEN_A} style={styles.topbarActivityIndicator} />




    </View>)
}

//MARK: TIMED FLIGHT
function DisplayTimedMenu({ componentId, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef }) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const routeIcon = require("../assets/images/routeIcon.png")
    const timerIcon = require("../assets/images/timerIcon.png")
    const tailIcon = require("../assets/images/tail.png")
    const backIcon = require("../assets/images/backArrow.png")
    const qrCodeIcon = require("../assets/images/navbar/unselected/scanQr.png")
    const timeIcon = require("../assets/images/timeIcon.png")

    const dispatch = useDispatch()
    const topbarValue = useSelector(state => state.topbar.topbarValue)
    const topbarData = useSelector(state => state.topbar.assistiveData)

    const hasAssistiveData = topbarValue != "" && topbarData[topbarValue] != null

    const defaults = getDefaults(username, session)
    const costPerHour = defaults.costPerHour
    const carbonPerHour = defaults.carbonPerHour
    const recsPerHour = defaults.recsPerHour

    const [flightTime, setFlightTime] = useState("")
    const [flightTimeError, setFlightTimeError] = useState("")

    return (<View>
        <SearchBar
            placeholder={hasAssistiveData ? topbarValue : "Timed Flight"}
            isFixed={true}
            value={topbarValue}
            rotation={rotation}
            height={height}
            MIN_HEIGHT={MIN_HEIGHT}
            MAX_HEIGHT={MAX_HEIGHT}
            textInputRef={textInputRef}
            searchText="Enter flight duration"
            regex={/[0-9]{0,3}[:]?[0-5]?[0-9]?/}
            onFocus={() => {
                dispatch(setTopbarState(topbarStates.open))
            }}
            setValue={(newValue) => {
                dispatch(setTopbarState(topbarStates.open))
                dispatch(setTopbarValue(newValue))
            }}
        >
            <LineBreak height="2%" />
            <View style={{ width: "109%", height: "auto" }}>
                <FormTextArea
                    placeholder="00:00"
                    type="number"
                    icon={timeIcon}
                    iconOpacity={flightTime.set != false ? 0.8 : 0.5}
                    onChangeText={async (txt) => {
                        if (txt == "") {
                            setFlightTime({ set: false })
                            setFlightTimeError("")
                        }
                        else if (txt != undefined && txt != null && FLIGHT_TIME_REGEX.test(txt)) {
                            setFlightTimeError("")
                            setFlightTime(txt)
                        }
                        else {
                            setFlightTime({ set: false })
                            setFlightTimeError("Flight time is formatted incorrectly")
                        }
                    }}
                />
                <Text style={[styles.formErrorText, { marginLeft: "7%", marginBottom: "-4%", marginTop: "-1%" }]}>
                    {flightTimeError}
                </Text>
                <BigButton title="Go" color={COLORS.GREEN_A} onPress={() => {
                    const assistiveData = topbarValue != null ? topbarData[topbarValue] : null

                    const costPerHour = assistiveData?.costPerHour != undefined ? assistiveData.costPerHour : defaults.costPerHour
                    const carbonPerHour = assistiveData?.carbonPerHour != undefined ? assistiveData.carbonPerHour : defaults.carbonPerHour
                    const recsPerHour = assistiveData?.recsPerHour != undefined ? assistiveData.recsPerHour : defaults.recsPerHour

                    const raw = flightTime.split(":")
                    const seconds = raw[0] * 60 * 60 + raw[1] * 60
                    const cost = costPerHour * seconds / 3600;
                    const recs = recsPerHour * seconds / 3600;

                    const carbon = carbonPerHour * seconds / 3600;
                    //const costInfo = 
                    const info = {
                        set: true,
                        duration: flightTime,
                        carbon: "" + carbon.toFixed(2),
                        recs: "" + recs.toFixed(2),

                        cost: "$" + cost.toFixed(2),
                        aircraftType: null //assistiveData?.aircraftType
                        //recs: "" + costInfo.recs,
                        //cost: "$" + costInfo.cost.toFixed(2),
                    }
                    navigate(componentId, "Flight Details", { info: info })
                }} />
            </View>
            <LineBreak height="3%" />
            <Divider text={"More"} />
            <SearchOption label="Calculate by Route" icon={routeIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.routedFlight))
            }} />
            <SearchOption label="Scan QR Code" icon={qrCodeIcon} isVisible={true} onPress={() => {
                navigate(componentId, "Scan QR")
            }} />
            <SearchOption label="Go Back" icon={backIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.open))
            }} />
        </SearchBar>

    </View>)
}

//MARK: ROUTED FLIGHT
function DisplayRouteMenu({ componentId, rotation, height, MIN_HEIGHT, MAX_HEIGHT, textInputRef }) {
    const routeIcon = require("../assets/images/routeIcon.png")
    const timerIcon = require("../assets/images/timerIcon.png")
    const tailIcon = require("../assets/images/tail.png")
    const flightIcon = require("../assets/images/takeoffIcon.png")
    const qrCodeIcon = require("../assets/images/navbar/unselected/scanQr.png")
    const backIcon = require("../assets/images/backArrow.png")

    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const defaults = getDefaults(username, session)


    const [origin, setOrigin] = useState("")
    const [destination, setDestination] = useState("")
    const [numStops, setNumStops] = useState(0)
    const [stopA, setStopA] = useState("")
    const [stopB, setStopB] = useState("")
    const [stopC, setStopC] = useState("")

    const [errorText, setErrorText] = useState("")

    const dispatch = useDispatch()
    const topbarValue = useSelector(state => state.topbar.topbarValue)
    const topbarData = useSelector(state => state.topbar.assistiveData)

    const hasAssistiveData = topbarValue != "" && topbarData[topbarValue] != null

    const timeIcon = require("../assets/images/timeIcon.png")
    const takeoffIcon = require("../assets/images/originIcon.png")
    const descentIcon = require("../assets/images/destinationIcon.png")
    const addStopIcon = require("../assets/images/addStop.png")
    const removeStopIcon = require("../assets/images/removeStop.png")
    const stopIcon = require("../assets/images/stop.png")


    return (<View>
        <SearchBar
            placeholder={hasAssistiveData ? topbarValue : "Routed Flight"}
            isFixed={true}
            rotation={rotation}
            height={height}
            MIN_HEIGHT={MIN_HEIGHT}
            MAX_HEIGHT={MAX_HEIGHT}
            textInputRef={textInputRef}
            onFocus={() => {
                dispatch(setTopbarState(topbarStates.open))
            }}
            searchText="Enter your Origin and Destination"
            setValue={(newValue) => {
                dispatch(setTopbarState(topbarStates.open))
                dispatch(setTopbarValue(newValue))
            }}
        >

            <LineBreak height="3%" />
            <View style={{ width: "109%", height: "auto" }}>
                <FormTextArea
                    placeholder="Origin"
                    type="number"
                    icon={takeoffIcon}
                    iconOpacity={origin ? 0.8 : 0.5}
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
                    iconOpacity={destination ? 0.8 : 0.5}
                    onChangeText={(txt) => {
                        setDestination(txt)
                        setErrorText("")
                    }}
                />

                <LineBreak height="3%" />

                <View style={[styles.addStopRow]}>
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
                <LineBreak height="-1%" />

                <FormErrorText text={errorText} style={{ marginLeft: "7.5%" }} />

                <BigButton
                    title="Go"
                    color={COLORS.GREEN_A}
                    onPress={async () => {
                        if (origin == "" || destination == "") {
                            setErrorText("Locations cannot be empty!")
                            return
                        }

                        const assistiveData = topbarData[topbarValue]

                        const costPerHour = assistiveData?.costPerHour != undefined ? assistiveData.costPerHour : defaults.costPerHour
                        const carbonPerHour = assistiveData?.carbonPerHour != undefined ? assistiveData.carbonPerHour : defaults.carbonPerHour
                        const recsPerHour = assistiveData?.recsPerHour != undefined ? assistiveData.recsPerHour : defaults.recsPerHour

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
                                    consoleLog("\n\nDIST: ", info.distance)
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
                        //consoleLog("TOTAL SECONDS: " + totalSeconds)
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
                        navigate(componentId, "Flight Details", { info })
                    }
                    }
                />
            </View>
            <Divider text={"More"} />
            <SearchOption label="Calculate by Time" icon={timerIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.timedFlight))
            }} />
            <SearchOption label="Scan QR Code" icon={qrCodeIcon} isVisible={true} onPress={() => {
                navigate(componentId, "Scan QR")
            }} />
            <SearchOption label="Go Back" icon={backIcon} isVisible={true} onPress={() => {
                dispatch(setTopbarState(topbarStates.open))
            }} />
        </SearchBar>
    </View>)
}

function DisplayContent(props) {
    const topbarState = useSelector(state => state.topbar.topbarState)

    switch (topbarState) {
        case topbarStates.closed:
        case topbarStates.open:
            return <DisplayDefaultScreen {...props} />
        case topbarStates.loading:
            return <DisplayLoadingScreen {...props} />
        case topbarStates.detailedView:
            return <DisplayDetailedView {...props} />
        case topbarStates.flightSelection:
            return <DisplayFlightSelection {...props} />
        case topbarStates.timedFlight:
            return <DisplayTimedMenu {...props} />
        case topbarStates.routedFlight:
            return <DisplayRouteMenu {...props} />
    }
}

function Topbar({ componentId, defaults }) {
    consoleLog("RENDER TOPBAR!")
    const MIN_HEIGHT = useWindowDimensions().height / 17
    const MAX_HEIGHT = useWindowDimensions().height / (Platform.isPad ? 1 : 1.5)

    const rotation = useSharedValue(0)
    const height = useSharedValue(0)
    const textInputRef = useRef()

    const topbarState = useSelector(state => state.topbar.topbarState)

    function setRotation(newValue) {
        rotation.value = withSpring(newValue ? .374 : 0, springSettings)
    }

    function setHeight(newValue) {
        height.value = withSpring(newValue, springSettings)
    }

    useEffect(() => {
        switch (topbarState) {
            case topbarStates.closed:
                setHeight(0)
                setRotation(false)
                textInputRef.current.blur()
                break
            case topbarStates.open:
                setHeight(1)
                setRotation(true)
                textInputRef.current.focus()
                break
            case topbarStates.loading:
                setHeight(1)
                textInputRef.current.focus()
                break
            case topbarStates.flightSelection:
                setHeight(1)
                break
            case topbarStates.timedFlight:
                setHeight(1)
                break
            case topbarStates.routedFlight:
                setHeight(1)
                break
        }
    }, [topbarState])

    consoleLog(rotation.value)


    const containerStyle = useAnimatedStyle(() => ({
        height: interpolate(
            height.value,
            [0, 1],
            [MIN_HEIGHT, MAX_HEIGHT],
            Extrapolation.EXTEND
        )
    }))

    const wallpaperStyle = useAnimatedStyle(() => ({
        opacity: height.value,
    }))


    return (<View style={{ zIndex: 1000 }}>
        <Animated.View pointerEvents={topbarState == topbarStates.closed ? "none" : "auto"} style={[styles.searchWallpaper, { height: useWindowDimensions().height }, wallpaperStyle]}>
        </Animated.View>
        <Animated.View
            style={[styles.topbarContainer, containerStyle]}>
            <DisplayContent componentId={componentId} height={height} rotation={rotation} MIN_HEIGHT={MIN_HEIGHT} MAX_HEIGHT={MAX_HEIGHT} textInputRef={textInputRef} />
        </Animated.View>
    </View>)
}

export default Topbar
