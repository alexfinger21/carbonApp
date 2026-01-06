import { callApi } from "../axiosAPI";
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import { offsetDescription } from "./constants"
import { Alert, Linking, AppState } from "react-native"
import { ReduceMotion } from "react-native-reanimated"
import { useEffect } from "react"
const userStorage = new MMKVLoader().withEncryption().initialize()

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const isInUs = timeZone.startsWith('America/')
const log = true
const debugLog = false

export const COLORS = {
    BLACK: "#1f1f1f",
    LIGHT_GREY: "#FAFAFA",
    GREY: "#D6D6D6",
    DARK_GREY: "#AEAEAE",
    DARKER_GREY: "#575859",

    VERY_DARK_GREY: "#919394",
    DARKEST_GREY: "#212121",
    GREEN: "#20AF40",
    GREEN_A: "#0CA340",
    GREEN_B: "#1ABA3F",
    LIGHT_GREEN: "#F8FFF7",
    DIRTY_WHITE: "#F3F3F3",
    RED: "#8A2222",
}

export const CORNERS = {
    BUTTON: 8,
}

export function consoleLog(...args) {
    if (log) {
        console.log(...args)
        if (debugLog) {
            console.trace
        }
    }
}

export const springSettings = {
    mass: 1,
    damping: 80,
    stiffness: 1000,
    overshootClamping: false,
    restDisplacementThreshold: 0.001,
    restSpeedThreshold: 1,
    reduceMotion: ReduceMotion.System,
}

export const fasterSpringSettings = {
    mass: 1,
    damping: 50,
    stiffness: 6000,
    overshootClamping: false,
    restDisplacementThreshold: 0.001,
    restSpeedThreshold: 1,
    reduceMotion: ReduceMotion.System,
}

function isDate(t) {
    return Object.prototype.toString.call(t) === '[object Date]'
}

function displayDate(t, includeComma = true) {
    if (isDate(t)) {
        t = t.toLocaleString("en-US", {
            timeZone: timeZone
        })
    }
    return t.substring(0, includeComma ? 10 : 9)
    //return isInUs ? t.substring(0, 1) + "/" + t.substring(2, 9) : t.substring(2, 4) + "/" + t.substring(0, 1)
}

function displayClock(t) {
    if (isDate(t)) {
        t = t.toLocaleString("en-US", {
            timeZone: timeZone
        })
    }
    const hours_minutes = t.substring(t.length - 11, t.length - 6)
    const pm_am = t.substring(t.length - 2, t.length)

    return hours_minutes + " " + pm_am
}

function displayTime(t) {
    t = t.toLocaleString("en-US", {
        timeZone: timeZone
    })

    return displayDate(t) + " at " + displayClock(t)
}

export async function checkPassword(password) {
    try {
        const response = await callApi({

            url: "/check-password",
            method: "post",

            data: {
                password
            }
        })

        return {
            success: response.data.success,
            message: response.data.message,
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    }
}

export function lazyLoadPayments(username, session, top, bottom) {
    consoleLog("REQUEST: ", top, bottom)
    return new Promise(async (res, rej) => {
        const response = await callApi({
            url: "/get-payments",
            method: "post",

            data: {
                username,
                session, 
                top,
                bottom,
            }
        })

        res({
            success: response.data.success,
            data: response.data.paymentHistories,
        })
    }).catch(e => {
        consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    })
} 

function compareStorage(field, value) {
    val = userStorage.getString(field)
    if (val == null) {
        return false
    }
    if (value) {
        if (val == value) {
            return true
        }
        return false
    }
    return true
}


function contrastStorage(field, value) {
    val = userStorage.getString(field)
    if (val == null) {
        return false
    }
    if (value) {
        if (val != value) {
            return true
        }
        return false
    }
    return true
}

export function isLoggedIn() {
    return contrastStorage("session", "guest") && contrastStorage("username", "Guest")
}

export function displayLearnMore() {
    Alert.alert(
        "About your offset",
        offsetDescription,
        [
            {
                text: "Learn More",
                onPress: () => {
                    Linking.openURL("https://skies.green/learnmore")
                },
                style: "default"
            },
            {
                text: "Continue",
                onPress: () => {

                },
                style: "cancel"
            }
        ],
        { cancelable: true }
    )
}

function displayDestination(dest) {
    const text = "To " + dest
    if (text.length > 25) {
        return text.substring(0, 16) + "..."
    }
    return text
}

function useAppState(onForeground) {
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'active') {
        onForeground()
      }
    }

    const subscription = AppState.addEventListener('change', handleAppStateChange)

    return () => {
      subscription.remove()
    };
  }, [onForeground])
}

export { displayDate, displayClock, displayTime, displayDestination, useAppState }
