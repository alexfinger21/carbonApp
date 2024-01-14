import { elementIsVisibleInViewPort } from "./utils.js"

let bgY = 0
let debounce = true

window.addEventListener("load", (e) => {
    window.addEventListener("scroll", (we) => {
        if (elementIsVisibleInViewPort(splashHeaderContainer, true)) {
            splashHeaderContainer.style.setProperty("background-position-y", "calc(" + bgY + "   + " + window.scrollY / 2 + "px)")
        }
    })

    function onBgScroll(payload) {
        console.log(payload)
        if (!debounce) {
            splashHeader.classList.add('sticky')
            debounce = true
        } else {
            splashHeader.classList.add("hide");
            
            setTimeout(() => {
                splashHeader.classList.remove("hide");
                splashHeader.classList.remove('sticky')
                debounce = false
            }, 200)
        }
    }

    function onTextScroll(payload) {
        console.log("scrolling text sections")
        console.log(payload)
    }

    
    const splashHeader = document.getElementById("splash-header")
    const splashHeaderContainer = document.getElementById("splash-header-container")
    const textSections = document.getElementById("splash-split-container")
    //const coverImgSize = await getCoverImgSize(splashHeaderContainer)
    const intersectionOb = new IntersectionObserver(onBgScroll)
    const textSectionOb  = new IntersectionObserver(onTextScroll)
    intersectionOb.observe(splashHeaderContainer)
    textSectionOb.observe(textSections)
    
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
