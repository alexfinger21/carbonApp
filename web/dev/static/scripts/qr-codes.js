window.addEventListener("load", () => {
    const codes = document.getElementsByClassName("qr-code")
    const qrPop = document.getElementById("qr-pop")
    const popImg = qrPop.getElementsByTagName("img")[0]
    const popTitle = qrPop.getElementsByTagName("p")[0]
    Array.from(codes).forEach(element => {
        element.addEventListener("click", (event) => {
            const img = element.getElementsByTagName("img")[0]
            event.preventDefault()
            popImg.src = img.src
            popTitle.innerHTML = element.getAttribute("title")
            qrPop.classList.add("visible")
        })
    })
    qrPop.addEventListener("click", (event) => {
        if(!document.querySelector("#qr-pop img:hover")) { //clicked out of image
            qrPop.classList.remove("visible")
        }
    })
})