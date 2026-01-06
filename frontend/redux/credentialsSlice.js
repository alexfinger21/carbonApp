import {createSlice} from "@reduxjs/toolkit"
import { consoleLog } from "../modules/util"
import MMKVStorage, { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

const userStorage = new MMKVLoader().withEncryption().initialize()

const initialState = {
    username: "",
    password: "",
    rememberMe: userStorage.getBool("rememberMe"),
    formErrorText: {
        username: "",
        password: ""
    },
    passwordVisible: false,
}

const credentialsSlice = createSlice({
    name: "credentials",
    initialState,
    reducers: {
        setUsername: (state, action) => {
            state.username = action.payload
        },
        setPassword: (state, action) => {
            state.password = action.payload
        },
        setRememberMe: (state, action) => {
            consoleLog("Set remember me to: " + action.payload)
            if(action.payload != null && action.payload != undefined) {
                state.rememberMe = action.payload
            }
            else {
                state.rememberMe = !state.rememberMe
            }
        },
        setFormError: (state, action) => {
            state.formErrorText = {...state.formErrorText, ...action.payload}
        },
        setPasswordVisible: (state, action) => {
            state.passwordVisible = action.payload
        }
    }
})

export const {setUsername, setPassword, setRememberMe, setFormError, setPasswordVisible} = credentialsSlice.actions
export default credentialsSlice.reducer