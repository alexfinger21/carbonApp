import React from "react";
import {
    Image,
    StatusBar,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import { callApi, validateSession } from "../axiosAPI.js"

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

import { displayTime, consoleLog, COLORS } from "../modules/util.js";
import FormErrorText from "../components/FormErrorText.jsx";
import BackgroundImage from "../components/BackgroundImage.jsx";
import SafeArea from "../components/SafeArea.jsx";


const userStorage = new MMKVLoader().withEncryption().initialize()

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const isInUs = timeZone.startsWith('America/');

const USER_REGEX = /[a-zA-Z0-9@._]+/


async function requestCode(email) {
    consoleLog("Email: " + email)

    try {
        const response = await callApi({

            url: "/reset-password",
            method: "post",

            data: {
                email: email
            }
        })

        consoleLog("Request Code Response:")
        consoleLog(response.data)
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

function DisplayMenu(componentId, setState) {
    const [emailError, setEmailError] = React.useState("")
    const [email, setEmail] = React.useState("")

    const emailIcon = require("../assets/images/emailIcon.png")

    return (
        <Section height="70%" componentId={componentId} title="       Forgot Password?">
            <Text style={styles.normalText}>
                Enter your email address
            </Text>
            <LineBreak height="3%" />
            <FormTextArea
                placeholder="Email"
                type="number"
                icon={emailIcon}
                iconOpacity={email ? 0.8 : 0.4}
                onChangeText={(txt) => {
                    const regexRes = USER_REGEX.exec(txt)
                    str = regexRes ? regexRes[0] : null

                    if (str != txt && txt.length > 0) {
                        consoleLog(str, txt)
                        setEmailError("Email is invalid")
                    } else {
                        setEmailError("")
                        setEmail(txt)
                    }
                }}
            />
            <FormErrorText
                text={emailError}
            />

            <BigButton
                title="SEND LINK TO EMAIL"
                color={COLORS.GREEN_A}
                onPress={async () => {
                    if (emailError == "") {
                        setState({
                            state: 1,
                            message: "",
                        }) //sending
                        const response = await requestCode(email)
                        if (response.success) {
                            setState({
                                state: 2,
                                email: email,
                                message: response.message
                            }) //success
                        }
                        else {
                            setState({
                                state: 3,
                                message: response.message
                            }) //error
                        }
                    }
                }}
            />
        </Section>
    )
}

function DisplaySending(componentId) {
    return (
        <Section height="70%" componentId={componentId} title="       Forgot Password?">
            <LineBreak height="3%" />
            <ActivityIndicator size="large" color="#73A566" style={styles.activityIndicator} />
            <Text style={styles.normalText}>
                Sending...
            </Text>
        </Section>
    )
}

function DisplaySuccess(componentId, email) {
    const checkmarkCircle = require("../assets/images/checkmarkCircle.png")
    return (
        <Section height="50%" componentId={componentId}>
            <LineBreak height={"5%"}/>
            <View style={styles.imageAndText}>
                <Image source={checkmarkCircle} style={styles.checkmarkCircle} />
                <Text style={[styles.successMessage]}>
                    Forgot Password
                </Text>
            </View>
            <LineBreak height={"3%"} />
            <Text style={[styles.normalText, styles.centered]}>
                {`Email with instructions sent to ${email}. Please check your junk or spam folder`}
            </Text>
            <BigButton
                title="Continue"
                color={COLORS.GREEN_A}
                onPress={async () => {
                    navigate(componentId, "Login")
                }}
            />
        </Section>
    )
}

function DisplayError(componentId, message) {
    const xCircle = require("../assets/images/xCircle.png")

    return (
        <Section height="70%" componentId={componentId}>
            <LineBreak height={"5%"}/>
            <View style={styles.imageAndText}>
                <Image source={xCircle} style={styles.checkmarkCircle} />
                <Text style={[styles.successMessage]}>
                    Forgot Password
                </Text>
            </View>
            <LineBreak height={"3%"} />
            <Text style={[styles.normalText, styles.centered]}>
                {message}
            </Text>
            <BigButton
                title="Continue"
                color={COLORS.GREEN_A}
                onPress={async () => {
                    navigate(componentId, "Login")
                }}
            />
        </Section>
    )
}

function DisplayContent({ componentId, state, setState }) {

    switch (state.state) {
        case 0:
            return DisplayMenu(componentId, setState)
        case 1:
            return DisplaySending(componentId)
        case 2:
            return DisplaySuccess(componentId, state.email)
        case 3:
            return DisplayError(componentId, state.message)
    }
}


function ResetPassword({ componentId, route },) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const [state, setState] = React.useState({
        state: 0,
        email: "",
        message: "",
    }) //0 is unsent, 1 is sending, 2 is success, 3 is error

    return (
        <SafeArea style={styles.body}>
            <Header componentId={componentId} />
            <BackgroundImage/>

            <LineBreak height="10%" />

            <DisplayContent componentId={componentId} state={state} setState={setState} />

        </SafeArea>
    )
}



export default ResetPassword