import React from 'react'
import { Dimensions, Platform, StatusBar, StyleSheet } from 'react-native'
import SafeArea from './SafeArea.jsx'
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { COLORS, consoleLog } from "../modules/util.js"
import DropShadow from 'react-native-drop-shadow'

function IncludeStatusBar({backgroundColor, props}) {
    if(Platform.OS == "android") {
        return (
            <StatusBar backgroundColor={backgroundColor} barStyle={props.barStyle ? props.barStyle : "dark-content"} />
        )
    }
    return
}

const CustomStatusBar = ({ backgroundColor, ...props }) => {
    const STATUSBAR_HEIGHT = StatusBar.currentHeight != null ? StatusBar.currentHeight : useSafeAreaInsets().top

    const styles = StyleSheet.create({
        statusBar: {
            position: "absolute",
            top: "-200%",
            width: "100%",
            height: STATUSBAR_HEIGHT,

        },
    })
    return (
        <SafeArea style={[styles.statusBar, { backgroundColor }]}>
            <IncludeStatusBar backgroundColor={backgroundColor} props={props}/>
        </SafeArea>
    )
}

export default CustomStatusBar