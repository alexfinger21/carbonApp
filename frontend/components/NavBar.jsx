import styles from "../styles/mainStyles.js"
import React, { useRef } from 'react'
import {
    StyleSheet,
    TouchableOpacity,
    Text,
    View,
    Image,
    Animated as RNAnimated,
    Dimensions
} from "react-native"

import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated"

import { setPage } from "../redux/navigationSlice.js"
import { useDispatch, useSelector } from "react-redux"

import { navigate } from "../modules/navigate.js"

import store from "../redux/store.js"
import DropShadow from "react-native-drop-shadow"
import { COLORS, springSettings } from "../modules/util.js"
import LineBreak from "./LineBreak.jsx"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const RenderNavButtonLine = ({ selected }) => {
    const u = Dimensions.get("screen").width / 6
    const w = Dimensions.get("screen").width / 5
    const left = selected == "home" ? u - w / 2 : selected == "profile" ? u * 3 - w / 2 : u * 5 - w / 2
    /*return (
        <DropShadow style={styles.navButtonLineShadow}>
            <Animated.View style={[styles.navButtonLine, {width: w, left: left}]} nativeID="navbuttonLine"/>
        </DropShadow>
    )*/
}
const FONT_BOLD = Platform.OS == "ios" ? "SweetSansPro-Bold" : "SweetSansProBold"

const custom = StyleSheet.create({
    bold: {
        fontFamily: FONT_BOLD,
        color: "#0CA340",
        textAlign: "center",
    },
    regular: {
        textAlign: "center",
    }
})

const unselectedImages = {
    profile: require("../assets/images/navbar/unselected/profile.png"),
    home: require("../assets/images/navbar/unselected/home.png"),
    scanQR: require("../assets/images/navbar/unselected/scanQr.png")
}

const selectedImages = {
    profile: require("../assets/images/navbar/selected/profileSelected.png"),
    home: require("../assets/images/navbar/selected/homeSelected.png"),
    scanQR: require("../assets/images/navbar/selected/scanQrSelected.png")
}

const RenderNavButton = ({ name, displayName, selectedButton, onPress }) => {
    const isSelected = selectedButton == name
    const img = isSelected ? selectedImages[name] : unselectedImages[name]
    const imgSize = Dimensions.get("screen").width / (name=="scanQR" ? 28 : 20)

    const fadeAnim = useRef(new RNAnimated.Value(1)).current // start with full opacity
    const fadeOut = () => {
        RNAnimated.timing(fadeAnim, {
            toValue: 0, // Fade out to zero opacity
            duration: 500, // Duration in milliseconds
            useNativeDriver: true, // Optimize performance
        }).start()
    }
    const fadeIn = () => {
        Animated.timing(fadeAnim, {
            toValue: 1, // Fade in to full opacity
            duration: 500,
            useNativeDriver: true,
        }).start();
    };


    return (
        <TouchableOpacity style={styles.navButtonContainer} onPress={() => {
            /*highlightOpacity.value = withSpring(isSelected ? 0 : .3, springSettings)*/
            onPress()
            //fadeOut()

        }}>
            <View style={{ flex: 1, transform: [{ translateY: isSelected ? 5 : 15 }] }}>
                <View
                    style={{ flex: 1, gap: 7 }}
                >
                    <View style={[styles.navButtonTouch, { "backgroundColor": `rgba(0, 163, 64, ${isSelected ? 0.5 : 0.5})` }]}  nativeID={name + "Highlight"}>
                    </View>
                    <View style={[styles.navButtonHide, { "backgroundColor": `rgba(0, 0, 0, ${isSelected ? 0 : 1})` }]}  nativeID={name + "HighlightHide"}>
                    </View>
                    <View style={styles.navButtonIconContainer}>
                        <Image style={[styles.navButtonIcon, {height: imgSize, width: imgSize}]} source={img} nativeID={name + "Icon"} />
                    </View>
                    <View style={styles.navButtonIconContainer}>
                        <Image style={[styles.navButtonIcon, {height: name=="scanQR" ? imgSize * 1.3 : imgSize, width: imgSize}]} source={img} nativeID={name + "Icon"} />
                    </View>
                    <View style={{ flex: 1 }} nativeID={name + "TextWrapper"}>
                        <Text style={[styles.navButtonText]} nativeID={name + "Text" + (isSelected ? "In" : "Out")}>
                            {displayName}
                        </Text>
                    </View>
                </View>
                <View style={[styles.navButtonTextHide, { "backgroundColor": `rgba(0, 0, 0, ${isSelected ? 0 : 1})` }]} nativeID={name + "TextHide"}>
                </View>
            </View>
        </TouchableOpacity >

    )
}

const NavBar = ({ componentId, selected }) => {
    const insets = useSafeAreaInsets()
    return (
        <Animated.View style={[styles.navbarContainer, { bottom: insets.bottom }]} nativeID={"navbarId"}>
            <RenderNavButtonLine selected={selected} />
            <RenderNavButton
                name="home"
                displayName="Home"
                selectedButton={selected}
                onPress={() => {
                    setTimeout(() => {
                        navigate(componentId, "Homepage")
                    }, 0)
                }}
            />
            <RenderNavButton
                name="profile"
                displayName="Profile"
                selectedButton={selected}
                onPress={() => {
                    setTimeout(() => {
                        navigate(componentId, "Profile")
                    }, 0)
                }}
            />
            <RenderNavButton
                name="scanQR"
                displayName="Scan QR"
                selectedButton={selected}
                onPress={() => {
                    setTimeout(() => {
                        navigate(componentId, "Scan QR")
                    }, 0)
                }}
            />
        </Animated.View>
    )
}

export default NavBar
