import styles from "../styles/mainStyles.js"
import React from 'react'
import {
    StyleSheet,
    Pressable,
    Text,
} from "react-native"
import { COLORS } from "../modules/util.js"

const NavLink = (props) => {
    return (<Pressable style={styles.navlinkContainer} onPress={props.onPress}>
        <Text style={[styles.navlinkText, {...props.style, color: props.color ?? COLORS.DARK_GREY, textDecorationLine: props.underline == true ? "underline" : "none"}]}>
            {props.text}
        </Text>
    </Pressable>)
}

export default NavLink
