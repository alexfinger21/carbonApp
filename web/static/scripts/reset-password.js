window.addEventListener("load", () => {
    const url = document.getElementsByTagName("a")

    url.addEventListener("click", () => {
        console.log("clicked")
    })
})