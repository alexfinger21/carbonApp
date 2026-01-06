import styles, { BorderRadius, Colors } from "../styles/mainStyles.js"
import React, { useEffect } from 'react'
import {
  StyleSheet,
  View,
  Image,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native'

import BigButton from "./BigButton.jsx"
import LineBreak from "./LineBreak.jsx"
import { consoleLog } from "../modules/util.js"
import DropShadow from "react-native-drop-shadow"

const RenderIcon = ({ source }) => {
  if (source != null) {
    return (
      <Image source={source} style={styles.sectionIcon} />
    )
  }
  return
}

function RenderBackButton({ navigation, isVisible }) {
  const backArrow = require("../assets/images/backArrow.png")
  if (isVisible && navigation) {
    return (
      <TouchableOpacity style={styles.backButtonContainer} onPress={() => {
        navigation.goBack()
      }}>
        <Image source={backArrow} style={styles.backButtonImage} />
      </TouchableOpacity>
    )
  }
}

function DisplayScroll({ canScroll, custom, scrollRef, children }) {
  if (canScroll) {
    return (
      <ScrollView style={[styles.sectionScroll, custom.margin]} ref={scrollRef} showsVerticalScrollIndicator={true} persistentScrollbar={true}>
        {children}
      </ScrollView>
    )
  }
  else {
    return (
      <View style={[styles.sectionScroll, custom.margin, custom.overflow]}>
        {children}
      </View>
    )
  }
}

function DisplaySectionHeader({navigation, title, iconSource, showBackButton}) {
  if(title != undefined && title != "") {
    return [
      <LineBreak height="5%" key={`${title}-first-spacing`}/>,
      <RenderIcon source={iconSource} key={`${title}-icon`} />,
      <RenderBackButton isVisible={showBackButton} navigation={navigation} key={`${title}-back-button`} />,
      <View style={styles.sectionTopContainer} key={`${title}-top`}>
        <Text style={styles.sectionTopText}>
          {title}
        </Text>
      </View>,
      <LineBreak height="10%" key={`${title}-last-spacing`}/>
    ]
  }
  return <></>
}

const Section = ({ height, width, title, iconSource, invisibleCorners, canScroll = true, backgroundColor, overflow, shadowOpacity, shadowRadius, showBackButton = true, style, navigation, children, showHeader = true }) => {
  const scrollRef = React.useRef();


  const custom = StyleSheet.create({
    height: {
      height: height ?? "85%"
    },
    margin: {
      marginTop: iconSource ? "10%" : 0
    },
    backgroundColor: {
      backgroundColor: backgroundColor ?? "#000",
      borderWidth: !backgroundColor ? 1 : 0,
      borderColor: Colors.GREEN
    },
    overflow: {
      overflow: overflow ?? "visible"
    },
    width: {
      width: width ?? "90%"
    },
    shadow: {
      shadowColor: '#171717',
      shadowOffset: { width: 0, height: 20 },
      shadowRadius: shadowRadius ?? 3,
      shadowOpacity: shadowOpacity ?? 0.2,
    },
    elevation: {
      elevation: invisibleCorners ? 0 : 3
    }

  })
  consoleLog(custom.shadow)
  useEffect(() => {
    setTimeout(function () {
      scrollRef.current?.flashScrollIndicators()
    }, 500)
  }, [])

  consoleLog("HEADER", showHeader, invisibleCorners)

  return (<DropShadow style={[ styles.sectionContainer, custom.overflow, invisibleCorners ? custom.shadow : Object.create(null), custom.width, custom.height ]}>
      <View style={[ style, custom.elevation, styles.sectionContainerInner, custom.backgroundColor, custom.overflow, invisibleCorners ? {borderRadius: 0} : null ]}>

    {showHeader === true &&
        <DisplaySectionHeader navigation={navigation} title={title} iconSource={iconSource} showBackButton={showBackButton}/>
    }

    <DisplayScroll canScroll={canScroll} custom={custom} children={children} scrollRef={scrollRef} />
  </View></DropShadow>)
}

export default Section
