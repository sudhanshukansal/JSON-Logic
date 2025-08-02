<script>
  import Seo from "$lib/components/Seo.svelte";
  import Tooltip from "$lib/components/Tooltip.svelte";
  let originalSource = "";
  let sourceName = "undefined";
</script>

<Seo
  type="WebPage"
  title="RBI Floating Rate Bonds – Inflation-Proof & Risk-Free Returns"
  image="/images/gov-scheme-rbi-blog.jpg"
  description="Invest in RBI Floating Rate Savings Bonds for inflation-proof, risk-free returns. Secure government-backed, floating interest rates & steady payouts."
  keywords="RBI Floating Rate Savings Bonds, Inflation-Proof Investments, Risk-Free Government Bonds, Floating Interest Rate Bonds, RBI Bonds 2024, Safe Investment Options, Guaranteed Returns Bonds, Best Long-Term Investments, High-Interest Government Bonds, Secure Savings with RBI Bonds"
/>

<section class="w-full px-1">
  <div id="pageDesign" class="mx-auto bg-white">
    <!-- Heading Section with Image -->
    <div
      class="grid items-center lg:grid-cols-2 gap-[4rem] py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <div class=" order-2 lg:order-1">
        <h1
          class="mb-[3rem] font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont"
        >
          RBI Floating Rate Savings Bonds – Inflation-Proof Guaranteed Returns
        </h1>
        <p class="mb-[2rem] font-para text-subParaFont">
          The <span class="font-FourthHead"
            >RBI Floating Rate Savings Bonds</span
          > are government-backed investment instruments offering inflation-linked
          returns, ensuring your money keeps pace with rising prices. With a fixed
          tenure of 7 years and half-yearly interest payouts, these bonds are a safe
          and reliable option for conservative investors.
        </p>
        <p class="font-para text-subParaFont">
          From a Digital DSA (Direct Selling Agent) perspective, RBI Bonds
          provide an ideal investment for risk-averse individuals, allowing DSAs
          to offer a stable, inflation-adjusted savings product.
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
          src="/images/gov-scheme-rbi-blog.jpg"
          alt="RBI Floating Rate Savings Bonds"
          class="aspect-[5/3] w-full object-cover object-top h-[15rem] lg:h-full"
        />
      </div>
    </div>

    <!-- Key Features Section -->
    <div
      class="py-[4rem] px-[0.5rem] lg:px-[4rem] lg:pt-[4rem] lg:pb-[8rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Key Features of RBI Floating Rate Savings Bonds
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        RBI Bonds offer inflation-protected, guaranteed returns with no upper
        investment limit. Here’s an overview of their key benefits:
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
                >RBI Bonds Benefits</th
              >
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Government Security</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >100% government-backed, ensuring complete financial safety.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Floating Interest Rate</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Interest rate is linked to the National Savings Certificate
                (NSC) rate, adjusted every 6 months. As of January 1, 2024, the
                interest rate is 8.05% per annum.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Half-Yearly Payouts</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Interest is credited every 6 months, ensuring liquidity.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Fixed Tenure</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >7-year lock-in period, with premature redemption allowed for
                senior citizens under specific conditions.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >No Investment Cap</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >No maximum limit on investment, making it suitable for large
                deposits.</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Digital DSA Benefits -->
    <div
      class="py-[4rem] px-[0.5rem] lg:px-[4rem] lg:pt-[4rem] lg:pb-[8rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Why RBI Bonds Are an Attractive Product for Digital DSAs?
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        RBI Floating Rate Bonds are highly recommended for individuals seeking
        inflation-protected, risk-free investments. As a Digital DSA, you can
        leverage these bonds to help clients secure safe and predictable
        returns. Here’s why they are an excellent investment product:
      </p>
      <ul class="list-disc pl-5 space-y-3 text-subParaFont font-Para">
        <li>
          <span class="font-FourthHead">Inflation-Protected Returns:</span> Interest
          rates adjust every 6 months, ensuring payouts keep pace with market rates.
        </li>
        <li>
          <span class="font-FourthHead">Zero Market Risk:</span> Investors do not
          lose principal as these are government-backed bonds.
        </li>
        <li>
          <span class="font-FourthHead">Best for Large Deposits:</span> No upper
          cap makes these bonds ideal for high-net-worth individuals and retirees.
        </li>
        <li>
          <span class="font-FourthHead">Predictable Income Stream:</span> Half-yearly
          payouts ensure consistent cash flow for investors.
        </li>
        <li>
          <span class="font-FourthHead">Great for Diversification:</span> These bonds
          complement fixed deposits and mutual funds, offering low-risk portfolio
          balance.
        </li>
      </ul>
    </div>

    <!-- Taxation Table -->
    <div
      class="py-[4rem] px-[0.5rem] lg:px-[4rem] lg:pt-[4rem] lg:pb-[8rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Taxation on RBI Bonds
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
                >RBI Bonds Taxation</th
              >
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Section 80C Benefit</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >No tax deduction available on investment.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Interest Taxability</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Interest is fully taxable under the Income Tax Act, 1961, as
                per the investor's applicable tax slab.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >TDS Deduction</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Tax Deducted at Source (TDS) is applicable as per prevailing
                tax laws.</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Conclusion -->
    <div class="py-[4rem] px-[0.5rem] lg:px-[4rem] lg:pt-[4rem] lg:pb-[8rem]">
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Final Takeaways
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        RBI Floating Rate Savings Bonds are an excellent long-term investment
        option for individuals who want inflation-proof, risk-free returns.
        Their floating interest rate ensures competitive earnings, making them a
        superior alternative to traditional fixed deposits.
      </p>
      <p class="font-para text-subParaFont">
        For Digital DSAs, these bonds present a lucrative opportunity to help
        investors protect their wealth while earning commissions on investments.
        With no investment cap and predictable payouts, they are an ideal choice
        for high-net-worth individuals, retirees, and risk-averse investors.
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
