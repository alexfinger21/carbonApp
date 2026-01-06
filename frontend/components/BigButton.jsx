import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  StyleSheet,
  TouchableOpacity,
  Text,
} from "react-native"

const BigButton = (props) => {
  return (<TouchableOpacity style={[styles.button, StyleSheet.create({ backgroundColor: props.color }), props.style]} onPress={props.onPress}>
    <Text style={[styles.buttonText, {color: props.textcolor ? props.textcolor : "#000"}, props.textStyle]}>
      {props.title}
    </Text>
  </TouchableOpacity>)
}

export default BigButton
