import {createSlice} from "@reduxjs/toolkit"

const initialState = {
    username: "",
    email: "",
    password: "",
    formErrorText: {
        email: "",
        username: "",
        password: "",
    },
    passwordVisible: false,
}

const newAccountSlice = createSlice({
    name: "newAccount",
    initialState,
    reducers: {
        setUsername: (state, action) => {
            state.username = action.payload
        },
        setEmail: (state, action) => {
            state.email = action.payload
        },
        setPassword: (state, action) => {
            state.password = action.payload
        },
        setFormError: (state, action) => {
            state.formErrorText = {...state.formErrorText, ...action.payload}
        },
        setPasswordVisible: (state, action) => {
            state.passwordVisible = action.payload
        }
    }
})

export const {setUsername, setPassword, setEmail, setFormError, setPasswordVisible} = newAccountSlice.actions
export default newAccountSlice.reducer