import { Dimensions } from "react-native"
import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
import { callApi, validateSession } from "../axiosAPI.js"
import { Navigation } from "react-native-navigation"
import { resetData } from "./data.js"
import { COLORS, consoleLog } from "./util.js"

const userStorage = new MMKVLoader().withEncryption().initialize()

const navbarItems = [
    "Highlight",
    "HighlightHide",
    "Image",
    "Icon",
    "TextWrapper",
    "TextHide"
]

const navTextItems = []

let navbarSharedElements = []

for(page of ["home", "scanQR", "profile"]) {
    navTextItems.push({
        id: page+"TextIn",
        alpha: {
            from: 1, // We don't declare 'to' value as that is the element's current alpha value, here we're essentially animating from 0 to 1
            to: 0,
            duration: 300,
        },
    })
    navTextItems.push({
        id: page+"TextOut",
        alpha: {
            from: 0, // We don't declare 'to' value as that is the element's current alpha value, here we're essentially animating from 0 to 1
            to: 1,
            duration: 300,
        },
    })
    for(item of navbarItems) {
        navbarSharedElements.push({
            fromId: page + item,
            toId: page + item,
            duration: 300,
            interpolation: { type: 'linear' }
        })   
    }
}

consoleLog(navTextItems)

async function logOutUser(username, session) {
    try {
        const response = await callApi({
            url: "/logout",
            method: "post",

            data: {
                username: username,
                session: session
            }
        })


        consoleLog(response.data)

        if (response.data.success) {
            return true
        } else {
            return false
        }
    }
    catch (e) {
        consoleLog(e)
        return { success: false, message: "Problem Reaching the Server" }
    }
}

export async function logOut(componentId) {
    if (userStorage.getString("session") == "guest") {
        resetData()
        navigate(componentId, "Login", {}, true)
        return
    }

    const result = await logOutUser(userStorage.getString("username"), userStorage.getString("session"))

    resetData()

    navigate(componentId, "Login", {}, true)

}

export async function navigate(componentId, page, props, replace = false) {

    consoleLog("\n\n\n\nPROPS: ", props)
    const storedUsername = userStorage.getString("username")
    const storedSession = userStorage.getString("session")
    consoleLog("Stored Username: ", storedUsername)
    consoleLog("Stored Session: ", storedSession)

    if (replace == true) {
        consoleLog("GOGOGOO!")
        Navigation.setStackRoot(componentId, {
            component: {
                name: page,
                passProps: {
                    props
                },
                options: {
                    animations: {
                      push: {
                        waitForRender: true,
                      },
                    },
                  },
            }
        })
        /*navigation.dispatch(
            StackActions.replace(page, route)
        )*/
    }
    else {
        //navigation.navigate(page, route)
        consoleLog(componentId, page, props)

        Navigation.push(componentId, {
            component: {
                name: page,
                passProps: {
                    props
                },
                options: {
                    layout: {
                        componentBackgroundColor: "#000000",
                    },
                    animations: {
                        push: {
                            waitForRender: false,
                            sharedElementTransitions: [
                                {
                                    fromId: `image`,
                                    toId: `imageDest`,
                                    interpolation: { type: 'linear' }
                                  },
                              ],
                            content: {
                                translationX: {
                                  from: Dimensions.get('window').width,
                                  to: 0,
                                  duration: 300,
                                  interpolation: {type: "spring", damping: 50}
                                }
                            },
                            
                            
                              //elementTransitions: navTextItems
                        }
                    }
                }
            }
        })
    }

    /* if (storedUsername && (storedSession || storedSession == "guest")
        && await validateSession(storedUsername, storedSession)) {
            if (replace == true) {
                navigation.dispatch(
                    StackActions.replace(page, route)
                )
            }
            else {
                navigation.navigate(page, route)
            }
    }
    else {
        navigation.dispatch(
            StackActions.replace("Login")
        )
    } */

}

export function getPreviousPage(navigation) {
    const routes = navigation.getState()?.routes;
    if (routes) {
        return routes[routes.length - 2]; // -2 because -1 is the current route
    }
    return false
}
