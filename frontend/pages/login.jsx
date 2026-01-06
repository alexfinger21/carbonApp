import React from "react"
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import {
  Image,
  Platform,
  StatusBar,
  Text,
  View,
} from "react-native"

import { callApi } from "../axiosAPI.js"
import { navigate } from "../modules/navigate.js"

import {
  Colors,
} from "react-native/Libraries/NewAppScreen"

import { Provider, useSelector, useDispatch } from "react-redux"
import { store } from "../redux/store.js"
import { setUsername, setPassword, setRememberMe, setFormError, setPasswordVisible } from "../redux/credentialsSlice.js"

import styles from "../styles/mainStyles.js"

import Section from "../components/Section.jsx"
import Checkbox from "../components/Checkbox.jsx"
import FormTextArea from "../components/FormTextArea.jsx"
import BigButton from "../components/BigButton.jsx"
import SmallButton from "../components/SmallButton.jsx"
import LineBreak from "../components/LineBreak.jsx"
import Header from "../components/Header.jsx"
import Divider from "../components/Divider.jsx"
import NavLink from "../components/NavLink.jsx"
import { COLORS, consoleLog, fasterSpringSettings } from "../modules/util.js"
import Animated, { useSharedValue, withSpring } from "react-native-reanimated"
import { springSettings } from "../modules/util.js"
import FormErrorText from "../components/FormErrorText.jsx"
import BackgroundImage from "../components/BackgroundImage.jsx"
import SafeArea from "../components/SafeArea.jsx"

const userStorage = new MMKVLoader().withEncryption().initialize()

