import styles from "../styles/mainStyles.js"
import React from 'react';
import {
    Text,
    View,
} from 'react-native';

const RenderText = ({text}) => {
    if(text == null || text == "") {
        return
    }
    return (
        <Text style={styles.dividerText}>{text}</Text>
    )
}

const Divider = ({ text }) => {
    return (
        <View style={styles.dividerContainer}>
            <View style={styles.dividerRectangle}></View>
            <RenderText text={text} />
            <View style={styles.dividerRectangle}></View>
        </View>
    )
}

export default Divider