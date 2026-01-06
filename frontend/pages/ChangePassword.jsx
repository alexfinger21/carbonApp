import React, { useState } from "react";
import {
    Image,
    StatusBar,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from "react-native"

import SafeArea from "../components/SafeArea.jsx"

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import { StackActions, CommonActions } from '@react-navigation/native'

import { callApi, validateSession } from "../axiosAPI.js"
import { checkPassword, isLoggedIn, consoleLog, COLORS } from "../modules/util.js";
import { logOut } from "../modules/navigate.js"

import {
    Colors,
} from "react-native/Libraries/NewAppScreen";

import { Provider, useSelector, useDispatch } from "react-redux";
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
import { navigate } from "../modules/navigate.js";

const userStorage = new MMKVLoader().withEncryption().initialize()

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const isInUs = timeZone.startsWith('America/');

const PWD_REGEX = /[a-zA-Z0-9!@#$%]+/

async function callChangePassword(newPassword, token) {
    try {
        const response = await callApi({

            url: "/validate-reset-password",
            method: "post",

            data: {
                password: newPassword,
                token: token
            }
        })

        consoleLog("Response: ")
        consoleLog(response.data)

        return {
            success: response.data.success,
            message: response.data.message,
            logOut: response.data.logOut != undefined ? response.data.logOut : false
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    }
}


function getPasswordError(password, confirmPassword) {
    consoleLog(password)
    consoleLog(confirmPassword)
    if (password.error != false) {
        return password.error
    }
    if (password.value != confirmPassword.value || confirmPassword.error) {
        return "Password doesn't match"
    }
    if (confirmPassword.error != false) {
        return confirmPassword.error
    }
    return ""
}

function ChangePassword({ componentId, token, username }) {

    const lockIcon = require("../assets/images/lockIcon.png")

    const [password, setPassword] = useState({
        value: "",
        error: false,
    })
    const [confirmPassword, setConfirmPassword] = useState({
        value: "",
        error: false,
    })

    consoleLog("Token: " + token)

    return (
        <SafeArea style={styles.body}>
            <Header componentId={componentId} />

            <LineBreak height="10%" />

            <Section height="70%" componentId={componentId} title={`Hi, ${username}`} >
                <Text style={styles.normalText}>
                    Set your new password here
                </Text>

                <LineBreak height="3%" />

                <FormTextArea
                    placeholder="Password"
                    type="password"
                    textContentType="password"
                    autoComplete="password"
                    importantForAutofill="yes"
                    secureTextEntry={true}
                    icon={lockIcon}
                    iconOpacity={0.5}
                    onChangeText={async (txt) => {
                        const regexRes = PWD_REGEX.exec(txt)
                        str = regexRes ? regexRes[0] : null

                        if (str != txt && txt.length > 0) {
                            setPassword({
                                value: "",
                                error: "Password Invalid",
                            })
                        } else {
                            pwdStrength = await checkPassword(str)
                            if (pwdStrength.success) {
                                setPassword({
                                    value: str,
                                    error: false,
                                })
                            }
                            else {
                                setPassword({
                                    value: "",
                                    error: pwdStrength.message,
                                })
                            }

                        }
                    }}
                />

                <LineBreak height="3%" />

                <FormTextArea
                    placeholder="Confirm Password"
                    type="password"
                    textContentType="password"
                    autoComplete="password"
                    importantForAutofill="yes"
                    secureTextEntry={true}
                    icon={lockIcon}
                    iconOpacity={0.5}
                    onChangeText={async (txt) => {
                        const regexRes = PWD_REGEX.exec(txt)
                        str = regexRes ? regexRes[0] : null

                        if (str != txt && txt.length > 0) {
                            setConfirmPassword({
                                value: "",
                                error: "Password Invalid",
                            })
                        } else {
                            pwdStrength = await checkPassword(str)
                            if (pwdStrength.success) {
                                setConfirmPassword({
                                    value: str,
                                    error: false,
                                })
                            }
                            else {
                                setConfirmPassword({
                                    value: "",
                                    error: pwdStrength.message,
                                })
                            }
                        }
                    }}
                />

                <Text style={styles.formErrorText}> {getPasswordError(password, confirmPassword)}</Text>


                <BigButton
                    title="Set Password"
                    color={COLORS.GREEN_A}
                    onPress={async () => {
                        if (getPasswordError(password, confirmPassword) == "") {
                            const response = await callChangePassword(password.value, token)
                            if (response.success) {
                                Alert.alert("Password Reset Successfully",
                                    "To continue, please log in to your account",
                                    [
                                        {
                                            text: "OK", onPress: () => {
                                                if(isLoggedIn()) {
                                                    logOut(navigation)
                                                    return
                                                }
                                                navigation.dispatch(
                                                    CommonActions.reset({
                                                        index: 0,
                                                        routes: [{
                                                            name: "Login",
                                                            params: {}
                                                        }]
                                                    })
                                                )
                                                return
                                            }
                                        }
                                    ])
                            }
                            else {
                                Alert.alert("Reset Password Failed",
                                    response.message,
                                    [
                                        {
                                            text: "OK", onPress: () => {
                                                consoleLog("LogOut: " + response.logOut)
                                                if(response.logOut == true) {
                                                    if(isLoggedIn()) {
                                                        logOut(navigation)
                                                        return
                                                    }
                                                    navigation.dispatch(
                                                        CommonActions.reset({
                                                            index: 0,
                                                            routes: [{
                                                                name: "Login",
                                                                params: {}
                                                            }]
                                                        })
                                                    )
                                                    return
                                                }
                                            }
                                        }
                                    ]
                                )
                            }
                        }
                        else {
                            Alert.alert(getPasswordError(password, confirmPassword))
                        }
                    }}
                />
            </Section>

            <LineBreak height="10%" />

        </SafeArea>
    )
}



export default ChangePassword