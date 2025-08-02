<script>
  import { page } from "$app/stores";
  import PageNotFound from "$lib/components/PageNotFound.svelte";
  import BalanceTransfer from "$lib/components/BalanceTransfer.svelte";
  import HomeTopUp from "$lib/components/HomeTopUp.svelte";
  import HomeLoanForBusiness from "$lib/components/HomeLoanForBusiness.svelte";
  import BuyingFirstHomeHl from "$lib/components/BuyingFirstHomeHL.svelte";
  import BuyingNextHomeHl from "$lib/components/BuyingNextHomeHL.svelte";
  import HomeLoanToolsandCalculator from "$lib/components/HomeLoanToolsandCalculator.svelte";
  import HomeLoanProcess from "$lib/components/HomeLoanProcess.svelte";
  import SavingForDepositArticle from "$lib/components/SavingForDepositArticle.svelte";
  import ConditionalPreApprovalArticle from "$lib/components/ConditionalPreApprovalArticle.svelte";
  import UnderstandCostOfBuyingHomeArticle from "$lib/components/UnderstandCostOfBuyingHomeArticle.svelte";
  import BuyOrRentArticle from "$lib/components/BuyOrRentArticle.svelte";
  import BuyPropertyResaleOrDirectArticle from "$lib/components/BuyPropertyResaleOrDirectArticle.svelte";
  import ChoosePerfectNeighbourhoodArticle from "$lib/components/ChoosePerfectNeighbourhoodArticle.svelte";
  import CloseYourLoanEarlyArticle from "$lib/components/CloseYourLoanEarlyArticle.svelte";
  import HomeRenovationArticle from "$lib/components/HomeRenovationArticle.svelte";
  import InvestingInPropertyArticle from "$lib/components/InvestingInPropertyArticle.svelte";
  import SellingYourPropertyArticle from "$lib/components/SellingYourPropertyArticle.svelte";
  import HomeLoanSupport from "$lib/components/HomeLoanSupport.svelte";
  import RenovateOrMove from "$lib/components/RenovateOrMove.svelte";
  import TurningYourHomeIntoInvestment from "$lib/components/TurningYourHomeIntoInvestment.svelte";

  $: slug = $page.params.slug;

  // Mapping of slugs to components
  const componentMap = {
    "home-loan-for-business": HomeLoanForBusiness,
    "balance-transfer": BalanceTransfer,
    "top-up-only": HomeTopUp,
    "home-loan-support": HomeLoanSupport,
    "buying-first-home": BuyingFirstHomeHl,
    "saving-for-deposit": SavingForDepositArticle,
    "conditional-pre-approval": ConditionalPreApprovalArticle,
    "understand-cost-of-buying-home": UnderstandCostOfBuyingHomeArticle,
    "buy-or-rent": BuyOrRentArticle,
    "buy-property-resale": BuyPropertyResaleOrDirectArticle,
    "choose-perfect-neighbourhood": ChoosePerfectNeighbourhoodArticle,
    "close-your-loan-early": CloseYourLoanEarlyArticle,
    "home-renovation": HomeRenovationArticle,
    "investing-in-property": InvestingInPropertyArticle,
    "selling-your-property": SellingYourPropertyArticle,
    "buying-next-home": BuyingNextHomeHl,
    "renovate-or-move": RenovateOrMove,
    "home-loan-tools-calculator": HomeLoanToolsandCalculator,
    "turning-your-home-into-investment": TurningYourHomeIntoInvestment,
    "understanding-home-loan-process": HomeLoanProcess,
  };

  $: Component = componentMap[slug] || PageNotFound;
</script>

<svelte:component this={Component} {slug} />
