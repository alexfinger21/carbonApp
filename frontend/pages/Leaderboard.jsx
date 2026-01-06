import {
    Image,
    View,
    TouchableOpacity,
    Text
} from "react-native"

import styles from "../styles/mainStyles"
import Header from "../components/Header.jsx"
import SmallButton from "../components/SmallButton.jsx"
import { navigate } from "../modules/navigate.js"
import LineBreak from "../components/LineBreak.jsx"
import Section from "../components/Section.jsx"
import { getRankings } from "../modules/fetchLeaderboard.js"
import { useEffect, useState } from "react"
import { consoleLog } from "../modules/util.js"
import SafeArea from "../components/SafeArea.jsx"


function DisplayProfileImage({username}) {
    return (
        <View style={styles.profileEmptyImage}>
                <Text style={styles.profileImageText}>{username.substring(0,1)}</Text>
        </View>
    )
}

function Profiles({ elems, navigation }) {
    const icon = require("../assets/images/tail.png")

    return elems.map(user => {
        consoleLog(`$${user.money_spent} - ${user.offset_percent}% - ${user.recs} RECs`)
        return (
            <TouchableOpacity key={user.u_name} style={[styles.flightContainer, {marginLeft: "7%"}]} onPress={() => {
                navigate(navigation, "Flight Details", { info: info })
            }}>
                <DisplayProfileImage username={user.u_name}/>
                <View style={styles.leaderboardNameContainer}>
                    <Text style={styles.leaderboardUsername}>{user.u_name == "!guest" ? "Guests" : user.u_name}</Text>
                    <Text numberOfLines={1} style={styles.leaderboardSubtext}>
                        {`$${user.money_spent} - ${user.offset_percent}% - ${user.carbon} pounds of CO2`}
                    </Text>
                </View>
            </TouchableOpacity>
        )
    })
}

function Leaderboard({ navigation, route }) {
    const background = require("../assets/images/plane-bg.png")
    const [selectedLeaderboard, setSelectedLeaderboard] = useState("Money")
    const [leaderboardData, setLeaderboardData] = useState(new Array())

    useEffect(() => {
        (async function fetchLeaderboard() {
            consoleLog("selected leader", selectedLeaderboard)
            const res = await getRankings(selectedLeaderboard, 0, 10)
            consoleLog("RES: ", res)
            setLeaderboardData(res)
        })()
    }, [selectedLeaderboard])

    return (
        <SafeArea style={styles.body}>
            <Image source={background} style={styles.welcomeBackground} />
            <Header navigation={navigation} />

            <View style={{width: "100%"}}>
                <SmallButton title={"Most Percent Offset"} onPress={() => {
                    setSelectedLeaderboard("Offset")
                }}/>
                <SmallButton title={"Most Money Spent"} onPress={() => {
                    setSelectedLeaderboard("Money")
                }}/>
                <SmallButton title={"Most Carbon Offset"} onPress={() => {
                    setSelectedLeaderboard("Carbon")
                }}/>
            </View>

            <LineBreak height={"15%"}/>

            <Section backgroundColor={"#171717"} height={"65%"} canScroll={true}>
                <Profiles elems={leaderboardData}/>
            </Section>
        </SafeArea>
    )
}

export default Leaderboard
