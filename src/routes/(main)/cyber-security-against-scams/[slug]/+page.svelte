<script>
    import { page } from "$app/state";
  import ProtectYourselfFromScamCyberSecurity from "$lib/components/ProtectYourselfFromScamCyberSecurity.svelte";
   import ScamTargetBusinesses from "$lib/components/ScamTargetBusinesses.svelte";
  import WaysSafeguardCyberSecurity from "$lib/components/WaysSafeguardCyberSecurity.svelte";
  
    export let data;
    let slug = page.params.slug;
  </script>
  
  {#if data.title === "scam-target-business"}
    <ScamTargetBusinesses {slug} />
  {:else if data.title === "ways-safeguard"}
  <WaysSafeguardCyberSecurity {slug} />
  {:else if data.title === "how-protect-from-scam"}
  <ProtectYourselfFromScamCyberSecurity {slug} />
  {/if}
  