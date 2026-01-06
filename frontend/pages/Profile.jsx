import React, { useState } from "react"
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import {
    Image,
    StatusBar,
    Text,
    View,
    Switch,
    Pressable,
    TouchableOpacity,
    Platform
} from "react-native"

import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedStyle } from "react-native-reanimated"

import Dialog from "react-native-dialog"
import DialogInput from "react-native-dialog-input"
import { StackActions, CommonActions } from '@react-navigation/native'
import { NavigationActions } from "react-navigation"
import { resetData } from "../modules/data.js"


import styles from "../styles/mainStyles.js"

import Section from "../components/Section.jsx"
import BigButton from "../components/BigButton.jsx"
import Header from "../components/Header.jsx"
import LineBreak from "../components/LineBreak.jsx"
import NavBar from "../components/NavBar.jsx"
import DataRow from "../components/DataRow.jsx"

import { navigate, logOut } from "../modules/navigate.js"
import { callApi } from "../axiosAPI.js"
import { COLORS, consoleLog } from "../modules/util.js"
import BackgroundImage from "../components/BackgroundImage.jsx"
import DropShadow from "react-native-drop-shadow"
import SafeArea from "../components/SafeArea.jsx"

const userStorage = new MMKVLoader().withEncryption().initialize()

async function deleteAccount(username, session, password) {
    consoleLog("username:", username)

    try {
        const response = await callApi({

            url: "/delete-account",
            method: "post",

            data: {
                username, session, password
            }
        })

        consoleLog("Delete account response:")
        consoleLog(response.data)
        return {
            success: response.data.success,
            session: response.data.session,
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, passwordError: "Problem Reaching the Server" }
    }
}

function RenderDeleteButton({ setIsDialogueVisible, session }) {
    if (session != "guest") {
        return (
            <BigButton
                title="Delete Account"
                textcolor="#FFF"
                color={COLORS.RED}
                onPress={() => {
                    setIsDialogueVisible(true)
                }}
            />
        )
    }
}

function RenderConfirm({ componentId, state, setState }) { //nonvisible, <password>, loading, success, error
    const username = userStorage.getString("username")
    const session = userStorage.getString("session")
    if (state == "nonvisible") {
        return
    }
    if (state == "loading") {
        return (
            <Dialog.Container visible={state}>
                <Dialog.Title>Delete Account</Dialog.Title>
                <Dialog.Description>
                    ...
                </Dialog.Description>
            </Dialog.Container>
        )
    }
    if (state == "success") {
        return (
            <Dialog.Container visible={state}>
                <Dialog.Title>Delete Account</Dialog.Title>
                <Dialog.Description>
                    Successfully deleted account
                </Dialog.Description>
                <Dialog.Button label="Proceed" onPress={async () => {
                    setState("nonvisible")
                    resetData()

                    setTimeout(() => {
                        navigate(componentId, "Login", {}, true)
                    }, 200) //necessarry, can't switch screens will changing dialog

                }} />
            </Dialog.Container>
        )
    }
    if (state == "error") {
        return (
            <Dialog.Container visible={state}>
                <Dialog.Title>Delete Account</Dialog.Title>
                <Dialog.Description>
                    The password you entered is incorrect!
                </Dialog.Description>
                <Dialog.Button label="Proceed" onPress={() => {
                    setState("nonvisible")
                }} />
            </Dialog.Container>
        )
    }
    if (state == "session-expired") {
        return (
            <Dialog.Container visible={state}>
                <Dialog.Title>Delete Account</Dialog.Title>
                <Dialog.Description>
                    Your session has expired! Please log in to try again.
                </Dialog.Description>
                <Dialog.Button label="Proceed" onPress={() => {
                    setState("nonvisible")
                    logOut(navigation)
                }} />
            </Dialog.Container>
        )
    }
    return (
        <Dialog.Container visible={state}>
            <Dialog.Title>Delete Account</Dialog.Title>
            <Dialog.Description>
                Are you sure you want to delete this account? You cannot undo this action.
            </Dialog.Description>
            <Dialog.Button label="Cancel" onPress={() => {
                setState("nonvisible")
            }} />
            <Dialog.Button label="Delete" onPress={async () => {
                setState("loading")
                const response = await deleteAccount(username, session, state) //state is the password
                if (response.success == true) {
                    resetData()
                    setState("success")
                }
                else {
                    if (response.session == false) {
                        setState("session-expired")
                    }
                    else {
                        setState("error")
                    }
                }



            }} />
        </Dialog.Container>
    )
}

