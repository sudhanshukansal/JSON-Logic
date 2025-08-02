<script>
    import Loader from "$lib/components/Loader.svelte";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";    
    let loading = writable(true);

    async function fetchData() {
        return new Promise((resolve) =>
            setTimeout(() => {
                resolve("");
            }, 1000),
        );
    }

    async function updater() {
        loading.set(true);
        try {
            await fetchData();
            
        } catch (error) {
            console.error("❌ Error fetching data:", error);
        } finally {
            loading.set(false);
        }
    }

    onMount(() => {
        updater();
    });




</script>

<div class="bg-mainBg h-full min-h-screen -z-10 flex flex-col justify-center items-center">
    {#if $loading}
        <div class="flex justify-center items-center h-screen">
            <Loader />
        </div>
    {:else}
        <div
            class="flex w-11/12 md:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center py-[2rem] relative"
        >
            <slot />
        </div>
    {/if}
</div>
