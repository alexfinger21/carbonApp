import {createSlice} from "@reduxjs/toolkit"

const initialState = {
    percent: 100,
    customPayment: false,
}

const PaymentSlice = createSlice({
    name: "payment",
    initialState,
    reducers: {
        setPaymentPercent: (state, action) => {
            state.percent = action.payload
        },
        setCustomPayment: (state, action) => {
            state.customPayment = action.payload
        },
    }
})

export const {setCustomPayment, setPaymentPercent} = PaymentSlice.actions
export default PaymentSlice.reducer
