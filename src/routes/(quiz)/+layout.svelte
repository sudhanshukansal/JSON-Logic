<script>
  import "../../app.css";
  import "@fortawesome/fontawesome-free/css/all.min.css";
  /** @type {import('../$types').Snapshot<string>} */
  import HelpWidget from "$lib/components/HelpWidget.svelte";
  import { onMount } from "svelte";
  import { gsap } from "gsap";

  let isExpanded = false;

  function handleClickOutside(event) {
    const dropdownElement = document.querySelector(".floatCall");
    if (dropdownElement && !dropdownElement.contains(event.target)) {
      isExpanded = false;
      if (!isExpanded) {
        gsap.to("#floatDiv", {
          width: "4rem",
          duration: 0.5,
          ease: "power2.out",
        });
      }
    }
  }

  onMount(() => {
    document.addEventListener("click", handleClickOutside);

    return () => document.removeEventListener("click", handleClickOutside);
  });
</script>

<!-- <HelpWidget /> -->

<slot />