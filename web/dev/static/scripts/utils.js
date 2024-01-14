export function main(fn) {
  window.addEventListener("load", fn)
}

export function elementIsVisibleInViewPort(el, partial = false) {
  const {top, left, right, bottom} = el.getBoundingClientRect()

  return partial ? ((top > 0 && top < window.innerHeight) || (bottom > 0 && bottom < window.innerHeight) || (top >= 0 && top < window.innerHeight && bottom >= window.innerHeight)) : (top >= 0 && top < window.innerHeight && bottom < window.innerHeight)
}

export async function getCoverImgSize(element) {
  return new Promise((resolve, reject) => {
    let imageSrc =
        getComputedStyle(element).backgroundImage.replace(/url\((['"])?(.*?)\1\)/gi, '$2')
        .split(',')[0];

    let image = new Image();

    console.log(imageSrc)

    image.onload = () => {
      const realWidth = element.clientWidth
      const ratio = realWidth / image.width
      console.log('got it')
      return resolve({ width: realWidth, height: image.height * ratio })
    }

    image.src = imageSrc;

  })
}

export function getContentDimensions(element) {
  const cs = getComputedStyle(element);

  return {
    height: element.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
    width: element.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
  }
}

function setUnderline(element) {
  const dim = getContentDimensions(element)
  element.style.setProperty("--underlineWidth", dim.width + "px")
}

export function createRipple(event) {
  const button = event.currentTarget

  const circle = document.createElement("span")
  const diameter = Math.max(button.clientWidth, button.clientHeight)
  const radius = diameter / 2

  console.log(event.clientX, event.clientY)

  circle.style.width = circle.style.height = `${diameter}px`
  circle.style.left = `${event.clientX - button.offsetLeft - radius}px`
  console.log(event.clientY - button.offsetTop - radius)
  circle.style.top = `${event.clientY - button.offsetTop - radius*2}px`
  circle.classList.add("ripple")

  const ripple = button.getElementsByClassName("ripple")[0]

  if (ripple) {
    ripple.remove()
  }

  button.appendChild(circle)
}

main(() => {
  for (const button of document.getElementsByClassName("ripple-button")) {
    button.addEventListener("click", createRipple)
  }

  for (const button of document.getElementsByClassName("header-button")) {
    setUnderline(button)
  }
  setUnderline(document.getElementById("header-logo-container"))
})