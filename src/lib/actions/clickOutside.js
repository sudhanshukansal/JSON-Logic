export function clickOutside(node, callback) {
  const handleClick = (event) => {
    const isInside = node.contains(event.target);
    setTimeout(() => {
      if (!isInside) {
        callback();
      }
    }, 0);
  };

  document.addEventListener("click", handleClick, true);
  // document.addEventListener("touchstart", handleClick, true);

  return {
    destroy() {
      document.removeEventListener("click", handleClick, true);
      // document.removeEventListener("touchstart", handleClick, true);
    },
  };
}
