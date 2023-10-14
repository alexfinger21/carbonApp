window.addEventListener("load", () => {
    const url = document.getElementsByTagName("a")[0]
    console.log(url)
    setTimeout(() => {
        window.location.replace(url.getAttribute("href"))
    }, 1000)

    /*
    url.addEventListener("click", () => {
        console.log("clicked")
    })
    */
})

console.log("got here")