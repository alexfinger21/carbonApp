import styles from "../styles/mainStyles.js"
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
} from "react-native"

const ImageButton = (props) => {
  return (<TouchableOpacity style={[styles.button, StyleSheet.create({ backgroundColor: props.color }), props.style]} onPress={props.onPress}>
      <Image source={props.image} style={props.imageStyle}/> 
  </TouchableOpacity>)
}

export default ImageButton
