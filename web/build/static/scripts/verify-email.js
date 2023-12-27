const VERIFICATION_DIGITS = 6
let sendingRequest = false

window.addEventListener("load", () => {
    const digitsList = Array.from(document.getElementById("digits-list").children)
    const timeoutElement = document.getElementById("timeout")
    const resendBtn = document.getElementById("resend")

    resendBtn.addEventListener("click", e => {
        window.location.reload()
    })

    let TO = Math.round(Number(timeoutElement.getAttribute("timeoutVal")))

    timeoutElement.innerText = `Code will expire in: ${TO}`
    digitsList[0].classList.add("selected-input")

    let i = 0;
    document.addEventListener("keyup", (event) => { //function because i need the this property 
        if (!sendingRequest) {
            if (event.key != "Backspace" && event.key != "Delete") {
                const setter = !isNaN(event.key) ? event.key : -1
                digitsList[i].value = setter != -1 ? setter : null
            
                if (setter != -1) {
                    digitsList[i].classList.remove("selected-input")
                } 

                if (i == 5) {
                    sendingRequest = true
                    data = {
                        digits: digitsList.map(e => e.value).join("")
                    }

                    console.log(data)

                    $.ajax({
                        type: "POST",
                        contentType: "application/json",   
                        url: "/verify-email",
                        data: JSON.stringify(data),
                        success: function(response) {
                            sendingRequest = false
                            digitsList.forEach(e => {
                                e.value = null
                            })

                            if (response.success == true) {
                                //redirect from the login to data collection if successful, otherwise refresh
                                console.log("success!")
                            } else {
                                console.log("failure..")
                            }
                        },

                        error: function(jqXHR, textStatus, errorThrown)
                        {
                            console.log("Error\n" + errorThrown, jqXHR)
                        },
                    })
                }

                i = setter != -1 ? (i+1)%VERIFICATION_DIGITS : i

                digitsList[i].classList.add("selected-input")
            } else {
                digitsList[i].value = ""
                digitsList[i].classList.remove("selected-input")
                i = i > 0 ? i-1 : VERIFICATION_DIGITS - 1
                digitsList[i].classList.add("selected-input")
            }
        }
    })

    emailIntervalID = setInterval(() => {
        --TO
        if (TO == 0) {
            clearInterval(emailIntervalID)
            timeoutElement.innerText = "Token timed out!"
            resendBtn.style.display = "block"
        } else {
            timeoutElement.innerText = `Code will expire in: ${TO}`
        }
    }, 1000)
})