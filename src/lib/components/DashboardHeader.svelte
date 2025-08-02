<script>
  import { Search, X } from "lucide-svelte";
  import NotificationPanel from "./NotificationPanel.svelte";
  export let data;

  let showNotifications = false;
  let searchQuery = "";
  // const { user } = getContext('auth');
</script>

<header
  class="bg-white border-b border-gray-200 py-3 px-6 flex items-center justify-between"
>
  <div class="flex items-center w-full md:w-1/2">
    <div class="relative w-full">
      <Search
        class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        size={18}
      />
      <input
        type="text"
        placeholder="Search loans, applications..."
        bind:value={searchQuery}
        class="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
      />
      {#if searchQuery}
        <button
          on:click={() => (searchQuery = "")}
          class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X size={18} />
        </button>
      {/if}
    </div>
  </div>

  <div class="flex items-center space-x-4">
    <!-- <div class="relative">
      <button
        on:click={() => (showNotifications = !showNotifications)}
        class="p-2 rounded-full hover:bg-gray-100 relative"
      >
        <Bell size={20} />
        <span
          class="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
        >
          3
        </span>
      </button>

      {#if showNotifications}
        <NotificationPanel onClose={() => (showNotifications = false)} />
      {/if}
    </div> -->

    <!-- <button class="p-2 rounded-full hover:bg-gray-100">
      <Settings size={20} />
    </button> -->

    <div class="flex items-center space-x-3">
      {#if data}
        <div class="hidden md:block">
          <p class="text-sm font-medium">{data.user.name}</p>
          <p class="text-xs text-gray-500">{data.user.email}</p>
        </div>
        <div
          class="w-9 h-9 rounded-full bg-btnBg/20 border flex items-center justify-center overflow-hidden"
        >
          <span class="font-medium text-black">
            {data.user?.name ? data.user.name.charAt(0) : "U"}
          </span>
        </div>
      {/if}
    </div>
  </div>
</header>
