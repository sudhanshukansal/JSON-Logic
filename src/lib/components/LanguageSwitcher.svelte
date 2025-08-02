<script lang="ts">
  import { locale } from "svelte-i18n";
  import { languages } from "$lib/i18n/config";
  import { browser } from "$app/environment";
  import { onMount } from "svelte";

  let currentLocale = "English";

  onMount(() => {
    if (browser) {
      locale.subscribe((val) => {
        if (val) currentLocale = val;
      });
    }
  });

  function changeLanguage(lang: string) {
    locale.set(lang);
  }
</script>

<select
  bind:value={currentLocale}
  on:change={(e) => changeLanguage(e.target.value)}
  class="p-2 rounded bg-black text-white text-leastPara font-FifthHead cursor-pointer"
>
  {#each Object.entries(languages) as [code, label]}
    <option value={code}>{code}</option>
  {/each}
</select>
