import {createSlice} from "@reduxjs/toolkit"

const initialState = {
    formErrorText: "",
    flightNumber: "",
    flightType: "Private"
}

const identSlice = createSlice({
    name: "ident",
    initialState,
    reducers: {
        setFormError: (state, action) => {
            state.formErrorText = action.payload
        },
        setFlightNumber: (state, action) => {
            state.flightNumber = action.payload
        },
        setFlightType: (state, action) => {
            state.flightType = action.payload
        },
    }
})

export const {setFormError, setFlightNumber, setFlightType} = identSlice.actions
export default identSlice.reducer