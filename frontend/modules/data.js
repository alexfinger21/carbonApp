import { MMKVLoader, useMMKVStorage } from "react-native-mmkv-storage"
const userStorage = new MMKVLoader().withEncryption().initialize()

export const resetData = function() {
    userStorage.removeItem("username")
    userStorage.removeItem("password")
    userStorage.removeItem("session")
    userStorage.removeItem("rememberMe")
}