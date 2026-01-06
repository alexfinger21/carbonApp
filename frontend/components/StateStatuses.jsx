import {
    View,
    Text,
} from "react-native"

import styles from "../styles/mainStyles"

function DisplayState({name, state}) {
    return <View style={[styles.stateDisplay, {backgroundColor: state === true ? "#4CBB17" : "#DC143C"}]}>
            <Text>{`${name}` + (typeof(state) != "boolean" ? `: ${state}` : "")}</Text>
        </View>
}

function DisplayStates({states, names}) {
    const States = states.map((state, i) => {
        return <DisplayState key={i} name={names[i]} state={state} />
    })

    return <View style={styles.stateContainer}>
            {States}
        </View>
}

export default DisplayStates
