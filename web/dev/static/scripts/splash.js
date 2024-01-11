import { main, getCoverImgSize } from "./utils.js";

let bgY = 0
let splashHeader = null
let splashHeaderContainer = null

let debounce = false

window.addEventListener('scroll', async (event) => {
    if (splashHeaderContainer == null) {
        return //not loaded yet
    }

    splashHeaderContainer.style.setProperty("background-position-y", "calc(" + bgY + "   + " + window.scrollY / 2 + "px)")
    if (!debounce && splashHeaderContainer.getBoundingClientRect().top <= -1 * splashHeaderContainer.clientHeight) {
        splashHeader.classList.add('sticky')
    } else if(!debounce) {
        debounce = true
        splashHeader.classList.add("hide");

        setTimeout(() => {
            splashHeader.classList.remove("hide");
            splashHeader.classList.remove('sticky')
            debounce = false
        }, 200)

    }
});



window.addEventListener("load", async () => {

    splashHeader = document.getElementById("splash-header")
    splashHeaderContainer = document.getElementById("splash-header-container")
    //const coverImgSize = await getCoverImgSize(splashHeaderContainer)
    //get initial height
    bgY = getComputedStyle(splashHeaderContainer).backgroundPositionY
    if (typeof (bgY) == typeof ("") && bgY.indexOf("%") != -1) {
        bgY = bgY.substring(0, bgY.indexOf("%") + 1)
    }
})