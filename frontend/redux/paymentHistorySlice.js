import {createSlice} from "@reduxjs/toolkit"

const initialState = {
    paymentHistory: new Array(),
    paymentHistoryFullDisplay: false
}

const PaymentHistorySlice = createSlice({
    name: "paymentHistory",
    initialState,
    reducers: {
        setPaymentHistory: (state, action) => {
            state.paymentHistory = action.payload
        },
        setPaymentHistoryFullDisplay: (state, action) => {
            state.paymentHistoryFullDisplay = action.payload
        },
    }
})

export const {setPaymentHistory, setPaymentHistoryFullDisplay} = PaymentHistorySlice.actions
export default PaymentHistorySlice.reducer
