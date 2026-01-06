import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    cameraPermission: 1, //0 - not allowed, 1 - ask, 2 - allowed
    cameraEnabled: false,
}

const permissionsSlice = createSlice({
    name: "permissions",
    initialState,
    reducers: {
        setCameraPermission: (state, action) => {
            state.cameraPermission = action.payload
        },
        setCameraEnabled: (state, action) => {
            state.cameraEnabled = action.payload
        }
    }
})

export const {setCameraPermission, setCameraEnabled} = permissionsSlice.actions
export default permissionsSlice.reducer