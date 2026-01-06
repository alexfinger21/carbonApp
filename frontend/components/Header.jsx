import styles from "../styles/mainStyles.js"
import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity
} from "react-native";

import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedStyle } from "react-native-reanimated"


import CustomStatusBar from "./CustomStatusBar.jsx";
import { navigate } from "../modules/navigate.js";
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import { COLORS } from "../modules/util.js"
import DropShadow from "react-native-drop-shadow"

const userStorage = new MMKVLoader().withEncryption().initialize()

/* old header

const Header = ({ navigation }) => {
    const username = userStorage.getString("username")
    const session = userStorage.getString("username")

    const logo = require("../assets/images/logoShadow.png")
    return (
        <View style={styles.headerBackground}>
            <View style={styles.headerFiller}/>
            <View style={styles.headerContainer}>
                <CustomStatusBar
                    barStyle="dark-content"
                    backgroundColor={"#F3F3F3"}
                />
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => {
                        if (username != null && session != null) {
                            navigate(navigation, "Homepage", {})
                        }
                        else {
                            navigate(navigation, "Login", {})
                        }
                    }}
                >
                    <View style={styles.headerTextContainer}>
                        <DropShadow style={styles.headerShadow}>
                            <Text style={[styles.headerTitle, {transform: [{translateY: -1}]}]}>
                                Green
                            </Text>
                        </DropShadow>
                    </View>
                    <Image style={styles.logo} source={logo} />
                    <View style={styles.headerTextContainer}>
                        <DropShadow style={styles.headerShadow}>
                            <Text style={styles.headerTitle}>
                                Skies
                            </Text>
                        </DropShadow>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    )
}

*/

const Header = ({componentId}) => {
    const username = userStorage.getString("username")
    const session = userStorage.getString("username")

    const logo = require("../assets/images/logoShadow.png")
    return (
        <Animated.View style={styles.headerBackground} nativeID={"headerId"}>
            <View style={styles.headerFiller}/>
            <View style={styles.headerContainer}>
                <CustomStatusBar
                    barStyle='default'
                    backgroundColor={"#000"}
                />
                <TouchableOpacity
                    style={styles.header}
                    onPress={() => {
                        if (username != null && session != null) {
                            navigate(componentId, "Homepage")
                        }
                        else {
                            navigate(componentId, "Login")
                        }
                    }}
                >
                    <View style={styles.headerTextContainer}>
                        <Text style={[styles.headerTitle, {transform: [{translateY: -1}]}]}>
                            Green Skies
                        </Text>
                    </View>
                    <View style={styles.headerUnderline}/>
                </TouchableOpacity>
            </View>
        </Animated.View>
    )
}


export default Header
