import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  Image
} from "react-native"
import BigButton from "./BigButton.jsx"
import { consoleLog } from "../modules/util.js"

const MediumButton = (props) => {
  return (<TouchableOpacity style={[styles.mediumButton, StyleSheet.create({ backgroundColor: props.color }), props.style]} onPress={props.onPress}>
    <Image source={props.icon} style={styles.mediumButtonIcon}/>
    <View style={styles.mediumButtonTextContainer}>
      <Text style={[styles.mediumButtonText, { color: props.textColor ? props.textColor : "#000" }, props.textStyle]}>
        {props.title}
      </Text>
      <Text style={[styles.mediumButtonText, { color: props.subtitleColor ? props.subtitleColor : "#000" }, props.textStyle]}>
        {props.subtitle}
      </Text>
    </View>

  </TouchableOpacity>)
}

export default MediumButton
