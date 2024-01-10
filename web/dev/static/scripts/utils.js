export function main(fn) {
  window.addEventListener("load", fn)
}

export function createRipple(event) {
  console.log("CLICK")
  const button = event.currentTarget

  const circle = document.createElement("span")
  const diameter = Math.max(button.clientWidth, button.clientHeight)
  const radius = diameter / 2

  circle.style.width = circle.style.height = `${diameter}px`
  circle.style.left = `${event.clientX - button.offsetLeft - radius}px`
  circle.style.top = `${event.clientY - button.offsetTop - radius}px`
  circle.classList.add("ripple")

  const ripple = button.getElementsByClassName("ripple")[0]

  if (ripple) {
    ripple.remove()
  }

  button.appendChild(circle)
}

window.addEventListener("load", () => {
  for (const button of document.getElementsByClassName("ripple-button")) {
    console.log("ON G")
    button.addEventListener("click", createRipple)
  }
})