import styles from "../styles/mainStyles.js"
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  Image
} from "react-native"
import { StackActions, CommonActions } from '@react-navigation/native'
import Section from "./Section.jsx"
import LineBreak from "./LineBreak.jsx"
import BigButton from "./BigButton.jsx"
import { isLoggedIn, consoleLog } from "../modules/util.js";
import { logOut } from "../modules/navigate.js";

const BadRequest = ({navigation}) => {
    const xCircle = require("../assets/images/xCircle.png")

    return (
        <Section height="70%" navigation={navigation}>
            <View style={styles.imageAndText}>
                <Image source={xCircle} style={styles.checkmarkCircle} />
                <Text style={[styles.successMessage]}>
                    Bad Request
                </Text>
            </View>
            <LineBreak height={"3%"}/>
        </Section>
    )
}

export default BadRequest