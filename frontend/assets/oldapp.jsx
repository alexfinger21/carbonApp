/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import {
  ImageBackground,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  useColorScheme,
  View,
  Button,
  TextInput,
} from 'react-native';

import {
  Colors,
  DebugInstructions,
  Header,
  LearnMoreLinks,
  ReloadInstructions,
} from 'react-native/Libraries/NewAppScreen';

import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from "./redux/store.js"
import { setMode } from './redux/modeSlice.js';
import { consoleLog } from '../modules/util.js';

import styles from "./styles/mainStyles.js"

import FormTxtArea from "./components/formTextArea.js"

function Section({ children, title }) {

  const { modeProp } = useSelector((state) => state.mode)

  consoleLog("MODE: ")
  consoleLog(modeProp)

  const isDarkMode = modeProp;
  return (
    <View style={styles.sectionContainer}>
      <Text
        style={[
          styles.sectionTitle,
          {
            color: isDarkMode ? Colors.white : Colors.black,
          },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          styles.sectionDescription,
          {
            color: isDarkMode ? Colors.light : Colors.dark,
          },
        ]}>
        {children}
      </Text>
    </View>
  );
}

function DarkModeBtn() {
  const dispatch = useDispatch();
  const { modeProp } = useSelector((state) => state.mode)

  consoleLog(modeProp)

  const btnOnPress = () => {
    dispatch(setMode())
  }

  return (
    <Button title="Change Theme" style={styles.button}
      onPress={btnOnPress}
    />
  )
}


function AppWrapper() {
  return (
    <Provider store={store}>
      <App />
    </Provider>
  )
}

function App() {

  const { modeProp } = useSelector((state) => state.mode)

  const backgroundStyle = {
    backgroundColor: modeProp ? Colors.black : Colors.white,
  }

  const isDarkMode = modeProp

  const [tailNumber, changeTailNumber] = React.useState("")

  const logo = require("./assets/images/logo.png")

  return (
    <SafeAreaView style={[backgroundStyle, styles.container]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />
      <View style={styles.header}>
        <Image style={styles.logo} source={logo} />
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>
            Green Skies
          </Text>
          <Text style={styles.headerSubtitle}>
            Carbon Offsetting for Planes
          </Text>
        </View>
      </View>
      <View
        style={{
          backgroundColor: isDarkMode ? Colors.black : Colors.white,
        }}>
        <Section title="Get Started">
          Enter your tail number below
        </Section>
        <TextInput
          style={[styles.input, { color: isDarkMode ? Colors.white : Colors.black, borderColor: isDarkMode ? Colors.white : Colors.black }]}
          onChangeText={changeTailNumber}
          value={tailNumber}
        />
        <DarkModeBtn />

        <FormTxtArea
          placeholder="Email"
          type="email"
        />

        <FormTxtArea
          placeholder="Password"
          type="password"
          secureTextEntry={true}
        />

      </View>
    </SafeAreaView>
  )
}

export default AppWrapper;
