import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  Text,
  View,
  Image,
  Pressable
} from 'react-native'
import Animated, { Extrapolation, interpolate, interpolateColor, useAnimatedStyle } from "react-native-reanimated"

const FormErrorText = ({text, style}) => {
    if(text && text != "") {
        return (
            <Text style={[styles.formErrorText, style]}>
              {text}
            </Text>
        )
    }
}

export default FormErrorText
