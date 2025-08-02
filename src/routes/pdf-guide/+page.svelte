<!-- <script>
//   import { page } from "$app/stores";
//   import PdfHomeLoan from "$lib/components/PdfHomeLoan.svelte";
//   import PdfPersonalLoan from "$lib/components/PdfPersonalLoan.svelte";
// import PdfBusinessLoan from "$lib/components/PdfBusinessLoan.svelte";
// import PdfProfessionalLoan from "$lib/components/PdfProfessionalLoan.svelte";
//   const pdfComponent = {
//     "Home Loan": PdfHomeLoan,
//     "Personal-loan": PdfPersonalLoan,
//     "Business Loan" : PdfBusinessLoan,
//     "Professional Loan" : PdfProfessionalLoan
//   };

//   let loan;

//   $: loan = $page.url.searchParams.get("pageData"); 


</script>

<section>
  {#if pdfComponent[loan]}
    <svelte:component this={pdfComponent[loan]} />
  {:else}
    <p>No component found for this loan type.</p>
  {/if}
</section>

 -->
