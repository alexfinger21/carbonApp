import React from "react"
import {
    Text,
    StyleSheet,
    Switch,
    Alert,
    View,
    PermissionsAndroid,
    Platform,
} from "react-native"

import { Provider, useSelector, useDispatch } from "react-redux"
import { setCameraFlash, setCameraText } from "../redux/cameraSlice.js"
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions'

import { Camera, CameraType } from 'react-native-camera-kit'

import Torch from "react-native-torch"

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import styles from "../styles/mainStyles.js"

import Header from "../components/Header.jsx"
import NavBar from "../components/NavBar.jsx"
import { useEffect, useState } from "react"
import { navigate } from "../modules/navigate.js";
import { resetData } from "../modules/data.js"
import { callApi, validateSession } from "../axiosAPI.js"
//import { useIsFocused } from "@react-navigation/native";
import { setCameraPermission } from "../redux/permissionsSlice.js"
import { getGlobalCache } from "../modules/cache.js"
import { lookup } from "../modules/parseFlight.js"
import { COLORS, consoleLog } from "../modules/util.js";
import SafeArea from "../components/SafeArea.jsx"

const FLIGHTAWARE_REGEX = /^[a-zA-Z]+[0-9]+[a-zA-Z]*$/

const userStorage = new MMKVLoader().withEncryption().initialize()

let searching = false

function requestAndroidPerms(dispatch) {
    const askPerms = async () => {
        res = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
                title: 'GreenSkies Camera Permission',
                message:
                    'GreenSkies needs access to your camera ' +
                    'so you can scan QR codes.',
                buttonNeutral: 'Ask Me Later',
                buttonNegative: 'Cancel',
                buttonPositive: 'Allow',
            }
        )

        consoleLog("setting cam")
        consoleLog(res)

        dispatch(setCameraPermission(res))

    }

    const checkPerms = async () => {
        const res = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA)

        consoleLog("CAMERA PERMS")
        consoleLog(res)

        dispatch(setCameraPermission(res == true))

        if (res == false) {
            print(res)
            askPerms()
        }
    }
    checkPerms()
}

function requestIOSPerms(dispatch) {
    request(PERMISSIONS.IOS.CAMERA).then((result) => {
        consoleLog("Result:")
        consoleLog(result)
        dispatch(setCameraPermission(result == "granted"))
        return result
    });
}

function checkIOSPerms() {
    check(PERMISSIONS.IOS.LOCATION_ALWAYS)
        .then((result) => {
            switch (result) {
                case RESULTS.UNAVAILABLE:
                    consoleLog('This feature is not available (on this device / in this context)');
                    break;
                case RESULTS.DENIED:
                    consoleLog('The permission has not been requested / is denied but requestable');
                    break;
                case RESULTS.LIMITED:
                    consoleLog('The permission is limited: some actions are possible');
                    break;
                case RESULTS.GRANTED:
                    consoleLog('The permission is granted');
                    break;
                case RESULTS.BLOCKED:
                    consoleLog('The permission is denied and not requestable anymore');
                    break;
            }
        })
        .catch((error) => {
            consoleLog("Error checking permissions!")
        });
}

