import React from "react";
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import {
    Image,
    StatusBar,
    Text,
    View,
    Animated,
    Alert,
    Platform,
} from "react-native";

import { useState } from "react";

import {
    CodeField,
    Cursor,
    useBlurOnFulfill,
    useClearByFocusCell,
} from 'react-native-confirmation-code-field'

import { setVerificationError } from "../redux/verificationSlice.js";
import { store } from "../redux/store.js"
import { callApi } from "../axiosAPI.js";

import styles from "../styles/mainStyles.js"

import Section from "../components/Section.jsx"
import BigButton from "../components/BigButton.jsx"
import Header from "../components/Header.jsx"
import LineBreak from "../components/LineBreak.jsx"
import NavBar from "../components/NavBar.jsx"
import DataRow from "../components/DataRow.jsx"
import NavLink from "../components/NavLink.jsx"
import { COLORS, consoleLog } from "../modules/util.js"

import { navigate, logOut } from "../modules/navigate.js"
import { Provider, useDispatch, useSelector } from "react-redux";
import FormErrorText from "../components/FormErrorText.jsx";
import SafeArea from "../components/SafeArea.jsx";

const userStorage = new MMKVLoader().withEncryption().initialize()

const { Value, Text: AnimatedText } = Animated

const CELL_COUNT = 6

const numberOnlyRegex = /^[0-9]+$/

const CELL_SIZE = 70
const CELL_BORDER_RADIUS = 4
const DEFAULT_CELL_BG_COLOR = COLORS.DARKEST_GREY
const NOT_EMPTY_CELL_BG_COLOR = COLORS.GREEN_A
const ACTIVE_CELL_BG_COLOR = COLORS.DARKER_GREY

const animationsColor = [...new Array(CELL_COUNT)].map(() => new Value(0))
const animationsScale = [...new Array(CELL_COUNT)].map(() => new Value(1))

const animateCell = ({ hasValue, index, isFocused }) => {
    Animated.parallel([
        Animated.timing(animationsColor[index], {
            useNativeDriver: false,
            toValue: isFocused ? 1 : 0,
            duration: 100,
        }),
        Animated.spring(animationsScale[index], {
            useNativeDriver: false,
            toValue: hasValue ? 0 : 1,
            duration: hasValue ? 50 : 50,
            speed: hasValue ? 20 : 50,
        }),
    ]).start()
};



