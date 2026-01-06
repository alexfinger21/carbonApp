import styles from "../styles/mainStyles.js"
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Text,
} from "react-native"

const HollowButton = ({title, full, onPress}) => {
  return (<TouchableOpacity style={full ? styles.hollowButtonFull : styles.hollowButtonEmpty} onPress={onPress}>
    <Text style={[full ? styles.hollowButtonFullText : styles.hollowButtonEmptyText]}>
      {title}
    </Text>
  </TouchableOpacity>)
}

export default HollowButton
