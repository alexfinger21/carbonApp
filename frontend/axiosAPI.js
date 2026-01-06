import axios from "axios"
import {navigate} from "./modules/navigate.js"

import { consoleLog } from "./modules/util.js"


const callApi = axios.create({
    timeout: 8000,
    //baseURL: "http://10.0.0.92:8080/api",
    //baseURL: "http://10.0.0.89:8080/api",
    //baseURL: "http://10.0.2.2:8080/api",
    //baseURL: "http://206.180.180.102/api",
    //baseURL: "http://localhost:8080/api",
    baseURL: "https://skies.green/api",
})

export {callApi}

export async function validateSession(username, session) {
    consoleLog("attempting to validate session...")
    consoleLog(username, session)
    try {
        const response = await callApi({

            url: "/validate",
            method: "post",

            data: {
                session: session,
                username: username,
            }
        })

        return response.data.success
    }
    catch (e) {
        consoleLog(e)
        return false
    }
}
