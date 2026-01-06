import { Component, React, useEffect, useState } from "react"

import { DefaultTheme, NavigationContainer } from "@react-navigation/native"
/*import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { createSharedElementStackNavigator } from "react-navigation-shared-element"
*/
import { Provider, useSelector, useDispatch } from "react-redux"
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"

import { ActivityIndicator, Linking, View } from "react-native"

import store from "./redux/store.js"
import { callApi, validateSession } from "./axiosAPI.js"

import { CACHE_SIZE, linking } from "./modules/constants.js"

import LoginPage from "./pages/login.jsx"
import Homepage from "./pages/homepage.jsx"
import FlightDisplay from "./pages/FlightDisplay.jsx"
import FlightDetails from "./pages/FlightDetails.jsx"
import CreateAccount from "./pages/CreateAccount.jsx"
import Profile from "./pages/Profile.jsx"
import ScanQR from "./pages/ScanQr.jsx"
import Verify from "./pages/verify.jsx"
import Welcome from "./pages/welcome.jsx"
import ChangePassword from "./pages/ChangePassword.jsx"
import ChooseAccount from "./pages/ChooseAccount.jsx"
import PaymentHistory from "./pages/PaymentHistory.jsx"

import { aircraftCache, setGlobalCache } from "./modules/cache.js"
import CustomFlight1 from "./pages/CustomFlight1.jsx"
import ResetPassword from "./pages/ResetPassword.jsx"
import CustomFlight2 from "./pages/CustomFlight2.jsx"

import { consoleLog } from "./modules/util.js"
import Leaderboard from "./pages/Leaderboard.jsx"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { navigate } from "./modules/navigate.js"
import { Navigation } from "react-native-navigation"

/*const Stack = createNativeStackNavigator()
const SharedElementStack = createSharedElementStackNavigator();*/
const userStorage = new MMKVLoader().withEncryption().initialize()

/* old AppWrapper
function AppWrapper() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <App />
      </SafeAreaProvider>
    </Provider>
  )
} */

function DeepLinking() {
  useEffect(() => {
    const subscription =Linking.addEventListener('url', (event) => {
      consoleLog("LINKING: ", event.url)
      const page = event.url.match(/(?<=greenskies:\/\/)\w+/)
      if(page == "ChangePassword") {
        const values = event.url.substring(event.url.indexOf("ChangePassword") + "ChangePassword".length + 1, event.url.indexOf("%20https")).split("/")
        const token = values[0]
        const username = values[1]
        consoleLog(token, username)
        Navigation.setRoot({
          root: {
            stack: {
              children: [
                {
                  component: {
                    name: "Change Password",
                    passProps: {
                      token, username
                    },
                  },
                  
                }
              ]
            }
          }
        });
      }
    })
    return () => subscription.remove()
  })
  return <View></View>
}

function AppWrapper(Page) {
  return (props) => {
    consoleLog("\n\n\nAPP WRAPPER PROPS: ", props)
    return (
      <Provider store={store}>
        <SafeAreaProvider>
          <DeepLinking />
          <Page {...props} />
        </SafeAreaProvider>
      </Provider>
    )
  }
}
export default AppWrapper;
