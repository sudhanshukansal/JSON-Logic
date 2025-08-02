<script>
  import { page } from "$app/stores";
  import PageNotFound from "$lib/components/PageNotFound.svelte";
  import Budget101 from "$lib/components/Budget101.svelte";
  import BuildingHome from "$lib/components/BuildingHome.svelte";
  import BusinessCantAffordCyberSecurityArticle from "$lib/components/BusinessCantAffordCyberSecurityArticle.svelte";
  import CompanyCultureCyberSecurityArticle from "$lib/components/CompanyCultureCyberSecurityArticle.svelte";
  import DodArticle from "$lib/components/DodArticle.svelte";
  import EquityInHome from "$lib/components/EquityInHome.svelte";
  import GreenLoanHl from "$lib/components/GreenLoanHL.svelte";
  import HomeBTwithTopup from "$lib/components/HomeBTwithTopup.svelte";
  import HomeGuaranteeScheme from "$lib/components/HomeGuaranteeScheme.svelte";
  import HomeLoanOffset from "$lib/components/HomeLoanOffset.svelte";
  import HomeLoanRedraw from "$lib/components/HomeLoanRedraw.svelte";
  import HowCyberSecurityIntegralBusinessCyberSecurityArticle from "$lib/components/HowCyberSecurityIntegralBusinessCyberSecurityArticle.svelte";
  import IncomeTaxNewSlabIncomeTaxArticle from "$lib/components/IncomeTaxNewSlabIncomeTaxArticle.svelte";
  import InvestInProperty from "$lib/components/InvestInProperty.svelte";
  import LowItr from "$lib/components/LowITR.svelte";
  import ManageHomeLoan from "$lib/components/ManageHomeLoan.svelte";
  import MyProperty from "$lib/components/MyProperty.svelte";
  import NewLoan from "$lib/components/NewLoan.svelte";
  import ParentalLeave from "$lib/components/ParentalLeave.svelte";
  import PartnershipOffers from "$lib/components/PartnershipOffers.svelte";
  import PetInsurance from "$lib/components/PetInsurance.svelte";
  import PocketEtf from "$lib/components/PocketETF.svelte";
  import PropertyInsight from "$lib/components/PropertyInsight.svelte";
  import ProtectYourBusinessCyberSecurityArticle from "$lib/components/ProtectYourBusinessCyberSecurityArticle.svelte";
  import RenovatingProperty from "$lib/components/RenovatingProperty.svelte";
  import WhyHaveBudgetArticle from "$lib/components/WhyHaveBudgetArticle.svelte";

  const ComponentMapping = {
    "budgeting-101": Budget101,
    "business-cant-afford-cyber-security-article":
      BusinessCantAffordCyberSecurityArticle,
    "company-culture-cyber-security-article":
      CompanyCultureCyberSecurityArticle,
    "dropline-overdraft": DodArticle,
    "integral-business-cyber-security-article":
      HowCyberSecurityIntegralBusinessCyberSecurityArticle,
    "income-tax": IncomeTaxNewSlabIncomeTaxArticle,
    "protect-your-business": ProtectYourBusinessCyberSecurityArticle,
    "why-have-budget": WhyHaveBudgetArticle,
  };

  $: slug = $page.params.slug;
  $: Component = ComponentMapping[slug] || PageNotFound;
</script>

<svelte:component this={Component} {slug} />
