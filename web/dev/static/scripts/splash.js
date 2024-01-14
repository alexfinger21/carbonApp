import { main, getCoverImgSize } from "./utils.js";

main(() => {
    let debounce = false
    let oldScrollPos = 0
    let bgY = 0

    const splashHeader = document.getElementById("splash-header")
    const splashHeaderContainer = document.getElementById("splash-header-container")
    //get initial height
    bgY = getComputedStyle(splashHeaderContainer).backgroundPositionY
    if (typeof (bgY) == typeof ("") && bgY.indexOf("%") != -1) {
        bgY = bgY.substring(0, bgY.indexOf("%") + 1)
    }


    window.addEventListener('scroll', (event) => {
        if (oldScrollPos = window.scrollY) {
            return //not loaded yet or no change
        }

        oldScrollPos = window.scrollY

        requestAnimationFrame(() => {
            splashHeaderContainer.style.setProperty("background-position-y", "calc(" + bgY + "   + " + window.scrollY / 2 + "px)")
            if (!debounce && splashHeaderContainer.getBoundingClientRect().top <= -1 * splashHeaderContainer.clientHeight) {
                splashHeader.classList.add('sticky')
            } else if (!debounce) {
                debounce = true
                splashHeader.classList.add("hide");

                setTimeout(() => {
                    splashHeader.classList.remove("hide");
                    splashHeader.classList.remove('sticky')
                    debounce = false
                }, 200)
            }
        })
    });
})