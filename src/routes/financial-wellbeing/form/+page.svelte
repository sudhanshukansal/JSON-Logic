<script>
  import FinancialWellbeingForm from "$lib/components/FinancialWellbeingForm.svelte";
  import { financialWellbeingValue } from "$lib/store/stores";
  import { financialWellbeingArray } from "$lib/store/stores";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { onMount } from "svelte";
  let firstQuestion = {
    question: `Do you feel that your income  allows you to enjoy <span class="underline decoration-btnBg underline-offset-4"> daily life</span> ?`,
    subQuestion:
      "This question helps assess whether your financial habits enable you to live comfortably and stress-free or if money management challenges affect your daily life.",
    selectionName: [
      "Financial management is a major challenge, and it affects my daily life.",
      "I often find it difficult to manage my money effectively.",
      "Sometimes I manage well, but other times I struggle.",
      "I mostly handle my finances well, with occasional challenges.",
      "I manage my money well and enjoy daily life without financial stress.",
    ],
  };
  let subFirstQuestionUpper = {
    question: `What specific financial challenges do you face that make it difficult to manage your daily expenses?`,

    selectionName: [
      "Lack of budgeting or planning",
      "High living expenses",
      "Irregular income",
      "Unexpected expenses",
    ],
  };
  let subFirstQuestionLower = {
    question: `Do you feel confident that your current financial habits will continue to allow you to enjoy daily life comfortably in the future?`,

    selectionName: [
      "Yes, I feel confident that I will maintain my financial stability.",
      "I’m confident, but I may need to make adjustments in the future.",
      "I’m unsure, as life circumstances may change. ",
      "I don’t feel confident, and I’m planning to make changes. ",
      "No, I am concerned about future financial challenges. ",
    ],
  };
  let secondQuestion = {
    question: `Can you handle a <span class="underline decoration-btnBg underline-offset-4">  major unexpected expense </span> without much difficulty?`,
    subQuestion:
      "This question asks you to reflect on your ability to manage financial surprises, such as medical emergencies or job loss, without significant hardship.",
    selectionName: [
      "I am not financially prepared for any unexpected expense.",
      "Handling a major unexpected expense would be very difficult for me.",
      "It would be challenging, and I’m unsure if I could manage.",
      "I can handle unexpected expenses easily, but major ones may cause minor difficulty.",
      "I am well-prepared and can handle major unexpected expenses without any difficulty.",
    ],
  };
  let subSecondQuestionUpper = {
    question:
      "What is the main reason you feel unprepared for unexpected expenses?",

    selectionName: [
      "I don’t have enough savings.",
      "My monthly expenses leave little room for emergency funds.",
      "I have high debts or EMIs.",
      "I haven't planned for emergencies yet.",
    ],
  };
  let subSecondQuestionLower = {
    question: `How long could you cover your expenses if you lost your primary income source?`,

    selectionName: [
      "Less than 1 month.",
      "1-3 months.",
      "3-6 months.",
      "6-12 months.",
      "More than a year.",
    ],
  };

  let thirdQuestion = {
    question: ` Are you comfortable managing your  <span class="underline decoration-btnBg underline-offset-4"> monthly expenses </span> within your income?`,
    subQuestion:
      "This question asks you to assess how well you manage your monthly expenses (such as rent,EMIs, school fees, utilities, and other monthly bills) in relation to your income, rather than daily spending.",
    selectionName: [
      "I frequently struggle to cover my monthly expenses within my income.",
      "I often have difficulty managing my monthly expenses and rely on external help or credit.",
      "I can usually manage my monthly expenses, but I have to be very careful with budgeting.",
      "I manage my monthly expenses comfortably, with only occasional adjustments needed.",
      "I easily manage my monthly expenses within my income without any difficulty.",
    ],
  };
  let subThirdQuestionUpper = {
    question: `What is the main reason you struggle to manage your monthly expenses?`,

    selectionName: [
      "My income is not sufficient to cover all my essential expenses.",
      "I have high debt or EMI payments that take up a large portion of my income.",
      "Unexpected expenses frequently disrupt my budget.",
      "I find it difficult to track and control my spending.",
    ],
  };
  let subThirdQuestionLower = {
    question: `What financial goal are you currently focusing on?`,

    selectionName: [
      "Increasing my savings and investments.",
      "Paying off debts or reducing financial liabilities.",
      "Improving my monthly budgeting and financial management.",
      "Planning for a major life event (buying a house, marriage, etc.).",
      "I don’t have a specific financial goal right now.",
    ],
  };

  let fourthQuestion = {
    question: `Are you confident about <span class="underline decoration-btnBg underline-offset-4"> achieving your dream </span> in the next few years?`,
    subQuestion:
      "This question asks you to reflect on your financial planning and whether you feel prepared to achieve your major life goals (home ,luxury car ,marriage ,  dream vacation  etc.) in the near future.",
    selectionName: [
      "I have no plan and don’t think I can achieve my dream soon.",
      "I want to, but I’m unsure how to plan for it financially.",
      "I have a plan, but I’m not sure if it’s enough.",
      "I have a solid plan to achieve my dream, though challenges may arise.",
      "I’m confident I’ll achieve my dream on time without any issue.",
    ],
  };
  let subFourthSubUpper = {
    question: `What is the biggest obstacle preventing you from achieving your dream?`,

    selectionName: [
      "Insufficient income or savings.",
      "High existing financial commitments (EMIs, loans, etc.).",
      "Lack of proper financial planning or guidance.",
      "Unexpected life events or financial instability.",
    ],
  };
  let subFourthSubLower = {
    question: `What is your primary approach to achieving your dream?`,

    selectionName: [
      "Saving consistently to accumulate the required funds.",
      "Investing in financial assets to grow wealth.",
      "Reducing liabilities and improving financial health.",
      "Creating a structured financial plan and following it.",
      "A combination of multiple strategies.",
    ],
  };
  let fifthQuestion = {
    question: `Are you confident you’re saving enough for  <span class="underline decoration-btnBg underline-offset-4"> post retirement </span> needs?`,
    subQuestion:
      "This question asks you to assess whether your current savings and financial planning will be sufficient to support you after retirement.",
    selectionName: [
      "I’m not saving enough and am unsure if I can meet my financial needs after retirement.",
      "I’m saving, but I’m uncertain if it will be enough for my retirement.",
      "I’m saving regularly, but I may need to increase my savings to meet my retirement goals.",
      "I think I’m saving enough to meet my financial needs after retirement.",
      "I’m saving more than enough and am fully confident I’ll be financially secure after retirement.",
    ],
  };
  let subFifthSubUpper = {
    question: `What would help you improve your retirement savings?`,

    selectionName: [
      "Higher income or better financial stability.",
      "A clear savings plan or financial advice.",
      "Fewer financial obligations or debts.",
      "More knowledge about retirement savings strategies.",
    ],
  };
  let subFifthSubLower = {
    question: `How do you ensure your retirement savings remain on track?`,

    selectionName: [
      "Regularly reviewing and adjusting my savings plan.",
      "Investing in long-term assets to grow my savings.",
      "Consulting a financial planner for guidance.",
      "Setting a fixed percentage of my income for retirement savings.",
    ],
  };
  let firstAnswer = -1,
    secondAnswer = -1,
    thirdAnswer = -1,
    fourthAnswer = -1,
    fifthAnswer = -1;

  $financialWellbeingValue = 0;
  onMount(() => {
    if ($financialWellbeingArray) {
      [firstAnswer, secondAnswer, thirdAnswer, fourthAnswer, fifthAnswer] =
        $financialWellbeingArray;
    }
  });
  $: {
    if (
      firstAnswer >= 0 &&
      secondAnswer >= 0 &&
      thirdAnswer >= 0 &&
      fourthAnswer >= 0 &&
      fifthAnswer >= 0
    ) {
      $financialWellbeingArray = [
        firstAnswer,
        secondAnswer,
        thirdAnswer,
        fourthAnswer,
        fifthAnswer,
      ];
      $financialWellbeingValue =
        Number(firstAnswer) * 5 +
        Number(secondAnswer) * 5 +
        Number(thirdAnswer) * 5 +
        Number(fourthAnswer) * 5 +
        Number(fifthAnswer) * 5;
    }
  }
  let pageNumber = 1;
