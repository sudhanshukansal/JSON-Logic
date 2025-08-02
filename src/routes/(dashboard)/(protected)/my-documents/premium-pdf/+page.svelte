<script>
  import PdfPersonalLoan from "$lib/components/PdfPersonalLoan.svelte";
import PdfBusinessLoan from "$lib/components/PdfBusinessLoan.svelte";
  import { applicationData } from "$lib/store/stores";

</script>

<section>
  {#if $applicationData.LoanName == "Personal Loan"}
      <PdfPersonalLoan />

  {:else if $applicationData.LoanName == "Business Loan"}
  <PdfBusinessLoan />
  {/if}

</section>
