import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  StyleSheet,
  View,
  Text
} from "react-native"

const LineBreak = ({height}) => {
  const custom = StyleSheet.create({
    main: {
      width: "100%",
      marginBottom: height
    }
  })
  return (
    <View style={custom.main} />
  )
}

export default LineBreak