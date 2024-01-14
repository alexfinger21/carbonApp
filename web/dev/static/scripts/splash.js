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

        requestAnimationFrame(() => {
            splashHeaderContainer.style.setProperty("background-position-y", "calc(" + bgY + "   + " + window.scrollY / 2 + "px)")
            if (!debounce && splashHeaderContainer.getBoundingClientRect().top <= -1 * splashHeaderContainer.clientHeight) {
                splashHeader.classList.add('sticky')
            } else if (!debounce) {
                debounce = true
                splashHeader.classList.add("hide");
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

    let getAppButton = document.getElementById("get-app-button")
    getAppButton.addEventListener("click", () => {
        if (navigator.userAgent.toLowerCase().indexOf("iphone") > -1) {
            window.location.href = 'https://apps.apple.com/us/app/green-skies/id6473331817?platform=iphone'
        }
        else if (navigator.userAgent.toLowerCase().indexOf("android") > -1) {
            alert("You need an iphone to use Green Skies!")
        }
        else if (!navigator.userAgent.match(/(iPhone|iPod|iPad|Android|BlackBerry|IEMobile)/)) { //on pc
            window.location.href = 'https://apps.apple.com/us/app/green-skies/id6473331817?platform=iphone'
        }
    })
})