</script>

<section
  class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
>
  <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
    <div class="absolute right-[2rem] top-4 w-full hidden md:block">
      <FormLogo />
    </div>

    <div class="flex flex-col gap-2 flex-start w-full">
      <h2 class="font-FirstHead text-minSubHead md:text-headFont">
        Financial WellBeing
      </h2>
    </div>
    {#if pageNumber == 1}
      <FinancialWellbeingForm
        bind:questionData={firstQuestion}
        bind:value={firstAnswer}
        bind:pageNumber
      />
    {:else if pageNumber == 2 && firstAnswer > 2}
      <FinancialWellbeingForm
        bind:questionData={subFirstQuestionLower}
        bind:pageNumber
      />
    {:else if pageNumber == 2 && firstAnswer <= 2}
      <FinancialWellbeingForm
        bind:questionData={subFirstQuestionUpper}
        bind:pageNumber
      />
    {:else if pageNumber == 3}
      <FinancialWellbeingForm
        bind:questionData={secondQuestion}
        bind:value={secondAnswer}
        bind:pageNumber
      />
    {:else if pageNumber == 4 && secondAnswer > 2}
      <FinancialWellbeingForm
        bind:questionData={subSecondQuestionLower}
        bind:pageNumber
      />
    {:else if pageNumber == 4 && secondAnswer <= 2}
      <FinancialWellbeingForm
        bind:questionData={subSecondQuestionUpper}
        bind:pageNumber
      />
    {:else if pageNumber == 5}
      <FinancialWellbeingForm
        bind:questionData={thirdQuestion}
        bind:value={thirdAnswer}
        bind:pageNumber
      />
    {:else if pageNumber == 6 && thirdAnswer > 2}
      <FinancialWellbeingForm
        bind:questionData={subThirdQuestionLower}
        bind:pageNumber
      />
    {:else if pageNumber == 6 && thirdAnswer <= 2}
      <FinancialWellbeingForm
        bind:questionData={subThirdQuestionUpper}
        bind:pageNumber
      />
    {:else if pageNumber == 7}
      <FinancialWellbeingForm
        bind:questionData={fourthQuestion}
        bind:value={fourthAnswer}
        bind:pageNumber
      />
    {:else if pageNumber == 8 && fourthAnswer > 2}
      <FinancialWellbeingForm
        bind:questionData={subFourthSubLower}
        bind:pageNumber
      />
    {:else if pageNumber == 8 && fourthAnswer <= 2}
      <FinancialWellbeingForm
        bind:questionData={subFourthSubUpper}
        bind:pageNumber
      />
    {:else if pageNumber == 9}
      <FinancialWellbeingForm
        bind:questionData={fifthQuestion}
        bind:value={fifthAnswer}
        bind:pageNumber
      />
    {:else if pageNumber == 10 && fifthAnswer > 2}
      <FinancialWellbeingForm
        bind:questionData={subFifthSubLower}
        bind:pageNumber
      />
    {:else if pageNumber == 10 && fifthAnswer <= 2}
      <FinancialWellbeingForm
        bind:questionData={subFifthSubUpper}
        bind:pageNumber
      />
    {/if}
  </div>
</section>