function DisplayProfileImage() {
    const cameraIcon = require("../assets/images/cameraIcon.png")
    const username = userStorage.getString("username")
    /*
    <Image source={cameraIcon} style={styles.profileImageEditIcon} tintColor={COLORS.GREEN_A}/>
    <View style={styles.profileImageEditBackground}/>
    */
    return (
        <DropShadow style={[styles.profileImageShadow, { flex: 1 }]}>
            <TouchableOpacity style={[styles.profileEmptyImage, { width: "30%" }]}>
                <Text style={styles.profileImageText}>{username ? username.substring(0, 1) : "Guest"}</Text>

            </TouchableOpacity>
        </DropShadow>
    )
}

/* Show on leaderboard switch

                <View style={[styles.dataRow, {width: "85%", marginLeft: "auto", marginRight: "auto"}]}>
                    <Text style={styles.dataRowField}>
                        Show on leaderboard
                    </Text>      
                    <Switch
                    style={{marginLeft:"auto"}}
                        trackColor={{ false: COLORS.DARK_GREY, true: COLORS.DARK_GREY }}
                        thumbColor={isPublic ? COLORS.GREEN_A : "#FFF"}
                        ios_backgroundColor="#3e3e3e"
                        onValueChange={setIsPublic}
                        value={isPublic}
                    />
                </View>
*/

/* profile stats

                <View style={styles.profileStats}>
                    <View style={styles.profileStat}>
                        <Text style={styles.leaderboardUsername}>{"Flights Offset"}</Text>
                        <Text style={styles.profileEmail}>{"2 Flights"}</Text>
                    </View>
                    <View style={styles.profileStat}>
                        <Text style={styles.leaderboardUsername}>{"Total Carbon"}</Text>
                        <Text style={styles.profileEmail}>{"100Ib"}</Text>
                    </View>
                </View>

                <LineBreak height="7%"/>
*/


function ProfilePage({componentId, navigation }) {
    const username = userStorage.getString("username")
    const email = userStorage.getString("email")
    const session = userStorage.getString("session")
    const [isDialogVisible, setIsDialogueVisible] = useState(false)
    const [confirmState, setConfirmState] = useState("nonvisible")
    const [isPublic, setIsPublic] = useState(true)
    return (
        <SafeArea style={styles.body}>
            <Header navigation={navigation} />
            <BackgroundImage />
            <LineBreak height="15%" />
            <Section height={session == "guest" ? (Platform.isPad ? "60%" : "54%") : (Platform.isPad ? "70%" : "60%")} navigation={navigation} title="" overflow="hidden">
                <LineBreak height="7%" />
                <View style={styles.profileContainer}>
                    <DisplayProfileImage />
                    <LineBreak height="3%" />
                    <View style={styles.profileNameContainer}>
                        <Text style={styles.profileUsername}>{username}</Text>
                        {email != "none" ? <Text style={styles.profileEmail}>{email}</Text> : <></>}
                    </View>
                </View>

                <LineBreak height="3%" />


                <BigButton
                    title="Log Out"
                    color={COLORS.GREEN}
                    onPress={() => {
                        consoleLog("logged out")
                        logOut(componentId)
                    }}
                />

                <RenderDeleteButton setIsDialogueVisible={setIsDialogueVisible} session={session} />
                <DialogInput isDialogVisible={isDialogVisible}
                    title={"Delete Account"}
                    message={"To delete your Green Skies account and all associated data, please enter your login password"}
                    hintInput={"Password..."}
                    submitInput={(inputText) => {
                        setIsDialogueVisible(false)
                        setConfirmState(inputText)
                    }}
                    closeDialog={() => { setIsDialogueVisible(false) }}>
                </DialogInput>
                <RenderConfirm navigation={navigation} state={confirmState} setState={setConfirmState} />

                <LineBreak height="3%" />

                <Pressable style={styles.resetPasswordBox} onPress={() => {
                    navigate(componentId, "Reset Password")
                }}>
                    <Text style={styles.resetPasswordButton}>
                        Forgot my password
                    </Text>
                </Pressable>

            </Section>
            <NavBar componentId={componentId} selected="profile" />

        </SafeArea>
    )
}



export default ProfilePage