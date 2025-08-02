<script>
  import { applicationData } from "$lib/store/stores";

  export let sanctionedLoanAmount;
  export let interestRate;
  export let loanTenure;
  export let monthlyEMI;
  export let requiredDownPayment;
  export let availableDownPayment;
  export let personalLoanAmount;
  export let personalLoanInterestRate;
  export let personalLoanTenure;
  export let personalLoanEMI;
  export let processingFee;
  export let downpaymentShortBy;
  export let LoanToSeller;
  export let LoanToBuyer;

  // export let cardData = {};

  function roundnum(num, round) {
    return Math.round(num / round) * round;
  }
</script>

{#if $applicationData.BankCardData}
  {#each $applicationData.BankCardData as bank, i}
    <div class="p-6 bg-white rounded-lg shadow-md relative">
      <h2 class="text-lg font-semibold">Loan Details</h2>

      <div class="grid grid-cols-2 gap-4 mt-4">
        {#if bank.SanctionAmount}
          <div class="flex flex-col gap-2">
            <div class="p-3 bg-gray-200 rounded-md">
              <p class="text-sm text-gray-600">Sanctioned Loan Amount</p>
              <p class="text-lg font-semibold">
                {`₹ ${roundnum(bank.SanctionAmount, 100).toLocaleString(
                  "en-IN",
                )}`}
              </p>
            </div>
            {#if bank.LoanToSeller > 0}
              <div class="pl-4">
                <p class="text-sm text-gray-600">
                  Disbursed to <sup
                    class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont"
                    >(Seller)</sup
                  >
                </p>
                <p class="text-lg font-semibold">
                  {`₹ ${roundnum(bank.LoanToSeller, 100).toLocaleString(
                    "en-IN",
                  )}`}
                </p>
              </div>
            {/if}
            {#if bank.LoanToBuyer}
              <div class="pl-4">
                <p class="text-sm text-gray-600">
                  Disbursed to <sup
                    class="text-[0.7rem] tracking-wide leading-[1.2rem] text-btnBg font-Paragraph text-minParaFont md:text-subParaFont"
                    >(Buyer)</sup
                  >
                </p>
                <p class="text-lg font-semibold">
                  {`₹ ${roundnum(bank.LoanToBuyer, 100).toLocaleString(
                    "en-IN",
                  )}`}
                </p>
              </div>
            {/if}
          </div>
        {/if}

        {#if interestRate}
          <div class="p-3 bg-gray-200 rounded-md">
            <p class="text-sm text-gray-600">Interest Rate</p>
            <p class="text-lg font-semibold">{@html interestRate}% per annum</p>
          </div>
        {/if}
      </div>

      <div class="grid grid-cols-2 gap-4 mt-4">
        {#if loanTenure}
          <div>
            <label for="" class="text-sm text-gray-600">Loan Tenure</label>
            <select class="w-full p-2 border rounded-md">
              <option selected>{loanTenure}</option>
            </select>
          </div>
        {/if}

        {#if monthlyEMI}
          <div class="p-3 bg-gray-200 rounded-md">
            <p class="text-sm text-gray-600">Monthly EMI</p>
            <p class="text-lg font-semibold">{monthlyEMI}</p>
          </div>
        {/if}
      </div>

      {#if bank.PersonalLoanDetails?.EmiOfPossiblePL > 0}
        <div class="relative mt-6">
          <h2 class="text-lg font-semibold">Down Payment</h2>
          <div class="grid grid-cols-2 gap-4 mt-2">
            <!-- {#if requiredDownPayment} -->
            <div class="p-3 bg-gray-200 rounded-md">
              <p class="text-sm text-gray-600">Required Down Payment</p>
              <p class="text-lg font-semibold">
                {`₹ ${roundnum(bank.RequiredDownpayment, 100).toLocaleString(
                  "en-IN",
                )}`}
              </p>
            </div>
            <!-- {/if} -->

            <!-- {#if availableDownPayment} -->
            <div class="p-3 bg-red-100 rounded-md">
              <p class="text-sm text-gray-600">Available Down Payment</p>
              <p class="text-lg font-semibold">
                {`₹ ${roundnum(bank.Deposit, 100).toLocaleString("en-IN")}`}
              </p>
              {#if bank.RequiredDownpayment > bank.Deposit}
                <p class="text-sm text-dangerColor">Insufficient Down Payment by</p>
                <p class="font-FourthHead text-subParaFont text-dangerColor">
                  {`₹ ${roundnum(
                    bank.RequiredDownpayment - bank.Deposit,
                    100,
                  ).toLocaleString("en-IN")}`}
                </p>
              {/if}
            </div>
            <!-- {/if} -->
          </div>

          <!-- {#if personalLoanAmount && personalLoanInterestRate && personalLoanTenure && personalLoanEMI} -->
          <div class="p-4 bg-btnBg/10 rounded-md mt-6">
            <h2 class="text-lg font-semibold">Personal Loan Option</h2>
            <div class=" grid grid-cols-2 mt-2">
              {#if bank.PersonalLoanDetails?.EmiOfPossiblePL > 0}
                <div>
                  <p class="text-sm text-gray-600">Possible Personal Loan</p>
                  <p class="text-lg font-semibold text-btnBg">
                    {`₹ ${roundnum(
                      bank.PersonalLoanDetails.possiblePL,
                      100,
                    ).toLocaleString("en-IN")}`}
                  </p>
                </div>
              {/if}

              {#if personalLoanInterestRate}
                <div>
                  <p class="text-sm text-gray-600">
                    Personal Loan Interest Rate
                  </p>
                  <p class="text-lg font-semibold text-btnBg">
                    {personalLoanInterestRate}%
                  </p>
                </div>
              {/if}

              {#if personalLoanTenure}
                <div>
                  <label class="text-sm text-gray-600"
                    >Personal Loan Tenure</label
                  >
                  <select class="w-full p-2 border rounded-md">
                    <option selected>{personalLoanTenure}</option>
                  </select>
                </div>
              {/if}

              {#if personalLoanEMI}
                <div>
                  <p class="text-sm text-gray-600 mt-2">Personal Loan EMI</p>
                  <p class="text-lg font-semibold text-btnBg">
                    {personalLoanEMI}
                  </p>
                </div>
              {/if}
            </div>
          </div>
          <!-- {/if} -->
        </div>
      {/if}
      <!-- <div class="relative mt-6">
        <h2 class="text-lg font-semibold">Down Payment</h2>
        <div class="grid grid-cols-2 gap-4 mt-2">
          {#if requiredDownPayment}
            <div class="p-3 bg-gray-200 rounded-md">
              <p class="text-sm text-gray-600">Required Down Payment</p>
              <p class="text-lg font-semibold">{@html requiredDownPayment}</p>
            </div>
          {/if}

          {#if availableDownPayment}
            <div class="p-3 bg-red-100 rounded-md">
              <p class="text-sm text-gray-600">Available Down Payment</p>
              <p class="text-lg font-semibold">{availableDownPayment}</p>
              {#if availableDownPayment && parseFloat(availableDownPayment.replace(/[^\d.-]/g, "")) < parseFloat(requiredDownPayment.replace(/[^\d.-]/g, ""))}
                <p class="text-sm text-dangerColor">Insufficient Down Payment by</p>
                <p class="font-FourthHead text-subParaFont text-dangerColor">
                  {downpaymentShortBy}
                </p>
              {/if}
            </div>
          {/if}
        </div>

        {#if personalLoanAmount && personalLoanInterestRate && personalLoanTenure && personalLoanEMI}
          <div class="p-4 bg-btnBg/10 rounded-md mt-6">
            <h2 class="text-lg font-semibold">Personal Loan Option</h2>
            <div class=" grid grid-cols-2 mt-2">
              {#if personalLoanAmount}
                <div>
                  <p class="text-sm text-gray-600">Possible Personal Loan</p>
                  <p class="text-lg font-semibold text-btnBg">
                    {personalLoanAmount}
                  </p>
                </div>
              {/if}

              {#if personalLoanInterestRate}
                <div>
                  <p class="text-sm text-gray-600">
                    Personal Loan Interest Rate
                  </p>
                  <p class="text-lg font-semibold text-btnBg">
                    {personalLoanInterestRate}%
                  </p>
                </div>
              {/if}

              {#if personalLoanTenure}
                <div>
                  <label class="text-sm text-gray-600"
                    >Personal Loan Tenure</label
                  >
                  <select class="w-full p-2 border rounded-md">
                    <option selected>{personalLoanTenure}</option>
                  </select>
                </div>
              {/if}

              {#if personalLoanEMI}
                <div>
                  <p class="text-sm text-gray-600 mt-2">Personal Loan EMI</p>
                  <p class="text-lg font-semibold text-btnBg">
                    {personalLoanEMI}
                  </p>
                </div>
              {/if}
            </div>
          </div>
        {/if}
      </div> -->

      <!-- {#if processingFee}
    <h2 class="text-lg font-semibold mt-6">Fees & Terms</h2>
    <div class="p-4 bg-gray-200 rounded-md mt-2">
      <p class="text-sm text-gray-600">Processing Fee</p>
      <p class="text-lg font-semibold">
        {processingFee} (1% of sanctioned amount)
      </p>
    </div>
  {/if}

  <div class="mt-4">
    <input type="checkbox" id="agree" class="mr-2" />
    <label for="agree" class="text-sm text-gray-600">
      I agree to the terms and conditions of the loan agreement
    </label>
    <p class="text-blue-600 text-sm mt-1 cursor-pointer">
      View Terms & Conditions
    </p>
  </div>

  <button
    class="w-full bg-blue-600 text-white py-3 rounded-md mt-4 hover:bg-blue-700"
  >
    Proceed with Application
  </button> -->
    </div>
  {/each}
{/if}
