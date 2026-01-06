import styles from "../styles/mainStyles.js"
import React from 'react'
import {
  View
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const SafeArea = ({style, children}) => {
  const insets = useSafeAreaInsets()
  
  return (
    <View
      style={[{
        flex: 1,
        // Paddings to handle safe area
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }, style]}
    >
      {children}
    </View>
  );
}

export default SafeArea
