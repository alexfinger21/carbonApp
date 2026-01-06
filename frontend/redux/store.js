import {configureStore} from "@reduxjs/toolkit"
import credentialsSlice from "./credentialsSlice.js"
import navigationSlice from "./navigationSlice.js"
import identSlice from "./identSlice.js"
import newAccountSlice from "./newAccountSlice.js"
import cameraSlice from "./cameraSlice.js"
import permissionsSlice from "./permissionsSlice.js"
import paymentSlice from "./paymentSlice.js"
import verificationSlice from "./verificationSlice.js"
import topbarSlice from "./topbarSlice.js"
import paymentHistorySlice from "./paymentHistorySlice.js"

export default configureStore({
    reducer: {
        topbar: topbarSlice,
        credentials: credentialsSlice,
        navigation: navigationSlice,
        newAccount: newAccountSlice,
        ident: identSlice,
        camera: cameraSlice,
        permissions: permissionsSlice,
        payment: paymentSlice,
        verification: verificationSlice,
        paymentHistory: paymentHistorySlice,
    }
})
