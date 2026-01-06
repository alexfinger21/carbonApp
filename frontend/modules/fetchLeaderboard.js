import { callApi } from "../axiosAPI"
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import { consoleLog } from "./util"

const userStorage = new MMKVLoader().withEncryption().initialize()

function getRankings(type, bottom, top) {
    return new Promise(async (res, rej) => {
       const response = await callApi({
            url: "/leaderboard",
            method: "GET",

            params: {
                username: userStorage.getString("username"),
                session: userStorage.getString("session"),
                statType: type,
                bottom: bottom,
                top: top,
            }
       }) 

        if (response.data.success) {
            return res(response.data.vals)
        }

        consoleLog(response)

        return rej(response)
    }).catch(e => {
         consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    })
}

export {getRankings}
