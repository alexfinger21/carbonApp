import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  Text,
  View,
  Image,
  Pressable
} from 'react-native'
import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedStyle } from "react-native-reanimated"

const Checkbox = ({label, onPress, checked, style}) => {

    const checkboxOpacityStyle = useAnimatedStyle(() => {
        return {
            opacity: interpolate(
                checked.value,
                [0, 1],
                [0, 1],
                Extrapolation.IDENTITY
            )

        }
    })

    const boxStyle = useAnimatedStyle(() => {
        return {
            backgroundColor: interpolateColor(
                checked.value,
                [0, 1],
                ['rgba(0, 163, 64, 0)', 'rgba(0, 163, 64, 1)'],
              ),

        }
    })

    return (<View style={[styles.checkboxContainer, style]}>
            <Pressable onPress={onPress}>
                <Animated.View style={[styles.checkboxBox,boxStyle]}>
                    <Animated.View style={checkboxOpacityStyle}>
                      <Image source={require("../assets/images/checkmark.png")} style={styles.checkboxCheck} tintColor="#000" />
                    </Animated.View>
                </Animated.View>
            </Pressable>
        <Text style={styles.checkboxText}>{label}</Text>
    </View>)
}

export default Checkbox
