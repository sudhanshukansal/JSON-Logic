<script>
  import { page } from "$app/state"; // Import page store to access URL

  let segments = [];
  let formattedSegments = [];
  let links = [];
  export let assigned = "";
  // Update breadcrumb logic whenever the pathname changes
  let pathname; // Reactive declaration to track pathname
  $: {
    if (assigned != "") {
      pathname = assigned;
    } else {
      pathname = page.url.pathname;
    }
  }
  // Process the pathname and generate breadcrumbs
  $: {
    try {
      // Split the pathname into segments and format each one
      segments = pathname.split("/"); // ["home-loan", "new-loan"]

      if (segments.length < 2) {
        // If there is only one or no segment, don't generate links
        links = [];
        // return;
      }

      formattedSegments = segments.map(
        (segment) =>
          segment
            .replace(/-/g, "") // Remove hyphens
            .charAt(0)
            .toUpperCase() + segment.slice(1).toLowerCase() // Capitalize first letter
      );

      // Generate the links
      links = segments.map((segment, index) => {
        let path = `/${segments.slice(0, index + 1).join("/")}`; // Generate the full path up to this segment
        return {
          name: formattedSegments[index],
          path: path,
        };
      });
    } catch (error) {
      console.error("Error generating breadcrumb:", error);
      links = []; // Fallback to empty breadcrumb if error occurs
    }
  }
</script>

<nav aria-label="breadcrumb" class="font-SubPara text-minParaFont">
  {#if links.length > 1}
    {#each links as { name, path }, index (path)}
      <span>
        {#if index > 0}
          /
        {/if}
        <a href={path} class={index === 0 ? "underline text-black" : ""}
          >{name}</a
        >
      </span>
    {/each}
  {/if}
</nav>

<style>
  nav {
    margin: 1rem 0;
  }

  a.underline {
    text-decoration: underline;
  }
  a.black {
    color: black;
  }
  /* a:hover {
    text-decoration: underline;
  } */
  span {
    margin-right: 5px;
  }
</style>
