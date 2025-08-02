<script lang="ts">
  import { goto } from "$app/navigation";
  import { applicationData } from "$lib/store/stores";
  import SideBar from "$lib/components/SideBar.svelte";
  import DashboardHeader from "$lib/components/DashboardHeader.svelte";
  import { handleOutsideClick } from "$lib/utils/handleOutsideClick.js";

  export let data;
  let navOpen = false; // For profile dropdown
  let supportOpen = false; // For support dropdown
  let isSidebarOpen = false; // For sidebar

  export const snapshot = {
    capture: () => $applicationData,
    restore: (value) => applicationData.set(value),
  };

  const toggleSidebar = (event: MouseEvent) => {
    event.stopPropagation(); // Prevent the click from bubbling to the window
    isSidebarOpen = !isSidebarOpen;
    // console.log("Sidebar toggled:", isSidebarOpen);
  };

  const navigate = (path: string) => {
    goto(path);
    if (window.innerWidth <= 1023) {
      isSidebarOpen = false;
    }
  };

  async function signOut() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const result = await response.json();
      if (result.success) {
        navOpen = false;
        document.body.style.overflow = "auto";
        window.location.href = "/";
      } else {
        console.error("Logout failed:", result.message);
        alert("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Error during logout:", error);
      alert("An error occurred. Please try again later.");
    }
  }

  function onWindowClick(event: MouseEvent) {
    handleOutsideClick(event, isSidebarOpen, (open) => (isSidebarOpen = open));
  }
</script>

<!-- Listen for clicks on the window -->
<svelte:window on:click={onWindowClick} />

<div class="flex h-screen bg-gray-50">
  <SideBar />
  <div class="flex-1 flex flex-col overflow-hidden">
    <div><DashboardHeader {data} /></div>
    <main class="flex-1 overflow-y-auto p-4 md:p-6">
      <slot />
    </main>
  </div>
</div>