const USER_REGEX = /[a-zA-Z0-9@._]+/
const PWD_REGEX = /[a-zA-Z0-9!@#$%]+/

async function requestLogin(username, password) {
  consoleLog("attempting login...")

  try {
    const response = await callApi({

      url: "/remote-login",
      method: "post",

      data: {
        username, password
      }
    })

    consoleLog("Login Response:")
    consoleLog(response.data)
    return {
      success: response.data.success,
      username: response.data.username,
      session: response.data.session,
      email: response.data.email,
      verify: response.data.verify,
      usernameError: response.data.usernameError || "",
      passwordError: response.data.passwordError || "",
    }
  }
  catch (e) {
    consoleLog(e)
    return { success: false, passwordError: "Problem Reaching the Server" }
  }
}

function LoginPage({ componentId }) {
  consoleLog("\n\nLOGIN COMPONENT ID: ", componentId)
  const userIcon = require("../assets/images/userIcon.png")
  const emailIcon = require("../assets/images/emailIcon.png")
  const lockIcon = require("../assets/images/lockIcon.png")
  const planeImg = require("../assets/images/plane.png")
  const seePassword = require("../assets/images/seePassword.png")
  const seePasswordCrossout = require("../assets/images/seePasswordCrossout.png")

  const dispatch = useDispatch()
  const { username, password, rememberMe, formErrorText, passwordVisible } = useSelector(state => state.credentials)

  const checked = useSharedValue(0)

  function setCheckboxOpacity() {
    checked.value = withSpring(checked.value == 0 ? 1 : 0, fasterSpringSettings)
  }

  return (
    <SafeArea style={styles.body}>
      <Header componentId={componentId} />
      <BackgroundImage/>
      <LineBreak height={Platform.isPad ? "20%" : "40%"} />
      <Section height={Platform.isPad ? "52%" : "42%"} componentId={componentId} showBackButton={false} title="Log In">
        <FormTextArea
          placeholder="Email or Username"
          type="email"
          icon={emailIcon}
          iconOpacity={username ? 0.8 : 0.4}
          autoComplete="username"
          importantForAutofill="yes"
          textContentType="username"
          onChangeText={(txt) => {
            const regexRes = USER_REGEX.exec(txt)
            str = regexRes ? regexRes[0] : null

            if (str != txt && txt.length > 0) {
              consoleLog(str, txt)
              dispatch(setFormError({ username: "Username is invalid" }))
            } else {
              dispatch(setFormError({ username: "" }))
            }

            dispatch(setUsername(txt))
          }}
        />

        <LineBreak height="5%" />

        <FormTextArea
          placeholder="Password"
          type="password"
          textContentType="password"
          autoComplete="password"
          importantForAutofill="yes"
          secureTextEntry={true}
          icon={lockIcon}
          iconOpacity={password ? 0.8 : 0.4}
          base={seePasswordCrossout}
          reveal={seePassword}
          isRevealed={passwordVisible}
          onChangeText={(txt) => {
            const regexRes = PWD_REGEX.exec(txt)
            str = regexRes ? regexRes[0] : null

            if (str != txt && txt.length > 0) {
              consoleLog(str, txt)
              dispatch(setFormError({ password: "Password is invalid" }))
            } else {
              dispatch(setFormError({ password: "" }))
            }

            dispatch(setPassword(txt))
          }}
          onReveal={() => {
            consoleLog(!passwordVisible)
            dispatch(setPasswordVisible(!passwordVisible))
          }}
        />

        <FormErrorText
          text= {formErrorText.password ? formErrorText.password : formErrorText.username}
        />

        <LineBreak height="4%" />

        <View style={styles.smallHorizontalContainer}>
          <Checkbox
            checked={checked}
            label="Remember Me"
            style={{ marginLeft: "1%", flex: 4 }}
            onPress={() => {
              consoleLog("pressed")
              userStorage.setBool("rememberMe", !rememberMe)
              setCheckboxOpacity()
              dispatch(setRememberMe())
            }}
          />
          <NavLink
            style={{ flex: 4, paddingTop: 2 }}
            text="Forgot Password"
            color={COLORS.VERY_DARK_GREY}
            underline={true}
            onPress={() => {
              navigate(componentId, "Reset Password")
            }}
          />
        </View>

        <BigButton
          title="GO"
          color={COLORS.GREEN_A}
          onPress={async () => {
            consoleLog(`${username} - USERNAME, ${password} - PASSWORD`)

            const savedUsername = username
            const savedPassword = password

            if (formErrorText.username == "" && formErrorText.password == "") {
              const response = await requestLogin(savedUsername, savedPassword)
              if (response.success) {
                dispatch(setFormError(""))
                userStorage.setBool("firstLoad", false)
                userStorage.setString("username", response.username)
                userStorage.setString("session", response.session)
                userStorage.setString("email", response.email)
                navigate(componentId, "Homepage", { username: response.username }, true)
              }
              else {
                consoleLog("verify: " + response.verify)
                if (response.verify == false || response.verify == "false") {
                  dispatch(setFormError(""))
                  dispatch(setUsername(""))
                  dispatch(setPassword(""))
                  consoleLog("g\n\n\n\nGO TO VERIFY MY o!!")
                  navigate(componentId, "Verify", { username: response.username, email: response.email }, true)
                }
                dispatch(setFormError({ username: response.usernameError, password: response.passwordError }))
              }
            }
          }}
        />

        <LineBreak height="2%" />

        <View style={[styles.navlinkRow, { paddingLeft: "0%" }]}>
          <NavLink
            text="Create Account"
            color={COLORS.VERY_DARK_GREY}
            underline={true}

            onPress={() => {
              navigate(componentId, "Create Account")
            }}
          />
          <View style={styles.navlinkDividerContainer}>
            <View style={styles.navlinkDivider}></View>
          </View>
          <NavLink
            text="Continue as Guest"
            color={COLORS.VERY_DARK_GREY}
            underline={true}
            onPress={() => {
              userStorage.setBool("firstLoad", false) //configure user as guest
              userStorage.setString("username", "Guest")
              userStorage.setString("session", "guest")
              userStorage.setString("email", "none")
              userStorage.setBool("rememberMe", false)

              navigate(componentId, "Homepage", { username: "Guest" })
            }}
          />
        </View>


      </Section>
    </SafeArea>
  )
}

export default LoginPage;
