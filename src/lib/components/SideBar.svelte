<script>
  import { page } from "$app/stores";
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import { isMobile } from "$lib/store/stores";

  let collapsed = false;

  const navItems = [
    { path: "/my-overview", icon: "/pngs/dashboard.png", label: "Overview" },
    {
      path: "/my-assessment",
      icon: "/pngs/assessments.png",
      label: "Assessments",
    },
    // { path: "/my-documents", icon: "/pngs/docsCheck.png", label: "Documents" },
    { path: "/my-profile", icon: "/pngs/profile.png", label: "Profile" },
    { path: "/my-support", icon: "/pngs/ring-support.png", label: "Support" },
  ];

  onMount(() => {
    const checkWidth = () => {
      collapsed = window.innerWidth < 800;
    };

    checkWidth(); // Initial check
    window.addEventListener("resize", checkWidth);

    return () => {
      window.removeEventListener("resize", checkWidth);
    };
  });

  const toggleCollapse = () => {
    collapsed = !collapsed;
  };

  async function signOut() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const result = await response.json();
      if (result.success) {
        document.body.style.overflow = "auto"; // Restore body scroll
        goto("/"); // Redirect to homepage
      } else {
        console.error("Logout failed:", result.message);
        alert("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Error during logout:", error);
      alert("An error occurred. Please try again later.");
    }
  }

</script>

<aside
  class:bg-white={true}
  class:text-black={true}
  class:transition-all={true}
  class:duration-300={true}
  class:w-16={collapsed}
  class:w-64={!collapsed}
  class="flex flex-col shadow-md"
>
  <div class="flex items-center justify-between p-4 border-b border-btnBg">
    {#if !collapsed}
      <button
        type="button"
        on:click={() => goto("/")}
        class="flex items-center space-x-2"
      >
        <img src="/logo/logoBlack.png" alt="logo-digitalDSA" class="h-8" />
        <span class="font-FourthHead text-para">Digital DSA</span>
      </button>
    {/if}
    {#if $isMobile}
      <button
        type="button"
        on:click={() => goto("/")}
        class="flex items-center space-x-2"
      >
        <img src="/logo/logoBlack.png" alt="logo-digitalDSA" class="h-8" />
      </button>
    {:else}
      <button
        on:click={() => toggleCollapse()}
        class="p-1 rounded-md hover:bg-btnBg"
      >
        <i class="fa-solid fa-angle-{collapsed ? 'right' : 'left'}"></i>
      </button>
    {/if}
  </div>

  <div class="flex-1 py-4 flex flex-col justify-between">
    <nav class="space-y-1 px-2">
      {#each navItems as item}
        <a
          href={item.path}
          class:active={$page.url.pathname === item.path}
          class="flex items-center px-3 py-2 rounded-lg transition-colors"
          class:bg-btnBg={$page.url.pathname === item.path}
          class:text-black={$page.url.pathname === item.path}
          class:text-blue-100={$page.url.pathname !== item.path}
          class:hover:bg-btnBg={$page.url.pathname !== item.path}
        >
          <!-- <svelte:component this={item.icon} size={20} class="text-black " /> -->
          <img src={item.icon} alt="icon" class="h-5" />
          {#if !collapsed}
            <span class="ml-3 text-black font-Paragraph text-cardHeading"
              >{item.label}</span
            >
          {/if}
        </a>
      {/each}
    </nav>

    <div class="px-2 mt-auto">
      <button
        on:click={() => {
          signOut();
        }}
        class="flex items-center px-3 py-2 w-full text-left rounded-lg text-black bg-btnBg hover:bg-btnBg/70 transition-colors font-Paragraph text-para"
      >
        <i class="fa-solid fa-right-from-bracket"></i>
        {#if !collapsed}
          <span class="ml-3">Logout</span>
        {/if}
      </button>
    </div>
  </div>
</aside>
