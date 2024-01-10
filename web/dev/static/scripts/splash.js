import { main } from "./utils.js";

window.addEventListener('scroll', (event) => {
    const splashHeader = document.getElementById("splash-header")
    const splashHeaderContainer = document.getElementById("splash-header-container")

    console.log(splashHeaderContainer.getBoundingClientRect().top)

    if (splashHeaderContainer.getBoundingClientRect().top <= -1 *splashHeaderContainer.clientHeight) {
        splashHeader.classList.add('sticky');
    } else {
        splashHeader.classList.remove('sticky');
    }
});



main(() => {

})