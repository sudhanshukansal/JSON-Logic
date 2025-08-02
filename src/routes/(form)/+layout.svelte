<script>
  import "../../app.css";
  import "@fortawesome/fontawesome-free/css/all.min.css";
  import { applicationData } from "$lib/store/stores";
  import { selectedBanks } from "$lib/store/cart/cart";
  import HelpWidget from "$lib/components/HelpWidget.svelte";
  import { v4 as uuidv4 } from "uuid";
  import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";

  export const snapshot = {
    capture: () => ({
      applicationData: $applicationData,
      selectedBanks: $selectedBanks,
    }),
    restore: (value) => {
      applicationData.set(value.applicationData);
      selectedBanks.set(value.selectedBanks);
    },
  };

  // Reactive block to initialize application data
  $: if ($applicationData?.LoanName && !$applicationData?.ApplicationId) {
    $applicationData = {
      ...$applicationData,
      ApplicationId: uuidv4(),
      status: "Pending",
      submittedAt: new Date().toLocaleString(undefined, {
        timeZone: "Asia/Kolkata",
      }),
    };
  }
</script>

<HelpWidget />
<!-- <LanguageSwitcher /> -->
<slot />
