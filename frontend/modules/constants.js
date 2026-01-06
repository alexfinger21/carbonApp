import { callApi } from "../axiosAPI"
import { Platform } from "react-native"
import { consoleLog } from "./util"

export const CACHE_TIMEOUT = 1000 * 60 * 60, CACHE_SIZE = 100 //1 hour

let defaults = {
    publishableKey: "",
    costPerHour: 0,
    carbonPerHour: 0,
    recsPerHour: 0,
}


async function fetchPublishableKey(username, password) {
    consoleLog("fetching public key...")

    try {
        const response = await callApi({

            url: "/publishable-key",
            method: "post",

            data: {

            }
        })

        if (response.data != null && response.data != undefined) {
            return response.data
        }
        return ""
    }
    catch (e) {
        consoleLog(e)
        return ""
    }
}

export async function fetchDefaults(username, session) {
    try {
        const response = await callApi({

            url: "/get-defaults",
            method: "GET",

            params: {
                session: session,
                username: username,
            }
        })
        consoleLog("get defaults response: ")
        consoleLog(response.data)
        const res = {
            costPerHour: response.data.costPerHour ?? 20,
            recsPerHour: response.data.recsPerHour ?? 20,
            carbonPerHour: response.data.carbonPerHour ?? 100,
        }
        return res
    }
    catch (e) {
        consoleLog("Error getting cost: ", e)
        return { success: false, }
    }
}

//atempt to load publishable key every ten seconds
async function onLoad() {

    const key = await fetchPublishableKey();
    const def = await fetchDefaults();
    defaults.publishableKey = key
    defaults.costPerHour = def.costPerHour
    defaults.carbonPerHour = def.carbonPerHour
    defaults.recsPerHour = def.recsPerHour
}

onLoad()

export const linking = {
    prefixes: ["greenskies://"],
    config: {
        initialRouteName: "Homepage",
        screens: {
            Account: {
                path: "Profile"
            },
            Homepage: {
                path: "Homepage/:details"
            },
            "Flight Details": {
                path: "FlightDetails/:returnURL"
            },
            ChangePassword: {
                path: "ChangePassword/:token/:username"
            }
        }
    }
}

export function getDefaults() {
    return defaults
}

export const offsetDescription = `Private and commercial aircraft use a significant amount of fuel while in operation. When this fuel is burned it releases carbon dioxide (CO2) into the atmosphere. Carbon dioxide is considered the primary contributor towards greenhouse emissions.\n\nYour payment here goes towards offsetting the selected percentage of CO2 emissions from your flight.  We thank you on behalf of our children’s planet and future.\n\nTo learn more about your offset please visit the following page.`
