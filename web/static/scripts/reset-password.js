window.addEventListener("load", () => {
    const url = document.getElementById("open-app-link")
    const txt = document.getElementById("no-redirect")

    url.style.display = "none"
    window.location.replace(url.getAttribute("href"))

    let i = 3

    txt.innerText = "If you aren't redirected to the app in " + i + (i == 1 ? " second" : " seconds") + ", a link will appear to take you to the app"

    intervalID = setInterval(() => {
        --i
        txt.innerText = "If you aren't redirected to the app in " + i + (i == 1 ? " second" : " seconds") + ", a link will appear to take you to the app"
        
        console.log(i)

        if (i == 0) {
            txt.style.display = "none"
            clearInterval(intervalID)
            url.style.display = "inline-block"
        }
    }, 1000)
})

console.log("got here")