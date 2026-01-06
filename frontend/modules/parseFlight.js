import { navigate } from "./navigate"
import { MMKVLoader } from "react-native-mmkv-storage"
import { setFormError, setFlightNumber } from "../redux/identSlice.js"
import { callApi } from "../axiosAPI"
import { getDefaults } from "./constants.js"
import { resetData } from "./data"
import { consoleLog } from "./util.js"
import { getGlobalCache } from "./cache.js"

const userStorage = new MMKVLoader().withEncryption().initialize()

const flightResults = Object.freeze({
    singular: 0,
    multiple: 1,
    incomplete: 2
})

async function lookup(username, session, ident, flightType) {
    consoleLog(flightType)

    try {
        const response = await callApi({

            url: "/find",
            method: "post",

            data: {
                username: username,
                session: session,
                flightType: flightType ? flightType.toLowerCase() : "private",
                ident: ident
            }
        })

        consoleLog("Lookup Response:")
        //consoleLog(response.data)
        return {
            success: response.data.success,
            hasAssistiveData: response.data.assistiveData,
            data: response.data,
            session: response.data?.session,
            flights: response.data?.flights,
            message: response.data?.message,
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    }
}

//async function getFlight(flightName, navigation, navigate, userStorage, globalCache, dispatch) {
async function getFlight({flightName, dispatch, navigation, flightType}) { //redirects to fallback if given, else custom flight 1

    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const aircraftCache = getGlobalCache("aircraft")
    consoleLog("CACHE RES", aircraftCache.retrieveFlight(flightName))
    
    return new Promise((resolve, reject) => {
        lookup(username, session, flightName, flightType)
            .then((response) => {
                consoleLog("\n\n\nGOT HERE!!!\n\n")

                if (response.session === false) {
                    consoleLog("no session!")
                    resetData()
                    navigate(navigation, "Login")
                    return reject("Session expired")
                }

                if (response.success == true && response.hasAssistiveData == true) { //incomplete data, to be used with other user input
                    return resolve({flightResult: flightResults.incomplete, info: response.data})
                }
                else if (response.success == false || response.flights.length < 1) {
                    consoleLog("failed..")
                    return reject("Look up failed: " + response.data?.message ?? "no reason provided")
                }
                else if (response.flights.length == 1) {
                    consoleLog("singular")
                    
                    Promise.resolve().then(() => {
                        aircraftCache.addFlight(response.flights[0])
                        userStorage.setString("aircraftCacheData", JSON.stringify(aircraftCache))
                    })
                    
                    dispatch(setFormError(""))
                    return resolve({ info: response.flights[0], flightResult: flightResults.singular})
                }
                else {
                    consoleLog("multiple")

                    Promise.resolve().then(() => {
                        for (const f of response.flights) {
                            aircraftCache.addFlight(f)
                        }

                        userStorage.setString("aircraftCacheData", JSON.stringify(aircraftCache))
                    })

                    dispatch(setFormError(""))
                    return resolve({info: response.flights, flightResult: flightResults.multiple})
                }
        })
    })
}

export {lookup, getFlight, flightResults}
