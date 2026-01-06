import {
    View,
    Image,
    TouchableOpacity,
    Linking,
    useWindowDimensions,
    Text,
} from "react-native"

import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import styles from "../styles/mainStyles.js"
import Header from "../components/Header.jsx"
import LineBreak from "../components/LineBreak.jsx"
import { navigate } from "../modules/navigate.js"
import { Colors } from "../styles/mainStyles.js"

import NavLink from "../components/NavLink.jsx"
import DropShadow from "react-native-drop-shadow"
import HollowButton from "../components/HollowButton.jsx"
import SafeArea from "../components/SafeArea.jsx"

const userStorage = new MMKVLoader().withEncryption().initialize()

function ChooseAccount({ componentId, route }) {
    const guestImg = require("../assets/images/guest-button.png")
    const loginImg = require("../assets/images/login-button.png")
    const createAccImg = require("../assets/images/create-acc-button.png")
    const bgImg = require("../assets/images/background-1.jpg")


    return (
        <SafeArea style={styles.body}>
            <Header componentId={componentId} />
            <Text style={styles.headerSubtitle}>SAVING THE PLANET</Text>
            <LineBreak height="1.5%"/>
            <Text style={styles.headerSubtitle}>ONE FLIGHT AT A TIME</Text>
            <LineBreak height="5%" />

            <Image source={bgImg} style={styles.chooseAccountBackground} />

            <HollowButton
                title="LOG IN"
                full={true}
                color="#73A566"
                onPress={() => {
                    navigate(componentId, "Login")
                }}
            />

            <LineBreak height="2%" />
            
            <HollowButton
                title="CONTINUE AS GUEST"
                color="#7b9486"
                onPress={() => {
                    userStorage.setBool("firstLoad", false) //configure user as guest
                    userStorage.setString("username", "Guest")
                    userStorage.setString("session", "guest")
                    userStorage.setString("email", "none")
                    userStorage.setBool("rememberMe", false)

                    navigate(componentId, "Homepage", { username: "Guest" })
                }}
            />

            <LineBreak height="2%" />

            <HollowButton
                title="CREATE ACCOUNT"
                color="#7b9486"
                onPress={() => {
                    navigate(componentId, "Create Account")
                }}
            />


            <View style={{ flexDirection: "column", justifyContent: "space-evenly", flex: 1 }}>

                <View style={[styles.navlinkRow, { paddingLeft: "0%" }]}>
                    <NavLink
                        text="LEARN MORE ABOUT GREEN SKIES"
                        color="#FFF"
                        style={{
                            fontFamily: "SweetSansProMedium"
                        }}
                        align="right"
                        underline={true}
                        onPress={() => {
                            Linking.openURL("https://skies.green/policy")
                        }}
                    />
                </View>

                <View style={[styles.navlinkRow, { paddingLeft: "0%" }]}>
                    <NavLink
                        text="PRIVACY POLICY"
                        color={Colors.DARK_GREY}
                        align="right"
                        underline={true}
                        onPress={() => {
                            Linking.openURL("https://skies.green/policy")
                        }}
                    />
                </View>
            </View>

        </SafeArea>
    )
}

/*



            <View style={styles.loginImageContainer}>
                <DropShadow style={styles.bigShadow}>
                    <TouchableOpacity style={styles.loginImage} onPress={() => {
                        navigate(navigation, "Login")
                    }}>
                        <Image source={loginImg} style={[styles.loginImage, {height: "100%"}]}/>
                    </TouchableOpacity>
                </DropShadow>
                <LineBreak height={useWindowDimensions().width * .05    }/>
                <DropShadow style={styles.bigShadow}>
                    <View style={styles.bottomOptionContainer}>
                        <TouchableOpacity style={{height: "auto", width: 45.33045977 * .95 + "%", aspectRatio: 0.69264, marginRight: useWindowDimensions().width * .05}} onPress={() => {
                        userStorage.setBool("firstLoad", false) //configure user as guest
                        userStorage.setString("username", "Guest")
                        userStorage.setString("session", "guest")
                        userStorage.setString("email", "none")
                        userStorage.setBool("rememberMe", false)

                        navigate(navigation, "Homepage", { username: "Guest" })
                        }}>
                            <Image source={guestImg} style={{height: "100%", width: "100%"}}/>
                        </TouchableOpacity>
                        <TouchableOpacity style={{height: "auto", width: 54.669540229 * .95 + "%", aspectRatio: 0.83442982456}} onPress={() => {
                            navigate(navigation, "Create Account")
                        }}>
                            <Image source={createAccImg} style={[{width: "100%", height: "100%"}]}/>
                        </TouchableOpacity>
                    </View>
                </DropShadow>
            </View>

            */
export default ChooseAccount
