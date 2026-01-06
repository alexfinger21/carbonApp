import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    verificationError: ""
}

const verificationSlice = createSlice({
    name: "permissions",
    initialState,
    reducers: {
        setVerificationError: (state, action) => {
            state.verificationError = action.payload
        }
    }
})

export const {setVerificationError} = verificationSlice.actions
export default verificationSlice.reducer