import { main, elementIsVisibleInViewPort } from "./utils.js"

const headerShowThreshold = window.innerHeight * 0.5 //pixels from top

/*
gets the background-position-y property in percentage format
*/
function getBackgroundPositionY(element) { 
    let bgY = getComputedStyle(element).backgroundPositionY
    if (typeof (bgY) == typeof ("") && bgY.indexOf("%") != -1) {
        bgY = bgY.substring(0, bgY.indexOf("%") + 1)
    }
    return bgY
}

/*
Offsets the background-position-y property of element (initialValue) by scrollY
*/
function setBgPosition(element, initialValue) {
    //common issue: calc() must have exactly one space between operators within the parenthesis
    element.style.setProperty("background-position-y", "calc(" + initialValue + " + " + window.scrollY / 2 + "px)")
}

function onScroll(headerContainer, header, initialHeight) {
    if (elementIsVisibleInViewPort(headerContainer, true)) {
        setBgPosition(headerContainer)
    }
    setBgPosition(headerContainer, initialHeight)
    const isActive = header.getAttribute("animationActive") //debounce for topbar hide animation
    if (isActive != "true") {
        if (window.scrollY  > headerShowThreshold) { //show sticky topbar
            header.classList.add('sticky')
        }
        else {//hide sticky topbar
            header.setAttribute("animationActive", true)
            header.classList.add("hide");

            setTimeout(() => {
                header.classList.remove("hide");
                header.classList.remove('sticky')
                header.setAttribute("animationActive", false)
            }, 200)
        }
    }
}

function onSectionShown(payload) {
    console.log("scrolling text sections")
    console.log(payload)
}

main(() => {
    console.log("HII")
    const splashHeader = document.getElementById("splash-header")
    const splashHeaderContainer = document.getElementById("splash-header-container")
    const textSections = document.getElementById("splash-split-container")
    const textSectionOb = new IntersectionObserver(onSectionShown)
    const goBackButton = document.getElementById("go-back-button") 
    const getAppButton = document.getElementById("get-app-button")

    console.log("loaded")

    if(goBackButton) {
        goBackButton.addEventListener("click", () => {
            window.location.href = "https://skies.green"
        })
    }

    if (textSections) {
        textSectionOb.observe(textSections)
    }

    let initialHeight = getBackgroundPositionY(splashHeaderContainer)

    window.addEventListener('scroll', (event) => {
        requestAnimationFrame(() => {
            onScroll(splashHeaderContainer, splashHeader, initialHeight)
        })
    })


    if (getAppButton) {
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
    }

})
