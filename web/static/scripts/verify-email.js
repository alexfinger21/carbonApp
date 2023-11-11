const VERIFICATION_DIGITS = 6

window.addEventListener("load", () => {
    const digitsList = Array.from(document.getElementById("digits-list").children)

    console.log(digitsList)

    let i = 0;
    document.addEventListener("keyup", (event) => { //function because i need the this property 
        if (event.key != "Backspace" && event.key != "Delete") {
            const setter = !isNaN(event.key) ? event.key : -1
            digitsList[i].value = setter != -1 ? setter : null
            i = setter != -1 ? (i+1)%VERIFICATION_DIGITS : i
        } else {
            digitsList[i].value = ""
            i = i > 0 ? i-1 : VERIFICATION_DIGITS - 1
        }
    })
})