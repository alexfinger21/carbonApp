import styles from "../styles/mainStyles.js"
import React from 'react';
import {
  Text,
  View,
} from 'react-native';

function DataRow({ field, value }) {
    if(value != "" && value != undefined) {
        return (
            <View style={styles.dataRow}>
                <Text style={styles.dataRowField}>
                    {field}
                </Text>
                <Text style={styles.dataRowValue}>
                    {value}
                </Text>
            </View>
        )
    }
    return
}

export default DataRow