import {createSlice} from "@reduxjs/toolkit"
import { consoleLog } from "../modules/util"

const topbarStates = Object.freeze({
    closed: 0,
    open: 1,
    loading: 2,
    flightSelection: 3,
    detailedView: 4,
    timedFlight: 5,
    routedFlight: 6,
})


const initialState = {
    topbarState: topbarStates.closed,
    topbarValue: "",
    assistiveData: {},
    defaults: null,
}


const topbarSlice = createSlice({
    name: "topbar",
    initialState,
    reducers: {
        setTopbarState: (state, action) => {
            state.topbarState = action.payload
        },
        setTopbarValue: (state, action) => {
            state.topbarValue = action.payload
        },
        addAssistiveData: (state, action) => {
            const {tail, data} = action.payload
            //consoleLog("data added", tail, data)
            state.assistiveData[tail] = data
        },
        setDefaults: (state, action) => {
            state.defaults = action.payload
        }
    }
})

export const {setTopbarState, setTopbarValue, addAssistiveData, setDefaults} = topbarSlice.actions
export default topbarSlice.reducer
export {topbarStates}