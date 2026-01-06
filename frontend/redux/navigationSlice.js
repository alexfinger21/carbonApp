import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    page: "home"
}

const navigationSlice = createSlice({
    name: "navigation",
    initialState,
    reducers: {
        setPage: (state, action) => {
            state.page = action.payload
        }
    }
})

export const {setPage} = navigationSlice.actions
export default navigationSlice