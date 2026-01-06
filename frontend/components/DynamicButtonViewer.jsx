import Animated, { Extrapolation, cancelAnimation, interpolate, runOnJS, scrollTo, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated"
import styles from "../styles/mainStyles"
import { useEffect, useState, useRef } from "react"
import {
    View,
    TouchableOpacity,
    Image,
    Text,
    ActivityIndicator,
} from "react-native"

import { COLORS, consoleLog, displayDestination, displayTime, springSettings } from "../modules/util"
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler"
import DisplayStates from "./StateStatuses"
import { navigate } from "../modules/navigate"

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity)
const scrollUpdateDelay = 400 //ms

function DynamicButton({id, data, componentId, center, height, scrollTop}) {
    const selectIcon = require("../assets/images/selectIcon.png")
    const icon = require("../assets/images/flightIcon.png")
    const departure = new Date(data.departure)
    const centerV = useSharedValue(center)
    const heightV = useSharedValue(height)

    useEffect(() => {
        centerV.value = center
        heightV.value = height
    }, [height, center]) //shared value inside of component to get most up-to-date height (used when adding new items using lazy-loading)
        
    //consoleLog(id, heightV.value, center, height)
    const animatedWidth = useAnimatedStyle(() => {
        const height = heightV.value
        const center = centerV.value
        const pos = id*height+height/2
        const dist = Math.abs(scrollTop.value+center-pos)/height

        return {
            width: `${interpolate(dist, [0, 5], [100, 65], Extrapolation.CLAMP)}%`
        }
    })

    return data != -1 ? (
        <Animated.View style={[styles.dynamicButtonOuter, {height: height}]}>
            <AnimatedTouchableOpacity style={[styles.dynamicButton, animatedWidth]} onPress={() => {
                navigate(componentId, "PaymentHistory", { info: data})
            }}>
            <Image source={icon} style={styles.flightIcon} />
                <View style={styles.flightTextContainer}>
                    <Text style={[styles.normalText, styles.bold]}>
                        {displayTime(departure)}
                    </Text>
                    <Text style={styles.normalText} numberOfLines={1}>
                        {displayDestination(data.destination)}
                    </Text>
                </View>
                <Image source={selectIcon} style={styles.flightArrow} />
            </AnimatedTouchableOpacity>
        </Animated.View>
    ) : (
        <View style={[styles.dynamicButtonOuter, {height: height}]}></View>
    )
}

function DynamicButtons({data, componentId, scrollRef, maxInView, scrollTop, scrollOuterHeight, setScrollOuterHeight}) {

    useEffect(() => {
        const measureHeight = () => {
            if (scrollRef.current) {
                scrollRef.current.measure((x, y, w, h) => {
                    setScrollOuterHeight(h ?? 50)
                })
            } 
        }
        
        const timer = setTimeout(measureHeight, 0)
        return () => clearTimeout(timer)

    }, [scrollRef])

    /*
    useEffect(() => {
        if (!isScrolling && !isTouching && !autoScroll) {
            const height = scrollOuterHeight/maxInView

            function findClosest() {
                let ind = 0;
                let closest = Math.abs(scrollTop.value + scrollOuterHeight/2 - ind*height-height/2)

                for (let i = 1; i<data.length; ++i) {
                    const dist = Math.abs(scrollTop.value + scrollOuterHeight/2 - i*height - height/2)

                    if (dist < closest) {
                        closest = dist
                        ind = i
                    }
                }

                return ind
            }

            // the function scrollTo does not work for some reason, have to call the method
            // threshhold fixes the goofy stacking scrollTo bug (it used to override user scroll

            if (Math.abs(scrollTop.value - (findClosest()-2)*height) > 5) {
                scrollRef.current.scrollTo({x: 0, y: (findClosest()-2)*height})
            }

            setAutoScroll(true)
            //scrollTo(scrollRef, 0, findClosest()*height, true)
        }
    }, [isScrolling, isTouching])
    */
    
    return data.map((historyEntry, i) => {
        //consoleLog(i, scrollOuterHeight, maxInView)
        return <DynamicButton key={i} id={i} componentId={componentId} data={historyEntry} scrollTop={scrollTop} center={scrollOuterHeight/2} height={scrollOuterHeight/maxInView}/>
    })
}

