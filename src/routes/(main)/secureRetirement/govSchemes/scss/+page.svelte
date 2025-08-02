<script>
  import Seo from "$lib/components/Seo.svelte";
  import Tooltip from "$lib/components/Tooltip.svelte";
  let originalSource = "";
  let sourceName = "undefined";
</script>

<Seo
  type="WebPage"
  title="Senior Citizens’ Savings Scheme (SCSS) – Secure & High Returns"
  image="/images/gov-scheme-scss-blog.jpg"
  description="Invest in SCSS for risk-free, high returns with government security, quarterly payouts, and tax benefits. Ideal for senior citizens."
  keywords="Senior Citizens’ Savings Scheme, SCSS investment benefits, SCSS interest rate 2024, SCSS tax benefits, SCSS eligibility criteria, Best investment for retirees, Government-backed savings scheme, Safe investment for seniors, SCSS withdrawal rules, SCSS vs fixed deposit"
/>

<section class=" w-full px-1">
  <div id="pageDesign" class=" mx-auto bg-white">
    <!-- Heading Section with Image -->
    <div
      class="grid items-center lg:grid-cols-2 gap-[4rem] py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <div class="order-2 lg:order-1">
        <h1
          class="mb-[3rem] font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont"
        >
          Senior Citizens’ Savings Scheme (SCSS) – A Secure Investment for
          Retirees
        </h1>
        <p class="font-para text-subParaFont">
          The <span class="font-FourthHead"
            >Senior Citizens’ Savings Scheme (SCSS)</span
          > is a government-backed investment option that provides higher returns
          than fixed deposits, guaranteed quarterly payouts, and significant tax
          benefits. It is one of the safest and most rewarding investment plans designed
          for retirees seeking financial security.
        </p>
      </div>
      <div class="order-1 lg:order-2 relative">
        <div
          class="absolute top-0 right-0 bg-opacity-50 text-white text-center"
        >
          <Tooltip
            linkName={`image source: <span class="underline">${sourceName}</span>`}
            hoverLink={originalSource}
          />
        </div>
        <img
          src="/images/gov-scheme-scss-blog.jpg"
          alt="Senior Citizens’ Savings Scheme"
          class="aspect-[5/3] w-full object-cover object-top h-[15rem] lg:h-full"
        />
      </div>
    </div>

    <!-- Key Features Section -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Key Features of SCSS
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        SCSS is an ideal investment option for senior citizens looking for
        stable, risk-free income. Below is a breakdown of its key features:
      </p>
      <div class="overflow-x-auto">
        <table
          class="min-w-full border-collapse border border-gray-300 text-left bg-white text-paraFont font-para"
        >
          <thead class="bg-gray-200">
            <tr>
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Feature</th
              >
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >SCSS Benefits</th
              >
            </tr>
          </thead>
          <tbody>
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Government Security</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >100% government-backed, ensuring complete financial safety.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Interest Rate</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >7.4% per annum, payable quarterly.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Quarterly Payouts</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Interest is credited on the 1st working day of April, July,
                October, and January.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Lock-in Period</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >5 years (extendable up to 8 years on request).</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Maximum Investment</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >₹30 lakh per individual.</td
              ></tr
            >
          </tbody>
        </table>
      </div>
    </div>

    <!-- Eligibility Section -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[2rem]"
      >
        Eligibility for SCSS
      </h2>
      <ul class="list-disc pl-5 space-y-3 text-subParaFont font-Para">
        <li>
          <span class="font-FourthHead">Age Requirement:</span> Individuals aged
          60 years or above.
        </li>
        <li>
          <span class="font-FourthHead">Early Retirement:</span> Individuals aged
          55-60 who have retired under Superannuation, VRS, or Special VRS.
        </li>
        <li>
          <span class="font-FourthHead">Defense Personnel:</span> Retired Defense
          Services personnel (excluding civilian defense employees) can open an account
          from age 50.
        </li>
        <li>
          <span class="font-FourthHead">Account Holding:</span> Accounts can be opened
          individually or jointly with a spouse.
        </li>
      </ul>
    </div>

    <!-- Premature Closure & Extensions -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[2rem]"
      >
        Withdrawal, Premature Closure & Extensions
      </h2>
      <ul class="list-disc pl-5 space-y-3 text-subParaFont font-Para">
        <li>
          <span class="font-FourthHead">Account Closure:</span> The account can be
          closed after 5 years.
        </li>
        <li>
          <span class="font-FourthHead">Extension:</span> Account holders can extend
          their SCSS for an additional 3 years after maturity.
        </li>
        <li>
          <span class="font-FourthHead">Premature Withdrawal:</span> Allowed under
          certain conditions, but penalties apply.
        </li>
      </ul>
    </div>

    <!-- Taxation Table -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Taxation on SCSS
      </h2>
      <div class="overflow-x-auto">
        <table
          class="min-w-full border-collapse border border-gray-300 text-left bg-white text-paraFont font-para"
        >
          <thead class="bg-gray-200">
            <tr>
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Tax Aspect</th
              >
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >SCSS Taxation</th
              >
            </tr>
          </thead>
          <tbody>
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Section 80C Benefit</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >✅ Deposits qualify for deduction under Section 80C of the
                Income Tax Act.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Interest Taxability</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >✅ Interest earned is fully taxable as per the account holder’s
                income tax slab.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >TDS Deduction</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >✅ If annual interest exceeds ₹50,000, TDS will be deducted
                automatically.</td
              ></tr
            >
          </tbody>
        </table>
      </div>
    </div>

    <!-- Conclusion -->
    <div class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem]">
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Final Takeaways
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        The Senior Citizens’ Savings Scheme (SCSS) is one of the best investment
        options for retirees, offering government security, high returns, and
        quarterly payouts. It provides financial stability with tax benefits,
        making it a preferred choice among senior citizens.
      </p>
      <p class="font-para text-subParaFont">
        For Digital DSAs, SCSS is a high-demand investment product that helps in
        building client trust while ensuring recurring business through
        referrals.
      </p>
    </div>
  </div>
</section>

<style>
  @media (min-width: 1401px) and (max-width: 2560px) {
    #pageDesign {
      width: 1360px;
    }
  }
  @media (min-width: 2560px) and (max-width: 3860px) {
    #pageDesign {
      width: 2000px;
    }
  }
  @media (min-width: 3861px) {
    #pageDesign {
      width: 3000px;
    }
  }

  @media (min-width: 1024px) and (max-width: 1400px) {
    #pageDesign {
      width: 95%; /* Shrinks to 90% of its original size */
    }
  }
</style>
