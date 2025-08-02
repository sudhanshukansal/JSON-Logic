<script>
  import Seo from "$lib/components/Seo.svelte";
  import Tooltip from "$lib/components/Tooltip.svelte";
  let originalSource = "";
  let sourceName = "undefined";
</script>

<Seo
  type="WebPage"
  title="Annuity Plans – Guaranteed Lifetime Income for Retirement"
  image="/images/pension-annuity-plans-blog.jpg"
  description="Secure your retirement with annuity plans. Get guaranteed income, flexible payouts & tax benefits. Choose the best plan for lifelong security."
  keywords="Annuity plans, Guaranteed income, Retirement planning, Best annuity plans in India, Immediate annuity, Deferred annuity, Lifetime pension, Tax benefits on annuities, Secure retirement income, Financial security for retirees"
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
          Annuity Plans – Guaranteed Income for a Worry-Free Retirement
        </h1>
        <p class="mb-[2rem] font-para text-subParaFont">
          Annuity plans are financial products designed to provide retirees with
          a steady and reliable income stream throughout their post-retirement
          years. Whether you prefer immediate payouts or deferred growth,
          annuity plans help ensure financial security for life.
        </p>
        <p class="font-para text-subParaFont">
          As a Digital DSA, annuity plans present an excellent opportunity to
          assist clients in planning their retirement wisely, ensuring a stable,
          worry-free future.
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
          src="/images/pension-annuity-plans-blog.jpg"
          alt="Annuity Plans"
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
        Key Features of Annuity Plans
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        Annuity plans provide a lifetime source of income, making them ideal for
        individuals who want guaranteed financial stability after retirement.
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
                >Annuity Plan Benefits</th
              >
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Guaranteed Lifetime Income</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Ensures a steady payout for life, providing financial security.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Flexible Payout Options</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Choose between monthly, quarterly, half-yearly, or annual
                payouts.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Single or Joint Life</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Select a single life annuity (for yourself) or joint annuity
                (for spouse security).</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Customization Options</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Some plans provide return of purchase price to nominees after
                policyholder’s death.</td
              >
            </tr>
            <tr>
              <td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Tax Benefits</td
              >
              <td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Tax-deferred growth benefits available on certain plans.</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Types of Annuity Plans -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Types of Annuity Plans
      </h2>
      <p class="font-para text-subParaFont mb-[2rem]">
        There are two major types of annuity plans, each catering to different
        financial needs:
      </p>
      <ul class="list-disc pl-5 space-y-3 text-subParaFont font-Para">
        <li>
          <span class="font-FourthHead">Immediate Annuity:</span> One-time lump sum
          investment; payouts start immediately (ideal for retirees).
        </li>
        <li>
          <span class="font-FourthHead">Deferred Annuity:</span> Invest periodically
          or lump sum; payouts start after a few years (great for long-term retirement
          planning).
        </li>
      </ul>
    </div>

    <!-- Best Performing Annuity Plans -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Best Annuity Plans in India
      </h2>
      <div class="overflow-x-auto">
        <table
          class="w-full border-collapse border border-gray-300 text-left bg-white text-paraFont mt-4"
        >
          <thead class="bg-gray-200">
            <tr>
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Plan Name</th
              >
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Type</th
              >
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Key Benefit</th
              >
            </tr>
          </thead>
          <tbody>
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >HDFC Life New Immediate Annuity</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Immediate</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Offers multiple annuity options & lifelong pension.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >SBI Life – Smart Annuity Plus</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Immediate & Deferred</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Provides joint-life benefits & higher annuity rates.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >LIC Jeevan Akshay VII</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Immediate</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Single premium, various payout options available.</td
              ></tr
            >
          </tbody>
        </table>
      </div>
    </div>

    <!-- Digital DSA Benefits -->
    <div
      class="py-[4rem] lg:pt-[4rem] lg:pb-[8rem] px-[0.5rem] lg:px-[4rem] border-b border-borderColor"
    >
      <h2
        class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-[3rem]"
      >
        Why Annuity Plans Are Perfect for Digital DSAs?
      </h2>
      <ul class="list-disc pl-5 space-y-3 text-subParaFont font-Para">
        <li>
          <span class="font-FourthHead">High Demand:</span> Retirement planning is
          a priority for most senior citizens.
        </li>
        <li>
          <span class="font-FourthHead">Zero Market Risk:</span> Unlike mutual funds,
          annuity plans offer guaranteed income.
        </li>
        <li>
          <span class="font-FourthHead">Cross-Selling Potential:</span> Ideal for
          clients investing in retirement plans & insurance.
        </li>
        <li>
          <span class="font-FourthHead">Long-Term Customer Retention:</span> Once
          enrolled, clients stay for life.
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
        Taxation on Annuity Plans
      </h2>
      <div class="overflow-x-auto">
        <table
          class="min-w-full border-collapse border border-gray-300 text-left bg-white text-paraFont font-para"
        >
          <thead class="bg-gray-200">
            <tr>
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Tax Category</th
              >
              <th
                class="border border-gray-300 px-4 py-2 font-FourthHead text-minSubHead"
                >Applicable Tax</th
              >
            </tr>
          </thead>
          <tbody>
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Investment Tax Benefits</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >80C deduction for some annuity plans.</td
              ></tr
            >
            <tr
              ><td class="border px-4 py-2 text-subParaFont font-FifthHead"
                >Annuity Payout Taxability</td
              ><td class="border px-4 py-2 text-subParaFont font-Paragraph"
                >Payouts are fully taxable as per income slab.</td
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
        Annuity plans are the best solution for a financially secure retirement,
        ensuring guaranteed, worry-free income for life.
      </p>
      <p class="font-para text-subParaFont">
        As a Digital DSA, promoting annuity plans helps clients secure their
        financial future while ensuring lifelong stability.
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
