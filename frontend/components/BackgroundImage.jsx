import styles from "../styles/mainStyles.js"
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
} from "react-native"

const BackgroundImage = () => {
  const bgImg = require("../assets/images/homeBackground.png")
  return (
    <Image style={styles.homeBackgroundImage} source={bgImg} />
  )
}

export default BackgroundImage
