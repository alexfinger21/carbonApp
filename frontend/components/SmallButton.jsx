import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  Image
} from "react-native"

import DropShadow from "react-native-drop-shadow"

const SmallButton = (props) => {
  return (
  <DropShadow style={styles.smallButtonShadow}>
    <TouchableOpacity style={[styles.smallButton, StyleSheet.create({ borderColor: props.color })]} onPress={props.onPress}>
        {props.rightImage && 
            <Image source={props.rightImage} style={styles.smallButtonRightImage} tintColor={"#000"} />
        }
      <Text style={styles.smallButtonText}>
          {props.title}
      </Text>
    </TouchableOpacity>
  </DropShadow>)
}

export default SmallButton