function GetCamera({ navigation, username, session, hasPermission }) {
    //const isFocused = useIsFocused() //unmount the camera when the user leaves the screen
    const dispatch = useDispatch()
    const { cameraFlash, cameraText } = useSelector((state) => state.camera)
    const switchToggle = () => {
        if (cameraFlash == "on" || cameraFlash == "auto") {
            dispatch(setCameraFlash("off"))
        }
        else {
            dispatch(setCameraFlash("on"))
        }
    }


    if (hasPermission != true) {
    //if (!isFocused || hasPermission != true) {
        return null
    }
    else {
        return (
            <View style={styles.cameraContainer}>
                <Camera
                    ref={(ref) => (this.camera = ref)}
                    style={styles.camera}
                    cameraType={CameraType.Back} // front/back(default)
                    torchMode={cameraFlash}
                    onError={() => {
                        Alert.alert("There was a problem using your camera", "Sorry!")
                    }}
                    // Barcode props
                    scanBarcode={true}
                    onReadCode={async (event) => {
                        consoleLog("SEARCHING: ", searching)

                        if (searching == false) {
                            searching = true
                            consoleLog("FOUND: " + event.nativeEvent.codeStringValue)
                            consoleLog(event.nativeEvent.codeStringValue)
                            const res = /[^/]+$/.exec(event.nativeEvent.codeStringValue)
                            if (res == undefined || res == null) {
                                dispatch(setCameraText("QR Code is Malformed"))
                                setTimeout(() => {
                                    searching = false
                                }, 1000)
                                return
                            }
                            const tailNumber = res[0]
                            if (tailNumber == null || tailNumber == undefined) {
                                dispatch(setCameraText("QR Code is Malformed"))
                                setTimeout(() => {
                                    searching = false
                                }, 1000)
                                return
                            }

                            //consoleLog("qr code res: " + tailNumber)
                            dispatch(setCameraText("Searching for flight..."))


                            cacheRes = false // getGlobalCache().retrieveFlight(tailNumber)
                            //consoleLog("CACHE RESULT: ")
                            //consoleLog(cacheRes)
                            //consoleLog(getGlobalCache())


                            //consoleLog(cacheRes.length)

                            const response = (cacheRes && cacheRes.length > 0) ? { flights: cacheRes } : await lookup(username, session, tailNumber, "private")
                            if (response.session === false) {
                                resetData()
                                navigation.navigate("Login")
                                setTimeout(() => {
                                    searching = false
                                }, 1000)
                                return
                            }

                            if (response.success == false || response.flights.length < 1) {
                                dispatch(setCameraText("Flight Not Found"))
                            }
                            else if (response.flights.length == 1) {
                                dispatch(setCameraText("Flight Found"))
                                navigate(navigation, "Flight Details", { info: response.flights[0] })
                            }
                            else {
                                dispatch(setCameraText("Flight Found"))
                                navigate(navigation, "Flight Display", { flights: response.flights })
                            }
                            //consoleLog("undo")
                            setTimeout(() => {
                                searching = false
                                dispatch(setCameraText("QR Code Not Found"))

                            }, 1000)
                            return
                        }
                    }} // optional
                    showFrame={true} // (default false) optional, show frame with transparent layer (qr code or barcode will be read on this area ONLY), start animation for scanner,that stoped when find any code. Frame always at center of the screen
                    laserColor={COLORS.GREEN_B} // (default red) optional, color of laser in scanner frame
                    frameColor='white' // (default white) optional, color of border of scanner frame
                />
                <Text style={styles.cameraText}>
                    {cameraText}
                </Text>
                <View style={{
                    flexDirection: "row",
                    position: "absolute",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    zIndex: 100,
                    top: "8%",
                    right: "10%",
                }}>
                    <Text style={styles.cameraFlashLabel}>
                        Flashlight
                    </Text>
                    <Switch
                        style={styles.cameraFlashToggle}
                        trackColor={{ false: "#767577", true: "#000" }}
                        thumbColor={(cameraFlash == "on" || cameraFlash == "auto")? COLORS.GREEN_A : "#FFF"}
                        ios_backgroundColor="#767577"
                        onValueChange={switchToggle}
                        value={cameraFlash == "on" || cameraFlash == "auto"}
                    />

                </View>
            </View>
        )
    }
}

function ScanQR({componentId, navigation }) {
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")

    const dispatch = useDispatch()

    const { cameraPermission } = useSelector(state => state.permissions)

    consoleLog("qr scanning page")

    useEffect(() => {
        if (Platform.OS == "android") {
            requestAndroidPerms(dispatch)
        }
        else if (Platform.OS == "ios") {
            requestIOSPerms(dispatch)
        }
    })


    consoleLog("Permissions: ")
    consoleLog(cameraPermission)

    return (


        <SafeArea style={styles.body}>
            <Header navigation={navigation} />
            <GetCamera navigation={navigation} username={username} session={session} hasPermission={cameraPermission} />
            <NavBar componentId={componentId} selected="scanQR" />
        </SafeArea>
    )
}




export default ScanQR