function DynamicButtonViewer({showLoading, open, componentId, data, maxInView = 5, setAtBottom}) {
    const scrollerOpacity = useSharedValue(0)
    const scrollViewRef = useAnimatedRef()
    const scrollTop = useSharedValue(0)
    /*
    const scrollTimeout = useSharedValue(null)
    const [isScrolling, setIsScrolling] = useState(false)
    const [isTouching, setIsTouching] = useState(false)
    const [isAutoSrolling, setIsAutoScrolling] = useState(false)
    */
    const [scrollOuterHeight, setScrollOuterHeight] = useState(0)

    const scrollerStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            scrollerOpacity.value,
            [0, 1],
            [0, 1],
            Extrapolation.EXTEND
        )
    }))

    const handleScrollState = (status) => {
        setIsScrolling(status)
    }

    const handleScroll = useAnimatedScrollHandler({
        onScroll: (event) => {
            scrollTop.value = event.contentOffset.y
            const innerHeight = data.length*(scrollOuterHeight/maxInView)
            if (event.contentOffset.y >= innerHeight - scrollOuterHeight/maxInView*(maxInView+1)) {
                runOnJS(setAtBottom)(true)
            }

            /*
            runOnJS(handleScrollState)(true)
            
            cancelAnimation(scrollTimeout)
            scrollTimeout.value = null

            scrollTimeout.value = withTiming(
                false,
                {duration: scrollUpdateDelay},
                (finished) => {
                    if (finished) {
                        runOnJS(handleScrollState)(false)
                        cancelAnimation(scrollTimeout)
                    }
                }
            )
            */
        },
    })

    /*

    const onGestureEvent = Gesture.Pan()
        .onStart((event) => {
            // Initialize context or state if needed
        })
        .onUpdate((event) => {
            runOnJS(setIsTouching)(true)
            runOnJS(setIsAutoScrolling)(false)
            cancelAnimation(scrollTimeout)
            scrollTimeout.value = null
        })
        .onEnd((event) => {

            runOnJS(setIsTouching)(false)
        })


    const composedGestures = Gesture.Simultaneous(
        onGestureEvent,
        Gesture.Native()
    )
    */

    useEffect(() => {
        scrollerOpacity.value = withSpring(open ? 1 : 0, springSettings)
    }, [open])

    return <View style={{height: "60%"}}>
        <Animated.ScrollView 
                    snapToInterval={scrollOuterHeight/maxInView} 
                    onScroll={handleScroll} 
                    ref={scrollViewRef} 
                    pointerEvents={open ? "auto" : "none"} 
                    style={[styles.dynamicButtonContainer, scrollerStyle]}
                >
                    <DynamicButtons 
                        data={data} 
                        componentId={componentId}
                        scrollRef={scrollViewRef} 
                        maxInView={maxInView} 
                        scrollTop={scrollTop} 
                        scrollOuterHeight={scrollOuterHeight}
                        setScrollOuterHeight={setScrollOuterHeight}
                    />
                    {showLoading ? 
                        <ActivityIndicator size="large" color={COLORS.GREEN_A} style={styles.lazyloadActivityIndicator} />
                        : <></>
                    }
            </Animated.ScrollView>
            </View>
}

/* OLD CODE NO LONGER NECESSARY B/C scrollTo has some issues with overriding user input 
    return <GestureHandlerRootView style={{flex: 1}}>
            <DisplayStates states={[isTouching, isScrolling, isAutoSrolling]} names={["isTouching", "isScrolling", "isAutoSrolling"]}/>
                <GestureDetector gesture={composedGestures}>
                <Animated.ScrollView 
                    decelerationRate={0.96} 
                    snapToInterval={scrollOuterHeight/maxInView} 
                    onScroll={handleScroll} 
                    ref={scrollViewRef} 
                    pointerEvents={open ? "auto" : "none"} 
                    style={[styles.dynamicButtonContainer, scrollerStyle]}
                >
                    <DynamicButtons 
                        data={data} 
                        scrollRef={scrollViewRef} 
                        maxInView={maxInView} 
                        scrollTop={scrollTop} 
                        isScrolling={isScrolling}
                        isTouching={isTouching}
                        autoScroll={isAutoSrolling}
                        setAutoScroll={setIsAutoScrolling}
                        scrollOuterHeight={scrollOuterHeight}
                        setScrollOuterHeight={setScrollOuterHeight}
                    />
            </Animated.ScrollView>
        </GestureDetector>
    </GestureHandlerRootView>
*/

export default DynamicButtonViewer
