/**
 * @format
 */

import { Navigation } from "react-native-navigation"
import { AppRegistry, Text, TextInput } from "react-native"
import { isLoggedIn } from "./modules/util"
import LoginPage from "./pages/login"
import CreateAccount from "./pages/CreateAccount"
import AppWrapper from "./App"
import Homepage from "./pages/homepage"
import { aircraftCache, setGlobalCache } from "./modules/cache.js"
import { CACHE_SIZE, linking } from "./modules/constants.js"
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import ProfilePage from "./pages/Profile.jsx"
import ScanQR from "./pages/ScanQr.jsx"
import FlightDetails from "./pages/FlightDetails.jsx"
import ResetPassword from "./pages/ResetPassword.jsx"
import Verify from "./pages/verify.jsx"
import Welcome from "./pages/welcome.jsx"
import ChooseAccount from "./pages/ChooseAccount.jsx"
import ChangePassword from "./pages/ChangePassword.jsx"
import Header from "./components/Header.jsx"

const userStorage = new MMKVLoader().withEncryption().initialize()

const loginRoot = {
    root: {
        stack: {
            children: [
                {
                    component: {
                        name: "Welcome",
                        options: {
                            topBar: {
                                visible: false,
                            },
                        },
                    }

                }
            ]
        }
    }
}

const homepageRoot = {
    
    root: {
        stack: {
            children: [
                {
                    component: {
                        name: "Homepage",
                        options: {
                            topBar: {
                                visible: false,
                            },
                        },
                    }
                }
            ]
        }
    }
}

Navigation.registerComponent("Welcome", () => AppWrapper(Welcome));
Navigation.registerComponent("Homepage", () => AppWrapper(Homepage));
Navigation.registerComponent("Choose Account", () => AppWrapper(ChooseAccount));
Navigation.registerComponent("Login", () => AppWrapper(LoginPage))
Navigation.registerComponent("Reset Password", () => AppWrapper(ResetPassword))
Navigation.registerComponent("Create Account", () => AppWrapper(CreateAccount))
Navigation.registerComponent("Profile", () => AppWrapper(ProfilePage));
Navigation.registerComponent("Scan QR", () => AppWrapper(ScanQR));
Navigation.registerComponent("Flight Details", () => AppWrapper(FlightDetails));
Navigation.registerComponent("Reset Password", () => AppWrapper(ResetPassword));
Navigation.registerComponent("Change Password", () => AppWrapper(ChangePassword));


Navigation.registerComponent("Verify", () => AppWrapper(Verify));




Navigation.registerComponent("com.reactNativeCarbon.WelcomeScreen", () => AppWrapper(LoginPage))

Navigation.events().registerAppLaunchedListener(() => {
    Navigation.setDefaultOptions({
        animations: {
            push: {
                waitForRender: true,
            },
            pop: {
                waitForRender: true,
            },
            setStackRoot: {
                waitForRender: true,
            },
            showModal: {
                waitForRender: true,
            },
            dismissModal: {
                waitForRender: true,
            },
        },
        topBar: {
            visible: false,
            drawBehind: true,
            animate: false,
        },
    })
    Navigation.setRoot(isLoggedIn() ? homepageRoot : loginRoot),
        setGlobalCache({ aircraft: new aircraftCache(CACHE_SIZE, JSON.parse(userStorage.getString("aircraftCacheData")?.length ? userStorage.getString("aircraftCacheData") : "{}")) })
})


if (Text.defaultProps == null) {
    Text.defaultProps = {}
}
Text.defaultProps = {
    ...Text.defaultProps,
    maxFontSizeMultiplier: 1,
}
