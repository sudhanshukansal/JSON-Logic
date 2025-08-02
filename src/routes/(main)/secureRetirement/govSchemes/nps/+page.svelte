<script>
  import Seo from "$lib/components/Seo.svelte";
  import Tooltip from "$lib/components/Tooltip.svelte";
  let originalSource = "";
  let sourceName = "undefined";
</script>

<Seo
  type="WebPage"
  title="National Pension System (NPS) – Secure Your Retirement Today"
  image="/images/gov-scheme-nps-blog.jpg"
  description="Explore NPS for tax-saving & retirement planning. Low-cost, flexible, and PFRDA-regulated for secure long-term wealth creation."
  keywords="National Pension System, NPS scheme benefits, NPS tax benefits, Retirement planning in India, Best pension plan in India, NPS eligibility & features, NPS investment options, NPS tax exemptions, Government-backed pension plan, Secure retirement savings"
/>

<section class="w-full px-1">
  <div id="pageDesign" class="mx-auto bg-white">
    <!-- Heading Section with Image -->
    <div
      class="grid items-center lg:grid-cols-2 gap-[4rem] py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <div class="order-2 lg:order-1">
        <h1
          class="mb-[3rem] font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont"
        >
          National Pension System (NPS) – A Smart Retirement Planning Solution
        </h1>
        <p class="mb-[2rem] font-para text-subParaFont">
          The <span class="font-FourthHead">National Pension System (NPS)</span>
          is a government-backed retirement savings plan designed to help individuals
          build a strong retirement corpus while enjoying tax benefits and flexible
          investment options. It is an ideal choice for individuals looking for a
          secure and well-structured pension plan.
        </p>
        <p class="font-para text-subParaFont">
          For Digital DSAs, promoting NPS provides an excellent opportunity to
          assist customers in long-term financial planning while benefiting from
          the scheme's growing popularity.
        </p>
      </div>
      <div class="h-auto order-1 lg:order-2 relative">
        <div
          class="absolute top-0 right-0 bg-opacity-50 text-white text-center"
        >
          <Tooltip
            linkName={`image source: <span class="underline">${sourceName}</span>`}
            hoverLink={originalSource}
          />
        </div>
        <img
          src="/images/gov-scheme-nps-blog.jpg"
          alt="National Pension System (NPS)"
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
        Key Features of NPS
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        NPS is designed to provide financial security post-retirement through
        disciplined savings and investment growth. Below are its key benefits:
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
                >NPS Benefits</th
              >
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Regulatory Oversight</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Regulated by the Pension Fund Regulatory and Development
                Authority (PFRDA), ensuring transparency and reliability.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Flexible Investment Options</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Subscribers can choose their preferred Pension Fund Manager
                (PFM) and investment options, tailoring their portfolio to
                individual risk appetites.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Tax Benefits</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Contributions are eligible for tax deductions under Section 80C
                and an additional ₹50,000 under Section 80CCD(1B) of the Income
                Tax Act.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Portability</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >NPS accounts are portable across jobs and locations, ensuring
                continuity in retirement planning.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Low Cost</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >NPS is known for its low-cost structure, making it a
                cost-effective retirement solution.</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Digital DSA Benefits -->
    <div
      class="py-[4rem] px-[0.5rem] lg:pt-[4rem] lg:pb-[8rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Why NPS is an Attractive Product for Digital DSAs?
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        NPS is one of the most beneficial long-term investment plans for
        individuals planning their retirement. As a Digital DSA, here’s why you
        should offer this scheme to clients:
      </p>
      <ul class="list-disc pl-5 space-y-3 text-subParaFont font-Para">
        <li>
          <span class="font-FourthHead">High Demand:</span> Increasing awareness
          of retirement planning makes NPS a popular choice.
        </li>
        <li>
          <span class="font-FourthHead">Tax Saving Benefits:</span> Helps clients
          reduce taxable income through higher deduction limits.
        </li>
        <li>
          <span class="font-FourthHead">Multiple Investment Choices:</span> Customers
          can customize their portfolios for better returns.
        </li>
        <li>
          <span class="font-FourthHead">Long-Term Wealth Creation:</span> Market-linked
          growth ensures higher corpus accumulation.
        </li>
        <li>
          <span class="font-FourthHead">Recurring Contributions:</span> Customers
          contribute regularly, ensuring steady revenue for DSAs.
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
        Taxation on NPS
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
                >NPS Taxation</th
              >
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Section 80C Benefit</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >✅ Deduction up to ₹1.5 lakh per year.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Section 80CCD(1B)</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >✅ Additional deduction up to ₹50,000.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Maturity Taxation</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >✅ 60% of the corpus is tax-free upon withdrawal; 40% must be
                invested in an annuity, which is taxable as per the applicable
                tax slab.</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Conclusion -->
    <div class="py-[4rem] px-[0.5rem] lg:pt-[4rem] lg:pb-[8rem] lg:px-[4rem]">
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Final Takeaways
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        The National Pension System (NPS) is an excellent retirement savings
        plan that allows individuals to build a secure future while benefiting
        from market-linked returns and tax savings.
      </p>
      <p class="font-para text-subParaFont">
        For Digital DSAs, promoting NPS helps customers achieve financial
        stability, ensuring regular contributions and portfolio growth. With
        increased tax benefits and government-backed security, NPS is a
        must-have offering in your financial portfolio.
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
