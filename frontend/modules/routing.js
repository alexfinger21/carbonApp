import { DOMParser } from "react-native-html-parser"
import { consoleLog } from "./util"

export async function getTravelInfo(html) {
    try {
        html = html.replace("async", "")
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
        const ind = html.indexOf(" miles")
        const sliceA = html.substring(ind - 10, ind)
        consoleLog("\nSLICE A IS:", sliceA)
        const distance = parseInt(/([0-9])+/g.exec(sliceA.replace(",", "")))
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


export async function getInfoBetween(origin, destination, setErrorText) { //returns [success, cost, recs]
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
