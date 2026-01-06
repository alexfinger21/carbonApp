import {createSlice} from "@reduxjs/toolkit"

const initialState = {
    cameraFlash: "auto",
    cameraText: "QR Code Not Found",
}
const cameraSlice = createSlice({
    name: "camera",
    initialState,
    reducers: {
        setCameraFlash: (state, action) => {
            state.cameraFlash = action.payload
        },
        setCameraText: (state, action) => {
            state.cameraText = action.payload
        },
    }
})

export const {setCameraFlash, setCameraText} = cameraSlice.actions
export default cameraSlice.reducer