import React, { useState } from "react";
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import {
  Image,
  Platform,
  StatusBar,
  Text,
  View,
} from "react-native";

import { callApi } from "../axiosAPI.js"
import { navigate } from "../modules/navigate.js";

import { Provider, useSelector, useDispatch } from "react-redux";
import { store } from "../redux/store.js"
import { setUsername, setPassword, setEmail, setFormError, setPasswordVisible } from "../redux/newAccountSlice.js"

import styles from "../styles/mainStyles.js"

import Section from "../components/Section.jsx"
import Checkbox from "../components/Checkbox.jsx"
import FormTextArea from "../components/FormTextArea.jsx"
import BigButton from "../components/BigButton.jsx"
import LineBreak from "../components/LineBreak.jsx"
import Header from "../components/Header.jsx"
import Divider from "../components/Divider.jsx"
import SmallButton from "../components/SmallButton.jsx"
import NavLink from "../components/NavLink.jsx"
import { COLORS, checkPassword, consoleLog } from "../modules/util.js"
import FormErrorText from "../components/FormErrorText.jsx";
import BackgroundImage from "../components/BackgroundImage.jsx";
import SafeArea from "../components/SafeArea.jsx";

const userStorage = new MMKVLoader().withEncryption().initialize()

const EMAIL_REGEX = /[a-zA-Z0-9._]+[@]{1}[a-zA-Z0-9._]+/
const USERNAME_REGEX = /[a-zA-Z0-9_]+/
const PWD_REGEX = /[a-zA-Z0-9!@#$%]+/

async function requestAccount(username, email, password) {
  consoleLog("attempting login...")

  try {
    const response = await callApi({

      url: "/new-account",
      method: "post",

      data: {
        username, email, password
      }
    })

    consoleLog("Account Creation Response:")
    consoleLog(response.data)
    return {
      success: response.data.success,
      username: response.data.username,
      email: response.data.email,
      session: response.data.session,
      usernameError: response.data.usernameError || "",
      emailError: response.data.emailError || "",
      passwordError: response.data.passwordError || "",
    }
  }
  catch (e) {
    consoleLog(e)
    return { success: false, passwordError: "Problem Reaching the Server" }
  }
}

function CreateAccount({componentId, navigation }) {
  const userIcon = require("../assets/images/userIcon.png")
  const emailIcon = require("../assets/images/emailIcon.png")
  const usernameIcon = require("../assets/images/usernameIcon.png")
  const lockIcon = require("../assets/images/lockIcon.png")
  const seePassword = require("../assets/images/seePassword.png")
  const seePasswordCrossout = require("../assets/images/seePasswordCrossout.png")

  const dispatch = useDispatch()
  const { username, password, email, formErrorText, passwordVisible } = useSelector((state) => state.newAccount)
  const [confirmPassword, setConfirmPassword] = useState("")

  return (
    <SafeArea style={styles.body}>
      <Header navigation={navigation} />
      <BackgroundImage/>
      <View style={styles.content}>
        <View>
        <LineBreak height={Platform.isPad ? "5%" : "40%"} />
        <Section height={Platform.isPad ? "85%" : "65%"} navigation={navigation} showBackButton={false} title="Create Account">
            <FormTextArea
              placeholder="Username"
              type="text"
              icon={usernameIcon}
              iconOpacity={username ? 0.8 : 0.4}
              onChangeText={(txt) => {
                const regexRes = USERNAME_REGEX.exec(txt)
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
              placeholder="Email"
              type="email"
              icon={emailIcon}
              iconOpacity={email ? 0.8 : 0.4}
              onChangeText={(txt) => {
                const regexRes = EMAIL_REGEX.exec(txt)
                str = regexRes ? regexRes[0] : null

                if (str != txt && txt.length > 0) {
                  consoleLog(str, txt)
                  dispatch(setFormError({ email: "Email is invalid" }))
                } else {
                  dispatch(setFormError({ email: "" }))
                }

                dispatch(setEmail(txt))
              }}
            />

            <LineBreak height="5%" />


            <FormTextArea
              placeholder="Password"
              type="password"
              secureTextEntry={true}
              icon={lockIcon}
              iconOpacity={password ? 0.8 : 0.4}
              base={seePasswordCrossout}
              reveal={seePassword}
              isRevealed={passwordVisible}
              onChangeText={async (txt) => {
                const regexRes = PWD_REGEX.exec(txt)
                str = regexRes ? regexRes[0] : null

                if (str != txt && txt.length > 0) {
                  dispatch(setFormError({ password: "Password is invalid" }))
                } else {
                  pwdStrength = await checkPassword(str)
                  if (pwdStrength.success) {
                    dispatch(setFormError({ password: "" }))
                  }
                  else {
                    dispatch(setFormError({ password: pwdStrength.message }))
                  }
                }

                dispatch(setPassword(txt))
              }}
              onReveal={() => {
                consoleLog(!passwordVisible)
                dispatch(setPasswordVisible(!passwordVisible))
              }
            }
            />

            <LineBreak height="5%" />


            <FormTextArea
              placeholder="Confirm Password"
              type="password"
              secureTextEntry={true}
              icon={lockIcon}
              isRevealed={passwordVisible}
              iconOpacity={confirmPassword ? 0.8 : 0.4}
              onChangeText={async (txt) => {
                const regexRes = PWD_REGEX.exec(txt)
                str = regexRes ? regexRes[0] : null
                setConfirmPassword(str)

                if (str != txt && txt.length > 0) {
                  dispatch(setFormError({ password: "Password is invalid" }))
                } else if (str != password) {
                  dispatch(setFormError({ password: "Passwords don't match" }))
                } else {
                  pwdStrength = await checkPassword(str)
                  if (pwdStrength.success) {
                    dispatch(setFormError({ password: "" }))
                  }
                  else {
                    dispatch(setFormError({ password: pwdStrength.message }))
                  }
                }
              }}
            />

            <FormErrorText
              text={formErrorText.password ? formErrorText.password : (formErrorText.email ? formErrorText.email : formErrorText.username)}
            />

            <BigButton
              title="Register"
              color={COLORS.GREEN_A}
              onPress={async () => {
                consoleLog(`${username} - ${email}, - ${password}`)

                if (formErrorText.username == "" && formErrorText.email == "" && formErrorText.password == "") {
                  const response = await requestAccount(username, email, password)
                  if (response.success) {
                    dispatch(setFormError(""))
                    userStorage.setBool("firstLoad", false)
                    userStorage.setBool("needsVerification", true)
                    navigate(componentId, "Verify", { username: response.username, email: response.email })
                  }
                  else {
                    dispatch(setFormError({ username: response.usernameError, email: response.emailError, password: response.passwordError }))
                  }
                }
              }}
            />

            <LineBreak height="2%" />

            <View style={[styles.navlinkRow, { paddingLeft: "0%" }]}>
              <NavLink
                text="Log In"
                align="right"
                underline={true}
                onPress={() => {
                  navigate(componentId, "Login")
                }}
              />
              <View style={styles.navlinkDivider}></View>
              <NavLink
                text="Continue as Guest"
                align="left"
                underline={true}
                onPress={() => {
                  userStorage.setBool("firstLoad", false)
                  userStorage.setString("username", "Guest")
                  userStorage.setString("email", "none")
                  userStorage.setString("session", "guest")
                  userStorage.setBool("rememberMe", false)

                  navigate(componentId, "Homepage")
                }}
              />
            </View>
          </Section>
        </View>
      </View>
    </SafeArea>
  )
}

export default CreateAccount;