async function resendCode(email) {
    consoleLog("attempting verification...")

    try {
        const response = await callApi({

            url: "/resend-verify-email",
            method: "post",

            data: {
                email: email,
                resendCode: true,
            }
        })

        consoleLog("Resend Code Response:")
        consoleLog(response.data)
        return {
            success: response.data.success,
            message: response.data.message
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    }
}


async function verifyCode(username, code) {
    consoleLog("attempting verification...")

    try {
        const response = await callApi({

            url: "/confirm-account",
            method: "post",

            data: {
                username, code
            }
        })

        consoleLog("Verification Response:")
        consoleLog(response.data)
        return {
            success: response.data.success,
            username: response.data.username,
            session: response.data.session,
            email: response.data.email,
            verificationError: response.data.message != null && response.data.message != undefined ? response.data.message : "Code is incorrect or expired"
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, verificationError: "Problem Reaching the Server" }
    }
}


function Verify({ componentId, props }) {
    consoleLog("VErify props: ", props)
    const [value, setValue] = useState('');
    const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT })
    const [_, getCellOnLayoutHandler] = useClearByFocusCell({
        value,
        setValue,
    });

    const dispatch = useDispatch()
    const { verificationError } = useSelector((state) => state.verification)

    function renderCell({ index, symbol, isFocused }) {
        const hasValue = Boolean(symbol)
        const animatedCellStyle = {
            backgroundColor: hasValue
                ? animationsScale[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [NOT_EMPTY_CELL_BG_COLOR, ACTIVE_CELL_BG_COLOR],
                })
                : animationsColor[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [DEFAULT_CELL_BG_COLOR, ACTIVE_CELL_BG_COLOR],
                }),
            borderRadius: animationsScale[index].interpolate({
                inputRange: [0, 1],
                outputRange: [CELL_SIZE, CELL_BORDER_RADIUS],
            }),
            transform: [
                {
                    scale: animationsScale[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.2, 1],
                    }),
                },
            ],
        }
        setTimeout(() => {
            animateCell({ hasValue, index, isFocused });
        }, 0);

        return (
            <AnimatedText
                key={index}
                style={[styles.cell, animatedCellStyle]}
                onLayout={getCellOnLayoutHandler(index)}>
                {symbol || (isFocused ? <Cursor /> : null)}
            </AnimatedText>
        );
    }

    return (
        <SafeArea style={styles.body}>
            <Header componentId={componentId} />
            <LineBreak height="15%" />
            <Section height="50%" componentId={componentId} showBackButton={true} title={`Hi, ${props.username}`}>
                <Text style={[styles.normalText, {textAlign: "center"}]}>
                    {`To verify your account please enter the code we sent to ${props.email}`}
                </Text>
                <LineBreak height="5%" />
                <CodeField
                    ref={ref}
                    {...props}
                    value={value}
                    onChangeText={(val) => {
                        setValue(val)
                        dispatch(setVerificationError(""))
                    }}
                    onEndEditing={() => {
                        if (value.length < 6) {
                            dispatch(setVerificationError("Code is not complete"))
                            return
                        }
                        consoleLog(value)
                        const res = numberOnlyRegex.exec(value)
                        consoleLog(res)
                        if (res == null || res == undefined) {
                            dispatch(setVerificationError("Code can only contain numbers"))
                            return
                        }
                        dispatch(setVerificationError(""))
                    }}
                    cellCount={CELL_COUNT}
                    rootStyle={styles.codeFieldRoot}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    renderCell={renderCell}
                />
                <LineBreak height={Platform.isPad ? "8%" : 5} />
                <FormErrorText text={verificationError}/>
                <LineBreak height={"3%"} />
                <BigButton
                    title="VERIFY"
                    color={COLORS.GREEN_A}
                    onPress={async () => {
                        if (value.length < 6) {
                            dispatch(setVerificationError("Code is not complete"))
                            return
                        }
                        const res = numberOnlyRegex.exec(value)
                        if (res == null || res == undefined) {
                            dispatch(setVerificationError("Code can only contain numbers"))
                            return
                        }
                        const response = await verifyCode(props.username, value)
                        if (response.success != true) {
                            dispatch(setVerificationError(response.verificationError))
                        }
                        else {
                            dispatch(setVerificationError(""))
                            consoleLog(props.username, props.email, response.session)
                            userStorage.setBool("firstLoad", false)
                            userStorage.setString("username", props.username)
                            userStorage.setBool("rememberMe", true)
                            userStorage.setString("session", response.session)
                            userStorage.setString("email", props.email)
                            navigate(componentId, "Homepage", { username: props.username }, true)
                        }
                    }}
                />

                <LineBreak height="3%" />

                <View style={[styles.navlinkRow, { paddingLeft: "0%" }]}>
                    <NavLink
                        text="Resend Code"
                        underline={true}
                        onPress={async () => {
                            let response = await resendCode(props.email)
                            if(response.success) {
                                Alert.alert(`Code Resent to ${props.email}`, "Try checking the 'All Mail' category")
                            }
                            else {
                                Alert.alert("Code Not Sent", response.message)
                            }
                        }}
                    />
                    <NavLink
                        text="Change Email"
                        underline={true}
                        color="#AEAEAE"
                        onPress={() => {
                            navigate(componentId, "Create Account")
                        }}
                    />


                </View>

            </Section>

        </SafeArea>
    )
}



export default Verify