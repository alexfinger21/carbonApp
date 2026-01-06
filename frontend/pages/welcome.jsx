import {
    View,
    Text,
    Image,
    Platform,
    Linking,
} from "react-native"


import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import styles from "../styles/mainStyles.js"
import SmallButton from "../components/SmallButton.jsx"
import Header from "../components/Header.jsx"
import CustomStatusBar from "../components/CustomStatusBar.jsx"
import { navigate } from "../modules/navigate.js"

import LineBreak from "../components/LineBreak.jsx"
import { COLORS } from "../modules/util.js"
import { useEffect } from "react"
import SafeArea from "../components/SafeArea.jsx"

const userStorage = new MMKVLoader().withEncryption().initialize()

function ShiftIpad() {
    if (Platform.isPad) {
        return (
            <LineBreak height="-15%" />
        )
    }
    return (
        <LineBreak height="-10%" />
    )
}

function Welcome({ componentId, route }) {
    const planeImg = require("../assets/images/plane.png")
    const greenPlaneImg = require("../assets/images/small-green-plane.png")
    const background = require("../assets/images/plane-bg.png")
    const bgImg = require("../assets/images/background-1.jpg")

    const storedUsername = userStorage.getString("username")
    const storedSession = userStorage.getString("session")

    useEffect(() => {
      if(!(storedUsername == null || storedSession == null) && !(storedSession == "guest" && storedUsername == "Guest")) {
            navigate(componentId, "Homepage")
        }
    })

    return (
        <SafeArea style={styles.body}>
            <Header componentId={componentId} />
            <Text style={styles.headerSubtitle}>SAVING THE PLANET</Text>
            <LineBreak height="1.5%" />
            <Text style={styles.headerSubtitle}>ONE FLIGHT AT A TIME</Text>
            <LineBreak height="5%" />

            <Image source={bgImg} style={styles.chooseAccountBackground} />
            <LineBreak height="8%" />
            <SmallButton rightImage={greenPlaneImg} title={"Take Flight"} onPress={() => {
                navigate(componentId, "Choose Account")
            }}/>
            <LineBreak height="5%" />
            <Text style={[styles.smallText, { color: COLORS.DARK_GREY, textAlign: "center", marginTop: "2%" }]}> 
                Green Skies offers aviation passengers the opportunity to efficiently offset the carbon footprint 
                generated from air travel.  
                 Green Skies executes transactions to procure a combination of certified carbon offsets and renewable
                energy certificates. 
            </Text>
            <Text style={[styles.welcomeDisclaimer]}>Patent Pending</Text>

        </SafeArea>
    )
}

export default Welcome
