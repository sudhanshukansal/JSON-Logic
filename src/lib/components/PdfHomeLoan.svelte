<script>
  import { onMount, tick } from "svelte";
  import { homeLoanData } from "$lib/data/homeloan.js";

  const PAGE_HEIGHT = 1123; // A4 in px at 96 DPI

 onMount(async () => {
    await tick();

    const contentBlocks = document.querySelectorAll(".content-block");
    const pages = [];
    const indexEntries = [];

    let currentPage = document.createElement("div");
    currentPage.classList.add("pdf-page");
    let currentHeight = 0;
    let pageIndex = 1;
    let currentMainTitle = null;

    let specialSectionPageIndex = -1;

    contentBlocks.forEach((block) => {
      const clone = block.cloneNode(true);
      const blockHeight = block.offsetHeight;

      const title = block.getAttribute("data-title");
      // const subtitle = block.getAttribute("data-subtitle");

      // else if (subtitle && currentMainTitle) {
      //   indexEntries.push({
      //     type: "subtitle",
      //     title: subtitle,
      //     page: pageIndex,
      //   });
      // }
      if (currentHeight + blockHeight > PAGE_HEIGHT) {
        addFooter(currentPage, pageIndex);

        if (!shouldSkipWatermark(currentPage)) {
          addWatermark(currentPage);
        }

        if (shouldSkipWatermark(currentPage)) {
          specialSectionPageIndex = pages.length;
        }

        pages.push(currentPage);
        currentPage = document.createElement("div");
        currentPage.classList.add("pdf-page");
        pageIndex++;
        currentHeight = 0;
      }
      if (title) {
        currentMainTitle = title;
        indexEntries.push({ type: "title", title, page: pageIndex });
      }
      currentPage.appendChild(clone);
      currentHeight += blockHeight;
    });

    // Final page
    addFooter(currentPage, pageIndex);
    if (!shouldSkipWatermark(currentPage)) addWatermark(currentPage);
    if (shouldSkipWatermark(currentPage))
      specialSectionPageIndex = pages.length;
    pages.push(currentPage);

    // Optional blank page for annexure
    if (specialSectionPageIndex !== -1) {
      const isEven = (specialSectionPageIndex + 1) % 2 === 0;
      if (!isEven) {
        const blankPageBefore = document.createElement("div");
        blankPageBefore.classList.add("pdf-page", "blank-page");
        pages.splice(specialSectionPageIndex, 0, blankPageBefore);
      }
    }

    // ➕ Add Index page
    const indexPage = createIndexPage(indexEntries);
    pages.splice(3, 0, indexPage);
    // console.log(pages, "pagee");

    // Because index page shifts everything after page 2
    indexEntries.forEach((entry) => {
      if (entry.page > 3) {
        entry.page += 1;
      }
    });
    // console.log(pages, "afer");
    const correctedIndexPage = createIndexPage(indexEntries);
    pages[3] = correctedIndexPage; // Replace old one with updated numbers
    // 🧾 Update footers & render
    let printSection = document.getElementById("print-section");
    if (!printSection) {
        console.error("Error: #print-section element not found!");
        return;
    }
    
    printSection.innerHTML = "";
   
    
    

    pages.forEach((page, i) => {
      const footer = page.querySelector(".pdf-footer");
      if (footer) footer.innerText = `Page ${i + 1}`;
      else addFooter(page, i + 1);

      printSection.appendChild(page);
    });
  });

  // --- Utilities

  function shouldSkipWatermark(pageElement) {
    return pageElement.querySelector("#special-section") !== null;
  }

  function addFooter(pageElement, pageNum) {
    const footer = document.createElement("div");
    footer.classList.add("pdf-footer");
    footer.innerText = `Page ${pageNum}`;
    pageElement.appendChild(footer);
  }

  function addWatermark(pageElement) {
    const watermark = document.createElement("img");
    watermark.classList.add("pdf-watermark");
    watermark.src = "/logo/newLogo.png";
    watermark.alt = "Watermark";
    pageElement.appendChild(watermark);
  }

  function createIndexPage(entries) {
    const indexPage = document.createElement("div");
    indexPage.classList.add("pdf-page", "index-page");

    const heading = document.createElement("div");
    heading.innerHTML = `<h1 class="index-heading "> Table of Contents</h1>`;
    indexPage.appendChild(heading);

    const listContainer = document.createElement("div");
    listContainer.classList.add("index-container");

    entries.forEach(({ type, title, page }) => {
      const item = document.createElement("div");
      item.classList.add(
        "index-item",
        type === "title" ? "main-title" : "sub-title"
      );
      // Structured innerHTML
      item.innerHTML = `
      <span class="index-text">${title}</span>
      <span class="index-dots"></span>
      <span class="index-page-number"> ${page}</span>
    `;

      listContainer.appendChild(item);
    });
    addWatermark(indexPage);
    indexPage.appendChild(listContainer);
    return indexPage;
  }
  const title = "🏠 Buying a Property Already on Loan – Home Loan Process in India";
  const sections = [
    {
      heading: "1. Seller’s Loan Statement",
      content: [
        "Seller gets outstanding loan letter and foreclosure NOC from their bank.",
        "Details pending amount, bank to be paid, and confirms docs will be released."
      ]
    },
    {
      heading: "2. Buyer Applies for Home Loan",
      content: [
        "You apply like a normal home loan with KYC, ITR, and property papers."
      ]
    },
    {
      heading: "3. Tri-Party Agreement (optional)",
      content: [
        "Agreement between buyer, seller, and seller's bank for clarity."
      ]
    },
    {
      heading: "4. Bank Pays Seller’s Bank Directly",
      content: [
        "Bank pays seller's bank the outstanding loan.",
        "Remaining amount paid to seller."
      ]
    },
    {
      heading: "5. Release of Property Documents",
      content: [
        "After full payment, seller's bank issues NOC and releases original docs."
      ]
    },
    {
      heading: "6. Registration in Your Name",
      content: [
        "Sale deed registered in your name.",
        "Your bank keeps the documents as mortgage."
      ]
    },
    {
      heading: "Documents Required",
      subSections: [
        {
          subHeading: "From Buyer:",
          items: ["PAN, Aadhaar", "ITRs, Bank Statements", "Salary Slips", "Agreement to Sale"]
        },
        {
          subHeading: "From Seller:",
          items: ["Title Documents", "Loan Statement", "Foreclosure Letter/NOC", "Sanction Letter"]
        }
      ]
    },
    {
      heading: "Bank Conditions",
      content: [
        "Clean property title with no disputes.",
        "Original docs must be recoverable.",
        "Seller must cooperate with process.",
        "Ownership chain verified."
      ]
    },
    {
      heading: "Special Cases",
      content: [
        "If seller refuses to cooperate, loan may be rejected.",
        "If bank disallows partial payment, buyer may need to settle dues directly."
      ]
    },
    {
      heading: "Tips",
      content: [
        "Deal only with reputed banks.",
        "Use escrow accounts if available.",
        "Get everything in writing from both parties."
      ]
    }
  ];
</script>

<section id="print-section" class=" mx-auto bg-gray-50 printsize">
  <!-- cover page -->
  <div
    class="content-block relative overflow-hidden h-[1123px]"
    data-title="Cover-page"
  >
    <img
      src="/images/home-buying-refinance-guide.pdf.jpg"
      alt=""
      class=" h-[1123px] w-full"
    />

    <div class="absolute top-5 right-5">
      <img src="/logo/newLogo.svg" alt="" class="w-20" />
    </div>

    <div class="absolute bottom-0 -left-16">
      <img src="/images/fullShield.png" alt="" class="h-[500px]" />
    </div>
    <div class=" absolute top-[70%] h-[300px] left-4">
      <div class="flex flex-col justify-between h-[35%] w-[80%]">
        <div>
          <p class="text-minHeadFont text-[#3E2A09] font-FirstHead uppercase">
            Borrow-Smart <sup class="text-paraFont">TM</sup>
          </p>
          <p class="text-miniSubHead font-FourthHead">
            Comprehensive Loan Assessment Guide
          </p>
        </div>
      </div>
    </div>
  </div>
  <!-- brief about us  -->
  <div
    class="flex flex-col gap-2 bg-white px-16 pt-20 content-block"
    data-title="A Brief About us"
  >
    <div class="flex flex-col gap-2">
      <div>
        <h2 class="font-FourthHead text-mobHeadFont">
          {homeLoanData.aboutUsContent.sectionTitle}
        </h2>
        <div class="w-full h-1 bg-btnBg mt-3"></div>
      </div>

      <p class="font-Paragraph text-subParaFont">
        {homeLoanData.aboutUsContent.intro}
      </p>
    </div>

    <!-- Sections -->
    <div class="flex flex-col gap-[5rem] pt-10">
      {#each homeLoanData.aboutUsContent.sections as sectionItems}
        <div class="flex flex-col gap-2">
          <div
            class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
          >
            <h3 class="">{sectionItems.title}</h3>
            <div class="w-full h-[2px] bg-btnBg"></div>
          </div>

          <div class="flex flex-col gap-[2rem]">
            {#each sectionItems.items as item}
              <div class="flex gap-3 items-start">
                <img src={item.icon} alt="diamond-icon" class="h-[2.4rem]" />
                <div class="flex flex-col">
                  <p class="font-FourthHead text-minParaFont">
                    {item.heading}
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    {item.text}
                  </p>
                  {#if item.link}
                    <a
                      href={item.link.url}
                      class="text-linkColor underline underline-offset-4 font-Paragraph"
                      target="_blank"
                      rel="noopener noreferrer">{item.link.text}</a
                    >
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>

  <!-- disclaimer  -->
  <div
    class="content-block bg-[#fdfde5] h-[1123px] px-16 pt-20"
    data-title="Disclaimer"
  >
    <div class="flex flex-col">
      <div class="flex flex-col">
        <h2 class="font-FourthHead text-headFont">Disclaimer</h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </div>

      <div class="flex flex-col gap-[1rem] pt-4">
        <div class="flex flex-col gap-[1.4rem]">
          {#each homeLoanData.disclamerPoints as point, index}
            <div class="flex flex-col border-b pb-4">
              <div class="flex gap-2">
                <p>{point.icon}</p>

                <div class="space-y-1">
                  <p class="font-FourthHead text-minParaFont">
                    {point.title}
                  </p>
                  <p class="font-Paragraph text-minParaFont">
                    {point.description}
                  </p>
                </div>
              </div>
            </div>
          {/each}
        </div>

        <div
          class="bg-[#ffffbf] p-[2rem] font-Paragraph text-subParaFont italic"
        >
          <p>
            <span class="font-FourthHead">Example:</span> If your income, credit
            score, or employment status changes after receiving this report, it may
            impact your eligibility and offers. Digital DSA is not liable for such
            fluctuations.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Need funds In part -->

  <div
    class="content-block px-16 pt-20"
    data-title="No Down Payment? No Problem – Explore These Solutions"
  >
    <h2 class="font-FourthHead text-mobHeadFont">
      Need Funds for Down Payment? <br />
      <span class="text-minSubHead">
        Personal Loan or Loan Against Property (LAP) Might Help</span
      >
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="font-Paragraph text-subParaFont">
      Sometimes, you find your dream home — but your <span
        class="font-FourthHead"
        >savings fall short for the required down payment</span
      >. Don’t worry — if you’re eligible for a home loan but need a bit more,
      <span class="font-FourthHead"> Personal Loan </span>
      or <span class="font-FourthHead"> Loan Against Property (LAP) </span> can bridge
      the gap.
    </p>
    <div class="flex flex-col gap-4 mt-8">
      <div>
        <h3 class="font-FourthHead text- mb-2">What’s the Scenario?</h3>
        <p class="font-paragraph text-minParaFont leading-relaxed mb-2">
          Home loans usually cover <span class="font-FourthHead"
            >up to 75%–90%</span
          > of the property’s value (LTV), depending on:
        </p>
        <ul class="font-paragraph text-minParaFont space-y-2 mb-2">
          <li>1. Your profile & income</li>
          <li>2. Property location and approval status</li>
          <li>3. Builder profile and RERA status</li>
        </ul>
        <p class="font-paragraph text-minParaFont">
          That means <span class="font-FourthHead">
            you’ll need to arrange the remaining 10%–25%</span
          >
          on your own — this is your
          <span class="font-FourthHead">down payment</span>.
        </p>
      </div>
      <!-- <p class="font-FourthHead">Key Features:</p>
      <ul class="font-paragraph text-minParaFont space-y-2">
        <li class="flex gap-2">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>Flexible withdrawal up to the sanctioned limit.</p>
        </li>
        <li class="flex gap-2">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>Interest is charged only on usage, not on the full limit.</p>
        </li>

        <li class="flex gap-2">
          <img
            src="/icons/circle-check.svg"
            alt="icons-circle-check"
            class="h-5"
          />
          <p>
            Ideal for uncertain or irregular expenses, such as medical expenses
            or phased home renovations.
          </p>
        </li>
      </ul> -->
    </div>
    <div class=" flex flex-col gap-2 bg- pt-20">
      <!-- Right Section (Examples and Recommendations) -->
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
          <h3 class="font-FourthHead text-minSubHead">
            Two Practical Solutions
          </h3>
        </div>

        <div id="">
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Feature</th>
                <th class="p-2">Personal Loan (PL)</th>
                <th class="p-2"> Loan Against Property (LAP)</th>
              </tr>
            </thead>
            <tbody class="">
              {#each homeLoanData.comparisonData as item}
                <tr>
                  <td
                    class="font-FourthHead text-minParaFont w-1/4 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                    >{item.feature}</td
                  >
                  <td
                    class="w-1/3 font-Paragraph text-minParaFont pl-10 h-12 py-4 border-t border-btnBg"
                    >{item.pl}</td
                  >
                  <td
                    class=" font-Paragraph text-minParaFont h-12 py-4 border-t border-btnBg pl-12"
                    >{item.lap}</td
                  >
                </tr>
              {/each}
              <!-- Add more rows here -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  <div class="content-block px-16 pt-20 flex flex-col gap-2">
    <div class="">
      <div class="  mx-auto space-y-4">
        <h1 class="font-FourthHead text-minSubHead">A Real Story</h1>
        <p class="font-Paragraph text-paraFont">
          Ravi, a 33-year-old IT employee from Noida, found a newly built flat
          worth ₹50L.
        </p>
        <ul class="font-paragraph text-minParaFont space-y-1">
          <li>
            1. <span class="font-FourthHead">Bank approved ₹40L </span> as Home Loan
            (80% LTV)
          </li>
          <li>
            2. But Ravi had <span class="font-FourthHead">
              only ₹4L savings,
            </span>
            while he needed
            <span class="font-FourthHead">
              ₹10L down payment + ₹2L registration & stamp duty.
            </span>
          </li>
        </ul>

        <div>
          <p class="font-FourthHead text-miniSubHead pt-4">Solution</p>
        </div>

        <div id="" class="">
          <table class="font-FourthHead text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Need</th>
                <th class="p-2">Amount</th>
                <th class="p-2">How He Arranged</th>
              </tr>
            </thead>
            <tbody class="">
              {#each homeLoanData.raviComparisonData as item}
                <tr>
                  <td
                    class="font-FourthHead text-minParaFont w-1/4 bg-[#ffffbf] px-3 h-12 border-t border-btnBg"
                    >{item.feature}</td
                  >
                  <td
                    class="w-1/3 font-Paragraph text-minParaFont pl-10 h-12 py-2 border-t border-btnBg"
                    >{@html item.amt}</td
                  >
                  <td
                    class=" font-Paragraph text-minParaFont h-12 py-2 border-t border-btnBg pl-8"
                    >{@html item.arranged}</td
                  >
                </tr>
              {/each}
              <!-- Add more rows here -->
            </tbody>
          </table>
          <p class="font-Paragraph text-minParaFont py-4">
            ✔ Home Loan + LAP + PL made it possible — without waiting or losing
            the deal!
          </p>
        </div>

        <div class="space-y-10 pt-4">
          <!-- 🧠 Choose Personal Loan If -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <img
                src="/icons/amberEarn.svg"
                alt="icons-amberEarn"
                class="h-6"
              />
              <h3 class="font-FourthHead text-minSubHead">
                Choose Personal Loan If:
              </h3>
            </div>
            <ul
              class="font-Paragraph text-minParaFont space-y-2 list-disc list-inside"
            >
              <li>You need ₹50K to ₹5L only</li>
              <li>Disbursal needs to be fast</li>
              <li>You don’t have property to pledge</li>
            </ul>
          </div>

          <!--  Choose LAP If -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <img src="/icons/lap.svg" alt="icons-lap" class="h-6" />
              <h3 class="font-FourthHead text-minSubHead">Choose LAP If:</h3>
            </div>
            <ul
              class="font-Paragraph text-minParaFont space-y-2 list-disc list-inside"
            >
              <li>
                You already own a property (even if not the one you’re buying)
              </li>
              <li>Gap is ₹5L–₹50L+</li>
              <li>You want lower interest and longer tenure</li>
            </ul>
          </div>

          <!-- 🟡 Quick Filters -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <img
                src="/icons/accessEnergy.svg"
                alt="icons-accessEnergy"
                class="h-6"
              />
              <h3 class="font-FourthHead text-minSubHead">Quick Filters</h3>
            </div>
            <ul
              class="font-Paragraph text-minParaFont space-y-2 list-disc list-inside"
            >
              <li>
                Shortfall under ₹5L → <span class="font-FourthHead"
                  >Use Personal Loan</span
                >
              </li>
              <li>
                Need ₹10L+ & have property → <span class="font-FourthHead"
                  >Use LAP</span
                >
              </li>
              <li>
                Can’t afford EMI now? → <span class="font-FourthHead"
                  >Use LAP with flexible tenure</span
                >
              </li>
              <li>
                Buying under-construction flat with slow payment → <span
                  class="font-FourthHead">Consider DOD / LAP</span
                >
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="content-block px-16 pt-20">
    <h2 class="font-FourthHead text-mobHeadFont">
      Home Loan Disbursement <br />
      <span class="text-minSubHead"> for Resale Property</span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>

    <!-- One-Time Full Disbursement -->
    <div class="space-y-3">
      <div class="flex gap-2 items-center">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">
          Most Common: One-Time Full Disbursement
        </h3>
      </div>

      <p class="font-Paragraph text-subParaFont">
        When buying a <span class="font-FourthHead"
          >resale (pre-owned) home</span
        >, banks generally release the
        <span class="font-FourthHead"> entire sanctioned loan amount </span>
        in a single installment to the
        <span class="font-FourthHead"> seller </span>
        , just before or on the day of
        <span class="font-FourthHead"> sale deed registration</span>
      </p>

      <ul class="font-paragraph text-minParaFont space-y-2 mb-2">
        <li>1. All legal verification of the property is completed</li>
        <li>2. Buyer has paid their margin/down payment</li>
        <li>3. Registry date is confirmed</li>
        <li>4. Sale deed is signed or ready</li>
        <li>5. TDS (if applicable) is deducted and paid</li>
      </ul>
    </div>

    <!-- Partial Disbursement -->
    <div class="space-y-3 pt-12">
      <div class="flex gap-2 items-center">
        <img
          src="/icons/circle-check.svg"
          alt="icons-circle-check"
          class="h-5"
        />
        <h3 class="font-FourthHead text-minSubHead">
          Partial Disbursement (Less Common in Resale)
        </h3>
      </div>
      <p class="font-Paragraph text-subParaFont">
        This may happen in specific cases, such as:
      </p>
      <ul class="font-paragraph text-minParaFont space-y-1 mb-2">
        <li>
          <span class="FourthHead"
            >1. Seller’s Existing Loan Needs Closure:</span
          > Bank disburses part of the loan to clear the seller’s dues first.
        </li>
        <li>
          <span class="FourthHead">2. Dispute or Legal Hold:</span> A portion may
          be withheld until conditions are resolved.
        </li>
      </ul>
    </div>

    <!-- Example Table -->

    <div class="space-y-4 pt-10 w-full">
      <h3 class="font-FourthHead text-minSubHead">Example:</h3>

      <table
        class="w-full table-fixed font-Paragraph text-minParaFont border-collapse"
      >
        <tbody class="border border-[#f8f8f8]">
          <tr>
            <td
              class="bg-gray-200 border-b border-black px-3 py-2 font-FourthHead w-[35%]"
              >Total Property Value</td
            >
            <td
              class="text-center border-b border-black px-3 py-2 font-FourthHead w-[65%]"
              >₹60,00,000</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Home Loan Sanctioned</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹48,00,000</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Seller Has Existing Loan</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹15,00,000</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Bank First Pays (Part 1)</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹15,00,000 to seller’s bank to close loan</td
            >
          </tr>
          <tr>
            <td class="bg-gray-200 border-b border-black px-3 py-2"
              >Bank Then Pays (Part 2)</td
            >
            <td class="text-center border-b border-black px-3 py-2"
              >₹33,00,000 to seller after title clear</td
            >
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Be Alert -->
  <div class="content-block pt-20 px-16" data-title="Be Alert">
    <h2 class="font-FourthHead text-headFont">
      <span class="text-dangerColor">Be Alert </span>
      <br />
      <span class="text-minSubHead">
        Reasons Your Home Loan Application May Get Rejected
      </span>
    </h2>
    <div class="w-full h-1 bg-btnBg my-4"></div>
    <p class="mb-10 font-Paragraph text-subParaFont">
      To avoid rejection of your home loan application, please ensure the
      following:
    </p>
    <div class="space-y-20">
      {#each homeLoanData.homeLoanRejectionReasons.slice(0, 5) as item, index}
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <img src={item.icons} alt={item.altName} class="h-6" />
            <div class="space-y-2">
              <p class="font-FourthHead text-minParaFont">
                {item.heading} -
              </p>
              <p class="font-Paragraph text-minParaFont">
                {@html item.description}
              </p>
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>

  <div class="content-block pt-20 px-16">
    <div class="space-y-20">
      {#each homeLoanData.homeLoanRejectionReasons.slice(5) as item, index}
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <img src={item.icons} alt={item.altName} class="h-6" />
            <div class="space-y-2">
              <p class="font-FourthHead text-minParaFont">
                {item.heading} -
              </p>
              <p class="font-Paragraph text-minParaFont">
                {@html item.description}
              </p>
            </div>
          </div>
        </div>
      {/each}
    </div>
    <div class="bg-btnBg p-4 mt-20">
      <div class="bg-[#ffffbf] p-[2rem] space-y-3">
        <div class="flex items-center gap-4">
          <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[2rem]" />
          <p class="font-FourthHead text-minSubHead">Pro Tip:</p>
        </div>

        <p class="font-Paragraph text-minParaFont">
          Always double-check your documents, maintain clear communication
          during verifications, and ensure your financial profile reflects
          stability to improve your chances of business loan approval.
        </p>
      </div>
    </div>
  </div>
  <!-- Loan Consolidation -->

  <!-- Required Document Section for Home Loan -->
  <div
    class="content-block px-16 pt-20"
    data-title="Home Loan Document Checklist"
  >
    <div class="mb-10">
      <h2 class="font-FourthHead text-mobHeadFont">
        Let’s Get Your Documents Ready, Smoothly and Stress-Free
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </div>

    <p class="mb-10 font-Paragraph text-subParaFont">
      Prepare 3 sets of these self-attested documents. It will help speed up
      your home loan application for all applicants.
    </p>

    <div class="border-y border-btnBg grid grid-cols-6 gap-3">
      <div class="bg-btnBg col-span-1 content-center place-items-center">
        <img src="/icons/apply-pen.svg" alt="Documents" class="h-10" />
      </div>

      <div class="flex flex-col space-y-5 col-span-5 py-5">
        {#each Object.keys(homeLoanData.homeLoanChecklist) as category}
          <div class="flex justify-between items-center">
            <div class="w-[70%]">
              <p class="font-FourthHead text-minParaFont">{category}</p>
              <p class="font-Paragraph text-miniParaFont">
                {homeLoanData.homeLoanChecklist[category].join(" , ")}
              </p>
            </div>
            <input type="checkbox" />
          </div>
        {/each}
      </div>
    </div>

    <div class="p-[2rem] bg-[#ffffbf] mt-20">
      <p class="font-FourthHead text-minParaFont">
        Need help with your documents? Book a free consultation. <br />
        <a
          class="text-linkColor underline underline-offset-4 font-Paragraph"
          href="https://digitaldsa.com/appointment"
        >
          www.digitaldsa.com/appointment
        </a>
      </p>
    </div>
  </div>

  <!-- Buying a Resale property -->
  <div>
    <div
      class="content-block px-16 space-y-4 pt-14"
      data-title="Buying a Resale Property"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Buying a Resale Property <br />
        <span class="text-minSubHead"
          >With Seller’s Loan Closure via Buyer’s Bank</span
        >
      </h2>
      <div class="w-full h-1 bg-btnBg my-4"></div>

      <p class="font-Paragraph text-minParaFont">
        In resale transactions where the <strong
          >seller has an ongoing home loan (with Bank A)</strong
        >
        and the
        <strong>buyer is taking a loan from another bank (Bank B)</strong>,
        inter-bank coordination is required to ensure a smooth and legal
        property transfer.
      </p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont">
        <li>Buyer’s bank (B) pays off the seller’s loan at Bank A.</li>
        <li>Bank A releases original documents to Bank B.</li>
        <li>
          Ownership is transferred and a new loan is created in the buyer’s
          name.
        </li>
      </ul>
      <div class=" pt-10 flex bg-gray-100 px-2 rounded-md">
        <div class=" space-y-2">
          <p class="font-FourthHead text-minSubHead">
            1. Legal & Financial Due Diligence
          </p>
          <p class="font-Paragraph text-minParaFont mb-4">
            <strong>Why It’s Sensitive:</strong> A weak title or missing approvals
            (like OC/EC) can invalidate the entire transaction.
          </p>
          <div class="flex items-center gap-2">
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Real Risk: <br />
                <span class="font-Paragraph">
                  Ravi skips a legal review. Later, the bank finds that the
                  Occupancy Certificate is missing. Registration halts.
                </span>
              </li>
              <li>
                Safeguards: <br />
                <span class=" font-Paragraph">
                  Hire a lawyer. Verify OC, EC, NOC, Sanctioned Plan, and get a
                  foreclosure letter from the seller’s bank.
                </span>
              </li>
            </ul>
            <img src="/homeLoanPdf/legalDiligence.png" alt="" class=" w-1/4" />
          </div>
        </div>
      </div>
      <div class=" pt-10 bg-gray-100 px-2 rounded-md">
        <div class="space-y-2">
          <p class="font-FourthHead text-minSubHead">
            2. Loan Valuation & Sanction by Buyer’s Bank
          </p>
          <p class="font-Paragraph text-minParaFont mb-4">
            <strong>Why It’s Sensitive:</strong> Under-valuation by Bank B can lead
            to lower loan sanctions and fund gaps.
          </p>
          <div class="flex items-center gap-2">
            <img src="/homeLoanPdf/loanValuation.png" alt="" class=" w-1/4" />
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Real Risk: <br />
                <span class="font-Paragraph">
                  Meena agrees to buy at ₹80L. Bank B values it at ₹70L and
                  sanctions ₹56L. She must now arrange ₹24L herself.
                </span>
              </li>
              <li>
                Safeguards: <br />
                <span class=" font-Paragraph">
                  Compare valuations from multiple banks. Keep additional funds
                  ready for margin shortfall.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <div class="content-block px-16 space-y-4 pt-14">
      <div class="py-10 bg-gray-100 px-2 rounded-md">
        <p class="font-FourthHead text-minSubHead">
          3. Inter-Bank Coordination for Loan Closure
        </p>
        <p class="font-Paragraph text-minParaFont mb-4">
          <strong>Why It’s Sensitive:</strong> Misalignment between banks can delay
          document release and registration.
        </p>
        <div class="flex items-center gap-2">
          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Real Risk: <br />
              <span class="font-Paragraph">
                Axis Bank delays confirming loan closure from HDFC. Document
                release is held up for 10 days.
              </span>
            </li>
            <li>
              Safeguards: <br />
              <span class=" font-Paragraph">
                Get written timelines and ensure all coordination is
                email-tracked between buyer, seller, and both banks.
              </span>
            </li>
          </ul>
          <img
            src="/homeLoanPdf/bankInterConnection.png"
            alt=""
            class=" w-1/4"
          />
        </div>
      </div>

      <div class="py-10 bg-gray-100 px-2 rounded-md space-y-2">
        <p class="font-FourthHead text-minSubHead">
          4. Disbursement & Document Handover
        </p>
        <p class="font-Paragraph text-minParaFont mb-4">
          <strong>Why It’s Sensitive:</strong> If the seller retains original documents,
          it can legally stall the deal.
        </p>
        <div class="flex items-center gap-2">
          <img src="/homeLoanPdf/documentHandover.png" alt="" class=" w-1/4" />
          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Real Risk: <br />
              <span class="font-Paragraph">
                Seller refuses to pass documents to Bank B until margin amount
                is paid — delaying registration.
              </span>
            </li>
            <li>
              Safeguards: <br />
              <span class=" font-Paragraph">
                Use a document custody agreement and ensure papers are handed
                directly to buyer’s bank.
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div class="py-10 bg-gray-100 px-2 rounded-md space-y-2">
        <p class="font-FourthHead text-minSubHead">
          5. Final Payment & Sale Deed Registration
        </p>
        <p class="font-Paragraph text-minParaFont mb-4">
          <strong>Why It’s Sensitive:</strong> Delay in registration can cause foreclosure
          terms to lapse and invite legal risks.
        </p>
        <div class="flex gap-2 items-center">
          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Real Risk: <br />
              <span class="font-Paragraph">
                Registration delayed over a holiday weekend. Interest accrues,
                and closure amount changes.
              </span>
            </li>
            <li>
              Safeguards: <br />
              <span class=" font-Paragraph">
                Register within the validity of foreclosure letter. Book weekday
                slots and keep buffer funds.
              </span>
            </li>
          </ul>
          <img src="/homeLoanPdf/finalPayment.png" alt="" class=" w-1/4" />
        </div>
      </div>
    </div>

    <div class="content-block px-16 pt-16 space-y-4">
      <h3 class="font-FourthHead text-minSubHead">Additional Pitfalls</h3>
      <ul class="font-Paragraph text-minParaFont list-disc pl-5 space-y-3">
        <li class="">
          <strong>EMI Paid During Closure:</strong> <br />
          1. Seller pays EMI after the foreclosure letter is issued. Bank demands
          it again.
          <br />
          <span class="font-Paragraph">
            2. Ask the bank to freeze auto-debit and confirm coverage of EMI in
            the final amount.</span
          >
        </li>
        <li>
          <strong>Duplicate Lien:</strong> <br />
          1. Seller has an NBFC top-up loan not declared to buyer/bank.
          <br />
          <span class="font-Paragraph"
            >2. Get detailed EC and a full-disclosure affidavit from the seller.</span
          >
        </li>
      </ul>

      <h3 class="font-FourthHead text-minSubHead pt-16">
        Final Buyer Checklist
      </h3>
      <ul class="font-Paragraph text-minParaFont list-disc pl-5 space-y-2">
        <li>Verify title, approvals, OC, EC, and NOCs.</li>
        <li>
          Collect foreclosure letter with interest validity clearly mentioned.
        </li>
        <li>Use tri-party document custody and legal undertakings.</li>
        <li>Prepare margin funds with buffer for last-minute adjustments.</li>
        <li>Ensure direct bank-to-bank disbursal of seller’s loan.</li>
        <li>Register sale deed promptly; avoid weekends/holidays.</li>
        <li>
          Post-registration, complete mutation, society transfer, and utility
          updates.
        </li>
      </ul>
    </div>

    <div class="content-block px-16">
      <div class="space-y-4 pt-14">
        <h3 class="font-FourthHead text-minSubHead">📘 Summary</h3>
        <table class="font-FourthHead text-minParaFont w-full">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Stage</th>
              <th class="p-2 text-left">Problem Type</th>
              <th class="p-2 text-left">Impact</th>
              <th class="p-2 text-left">Solution</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                >Legal Diligence</td
              >
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Missing approvals
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Loan/stamp duty rejection
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Do EC + legal check
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                >Loan Sanction</td
              >
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Undervalued property
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Buyer needs more funds
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Bank shop before loan application
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                >Loan Closure</td
              >
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Bank delays
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Registration delay
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Written timeline + escalation channel
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                >Document Handling</td
              >
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Seller misuses documents
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Buyer’s loan security risk
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Direct delivery to buyer's bank
              </td>
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 h-10 border-t border-btnBg"
                >Final Payment</td
              >
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Timing mismatch
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Expired letter, shortfall
              </td>
              <td
                class="font-Paragraph text-minParaFont py-2 border-t border-btnBg"
              >
                Register mid-week with buffer days
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- Home fund release -->
  <div>
    <div
      class="content-block px-16 space-y-2 pt-14"
      data-title="Home Loan Fund Release"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Home Loan Fund Release <br />
        <span class="text-minSubHead"
          >Understanding the Fund Release Process in India
        </span>
        <div class="w-full h-1 bg-btnBg mb-4"></div>
      </h2>

      <!-- Section 1: Under-Construction -->
      <div class="space-y-4 pt-10">
        <p class="font-FourthHead text-minSubHead">
          1. Under-Construction Property – Stage-Wise Disbursement
        </p>
        <p class="font-Paragraph text-minParaFont">
          When buying a home that’s under construction, banks follow a
          construction-linked schedule, also called <strong
            >part disbursement</strong
          >.
        </p>
        <div class="space-y-4 py-10">
          <p
            class="font-FourthHead text-minParaFont underline underline-offset-2"
          >
            Disbursement Stages:
          </p>
          <p class="font-Paragraph text-minParaFont">
            Banks release the loan amount in phases, based on construction
            progress:
          </p>
          <div class="flex gap-10">
            <table class="w-full font-Paragraph text-minParaFont">
              <thead class="bg-btnBg">
                <tr>
                  <th class="p-2 text-left">Stage of Construction</th>
                  <th class="p-2 text-left">% of Disbursement (Approx.)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                    >At Plinth / Foundation Level</td
                  >
                  <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                    >10–15%</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                    >Completion of Floor Slab</td
                  >
                  <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                    >15–20%</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                    >Brickwork Completion</td
                  >
                  <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                    >15%</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                    >Internal Plastering</td
                  >
                  <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                    >10–15%</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                    >Flooring</td
                  >
                  <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                    >10–15%</td
                  >
                </tr>
                <tr>
                  <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                    >Final Finishing & Possession</td
                  >
                  <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                    >10%</td
                  >
                </tr>
              </tbody>
            </table>
            <img
              src="/homeLoanPdf/Under-Construction-Property.png"
              alt=""
              class="w-4/12"
            />
          </div>

          <p class="font-Paragraph text-minParaFont">
            <strong> Note:</strong> Disbursements happen only after the builder
            submits architect certificates, progress reports, and demand
            letters. You pay <strong>pre-EMI interest</strong> only on the disbursed
            portion, not the full loan.
          </p>
        </div>
      </div>
    </div>

    <div class="content-block px-16 space-y-2 pt-8">
      <!-- Section 2: Ready-to-Move or Resale -->
      <div class="space-y-4">
        <p class="font-FourthHead text-minSubHead">
          2. For Ready-to-Move or Resale Property – One-Time Disbursement
        </p>
        <p class="font-Paragraph text-minParaFont">
          In case of resale or completed properties, the loan amount is
          disbursed in a single payment.
        </p>
        <div class="space-y-2">
          <p class="font-FourthHead text-minParaFont">Key Conditions:</p>
          <ul class="list-disc pl-5 space-y-2 font-Paragraph text-minParaFont">
            <li>Executed sale agreement is mandatory</li>
            <li>
              All ownership and legal documents must be verified (EC, NOC, etc.)
            </li>
            <li>Seller's bank details and registered sale deed required</li>
            <li>Bank directly transfers the amount to seller’s account</li>
          </ul>
        </div>
      </div>
      <div class="flex justify-center">
        <img
          src="/homeLoanPdf/One-Time-Disbursement.png"
          alt=""
          class="w-[250px]"
        />
      </div>

      <!-- Important Points Section -->
      <div class="space-y-2 pt-2">
        <p class="font-FourthHead text-minParaFont">
          Important Points to Include
        </p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li>
            Disbursement to builder is only done if the project is
            RERA-registered and bank-approved.
          </li>
          <li>
            You must contribute your margin money (usually 10–20%) first before
            bank disbursal.
          </li>

          <li>
            If there are construction delays, banks can pause further payments.
          </li>
          <li>
            Some builders offer subvention schemes where EMI starts
            post-possession while builder pays the interest in the meantime.
          </li>
        </ul>
      </div>
    </div>
    <!-- Example Scenario -->
    <div class="content-block bg-btnBg p-4 mt-10">
      <div class="space-y-4 bg-[#ffffbf] p-4">
        <p class="font-FourthHead text-minSubHead">
          Example Scenario (Under-Construction Flat)
        </p>
        <p class="font-Paragraph text-minParaFont">
          <strong>Flat Cost:</strong> ₹60 lakhs <br />
          <strong>Loan Sanctioned:</strong> ₹48 lakhs (80%) <br />
          <strong>Your Contribution:</strong> ₹12 lakhs (20%) paid upfront to builder
        </p>

        <div class="space-y-2">
          <p class="font-FourthHead text-minParaFont">
            Bank Disbursement Breakdown:
          </p>
          <ul class="font-Paragraph text-minParaFont space-y-2">
            <li>1. ₹8L at foundation</li>
            <li>2. ₹10L after slab completion</li>
            <li>3. ₹10L post-brickwork</li>
            <li>4. ₹10L after plastering</li>
            <li>5. ₹10L at final handover</li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <!-- under construction -->
  <div>
    <div
      class="content-block px-16 space-y-6 pt-14"
      data-title="  Under-Construction Property"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Under-Construction Property <br />
        <span class="text-minSubHead"
          >Planning to Buy Under-Construction Property Home Loan in India</span
        >
        <div class="w-full h-1 bg-btnBg mb-4"></div>
      </h2>

      <!-- Section: How Banks Treat It -->
      <div class="space-y-3">
        <p class="font-FourthHead text-minParaFont">How Banks Treat It</p>
        <ul class="list-disc pl-5 space-y-2 font-Paragraph text-minParaFont">
          <li>
            Loan is disbursed in phases (construction-linked disbursement).
          </li>
          <li>
            Bank releases funds only as construction progresses stage-wise.
          </li>
          <li>
            You pay <strong>Pre-EMI</strong> — interest only on the disbursed portion
            — until full disbursement is made.
          </li>
        </ul>
      </div>

      <!-- Section: Key Documents -->
      <div class="space-y-4">
        <!-- From Buyer -->
        <p class="font-FourthHead text-minSubHead">
          1. From Buyer (General KYC + Income):
        </p>
        <table class="w-full font-Paragraph text-minParaFont">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Category</th>
              <th class="p-2 text-left">Documents Required</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Identity Proof</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >PAN Card, Aadhaar Card, Passport, Voter ID</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Address Proof</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Aadhaar, Passport, utility bill, rental agreement</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Income Proof</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >3–6 months salary slips, ITR (2–3 years), Form 16, bank
                statements</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Employment Proof</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Offer Letter, Employment certificate, or Business Proof (if
                self-employed)</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Own Contribution</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Proof of margin money paid (cheque receipt, bank transfer)</td
              >
            </tr>
          </tbody>
        </table>

        <!-- From Builder -->
        <p class="font-FourthHead text-minSubHead pt-4">
          2. From Builder / Project:
        </p>
        <table class="w-full font-Paragraph text-minParaFont">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Document</th>
              <th class="p-2 text-left">Purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Allotment Letter / Builder Buyer Agreement</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Legal basis of the transaction</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >RERA Registration Certificate</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Verifies legality and builder's track record</td
              >
            </tr>

            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Commencement Certificate (CC)</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Proof construction is legally permitted</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Title Clearance Certificate</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Confirms ownership and absence of disputes</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >NOC from Authorities / Society</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Ensures local body approval</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Tripartite Agreement</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Mandatory agreement between buyer, bank, and builder</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Demand Letter from Builder</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Triggers stage-wise disbursement</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Payment Schedule</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Aligns loan disbursement with milestones</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Occupancy Certificate (OC)</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Required for final disbursement & registration</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="content-block px-16 pt-20 space-y-20">
      <!-- Milestones for Disbursement -->
      <div class="space-y-4">
        <p class="font-FourthHead text-minSubHead">
          3. Construction Milestones for Disbursement
        </p>
        <table class="w-full font-Paragraph text-minParaFont">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Stage</th>
              <th class="p-2 text-left">Approx. % of Disbursement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Foundation / Plinth</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >10–15%</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Slab Completion</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >15–20%</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Brickwork / Structure</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">15%</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Internal Plaster</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">10%</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Flooring and Wiring</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >10–15%</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Final Finishing & Handover</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg">10%</td
              >
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Property Valuation Section -->

      <div class="space-y-4 bg-gray-100 p-2">
        <p class="font-FourthHead text-minSubHead">Property Valuation</p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li>Bank conducts site visits and verifies legal status.</li>
          <li>
            Valuation is done by a certified valuer using market rates and
            progress.
          </li>
          <li>
            Loan sanctioned is usually 75–80% of bank-approved value (not always
            builder's price).
          </li>
        </ul>
      </div>

      <!-- Caution Section -->
      <div class=" bg-btnBg p-4 mt-10">
        <div class="space-y-2 bg-[#ffffbf] p-2">
          <p class="font-FourthHead text-minParaFont">Things to Keep in Mind</p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>Ensure the project is RERA-registered and bank-approved.</li>
            <li>
              Bank won’t release funds unless previous stage is completed.
            </li>
            <li>
              If builder delays, Pre-EMI starts on disbursed amount regardless.
            </li>
            <li>
              Check if builder is blacklisted by any bank before proceeding.
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <!-- Home Loan on Leasehold Property? -->
  <div>
    <div
      class="content-block space-y-10 px-16 pt-20"
      data-title="Home Loan on Leasehold Property"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Home Loan on Leasehold Property?

        <div class="w-full h-1 bg-btnBg mb-4"></div>
      </h2>

      <!-- Answer Section -->
      <div class="space-y-4 text-minParaFont font-Paragraph">
        <p>
          <strong>Banks can offer home loans</strong> on leasehold properties, but
          certain conditions must be met.
        </p>
        <ul class="list-disc pl-5 space-y-2">
          <li>Lease period should be <strong>30 years or more</strong>.</li>
          <li>
            Property must be <strong>legally allotted</strong> and not under dispute.
          </li>
          <li>Allotment and possession letters are mandatory.</li>
        </ul>

        <p>
          Most major banks like SBI, HDFC, PNB, and ICICI offer such loans,
          along with housing finance companies.
        </p>
      </div>
      <div class="w-1/2 mx-auto">
        <img src="pngs/leaseProperty.png" alt="pngs-leaseProperty" />
      </div>

      <!-- Documents Required -->
      <div class="space-y-6">
        <div class="flex gap-2">
          <img src="icons/apply.svg" alt="icons-apply" class="h-8" />
          <p class="font-FourthHead text-minSubHead">Documents Required</p>
        </div>

        <div
          class="grid grid-cols-1 md:grid-cols-2 gap-6 text-minParaFont font-Paragraph"
        >
          <div>
            <p class="font-FourthHead mb-2 underline underline-offset-2">
              1. Property Documents
            </p>
            <ul class="list-disc pl-5 space-y-1">
              <li>Allotment Letter</li>
              <li>Possession Letter</li>
              <li>Registered Lease Deed</li>
              <li>No Dues Certificate</li>
              <li>NOC for Mortgage (if required)</li>
              <li>Installment Receipts</li>
              <li>Approved Building Plan (if applicable)</li>
              <li>Freehold Conversion Docs (if available)</li>
            </ul>
          </div>

          <div>
            <p class="font-FourthHead mb-2 underline underline-offset-2">
              2. Personal Documents
            </p>
            <ul class="list-disc pl-5 space-y-1">
              <li>Aadhaar + PAN</li>
              <li>Address Proof</li>
              <li>Salary Slips (3–6 months)</li>
              <li>ITR + Bank Statements</li>
              <li>Passport Photos</li>
              <li>CIBIL Score (ideally 700+)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div class="content-block space-y-20 px-16 pt-20">
      <!-- Example -->
      <div class="space-y-3">
        <p class="font-FourthHead text-minSubHead">Example</p>
        <table
          class="w-full text-minParaFont font-Paragraph border border-btnBg"
        >
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Details</th>
              <th class="p-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border-t border-btnBg px-3 py-2">Location</td>
              <td class="border-t border-btnBg px-3 py-2">GDA Shastri Nagar</td>
            </tr>
            <tr>
              <td class="border-t border-btnBg px-3 py-2">Lease Period</td>
              <td class="border-t border-btnBg px-3 py-2">90 years</td>
            </tr>
            <tr>
              <td class="border-t border-btnBg px-3 py-2">Registry</td>
              <td class="border-t border-btnBg px-3 py-2">Yes</td>
            </tr>
            <tr>
              <td class="border-t border-btnBg px-3 py-2">Loan Eligibility</td>
              <td class="border-t border-btnBg px-3 py-2">✔️ Approved by SBI</td
              >
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Conditions -->

      <div class="bg-[#ffffbf] p-6 space-y-5 text-minParaFont font-Paragraph">
        <p class="font-FourthHead text-minSubHead">
          🔐 Additional Bank Conditions
        </p>
        <ul class="list-disc pl-5 space-y-1">
          <li>Remaining lease period affects maximum loan tenure.</li>
          <li>Authority must permit mortgage on leasehold land.</li>
          <li>Property should not be under litigation.</li>
        </ul>
      </div>

      <!-- Pro Tip -->
      <div class="bg-btnBg p-4">
        <div class="bg-[#ffffbf] p-4 text-minParaFont font-Paragraph space-y-5">
          <p class="font-FourthHead text-minSubHead">💡 Pro Tip:</p>
          <p>
            You can convert leasehold to freehold before applying, but it's not
            mandatory. A well-documented leasehold property is acceptable to
            most banks.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- Property is not RERA-registered -->
  <div>
    <div
      class="content-block space-y-8 px-16 pt-20"
      data-title="Property is Not RERA-Registered"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Property is Not RERA-Registered?
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </h2>
      <p class="font-Paragraph text-minParaFont">
        <span class="font-FourthHead"
          >RERA (Real Estate Regulatory Authority)
        </span>
        is a government body established under the Real Estate (Regulation and Development)
        Act, 2016 to regulate and promote transparency in the Indian real estate
        sector. It ensures timely project delivery, safeguards buyer interests, and
        mandates that developers register their projects with accurate disclosures.
      </p>

      <!-- Rejection Risk -->
      <div class="space-y-3 py-5">
        <p class="font-FourthHead text-minSubHead">
          1. Most Banks Reject the Loan Application
        </p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li class="font-Paragraph text-minParaFont">
            Major banks like <span class="font-FourthHead"
              >SBI, HDFC, ICICI, Axis, and LIC
            </span>
            Housing usually require <strong>RERA registration</strong> for under-construction
            properties.
          </li>
          <li class="font-Paragraph text-minParaFont">
            If the project isn’t RERA-registered, your loan may be outright
            rejected.
          </li>
        </ul>
      </div>

      <!-- Extra Legal Steps -->
      <div class="space-y-3 py-5">
        <p class="font-FourthHead text-minSubHead">
          2. Banks May Ask for Additional Legal Verification
        </p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li>
            Send independent legal and technical teams to inspect the property.
          </li>
          <li>
            Request additional approvals, title deeds, and sanctioned layout
            plans.
          </li>
          <li>
            May require extra collateral or legal undertakings from the builder.
          </li>
        </ul>
      </div>

      <!-- Why RERA Matters -->
      <div class="space-y-3 py-5">
        <p class="font-FourthHead text-minParaFont">Why Banks Insist on RERA</p>
        <table class="w-full font-Paragraph text-minParaFont">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">Reason</th>
              <th class="p-2 text-left">Why It Matters to the Bank</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Legal protection</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >RERA provides a legal dispute framework</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Transparency</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Builders must disclose project status and info</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Track record of builder</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Banks assess the builder's RERA history</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Regulatory compliance</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Ensures banks follow RBI and HFC guidelines</td
              >
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="content-block px-16 space-y-12 pt-14">
      <!-- Risks to Buyer -->
      <div class="space-y-3">
        <p class="font-FourthHead text-minSubHead">
          3. Risks You Take If You Buy Non-RERA Property
        </p>
        <div class="flex gap-10">
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>
              Loan may only be available from small NBFCs or cooperative banks.
            </li>
            <li>
              You risk project delays, legal issues, or incomplete possession.
            </li>
            <li>There's no consumer protection or refund if delivery fails.</li>
            <li>
              You cannot file a complaint with RERA for fraud or non-delivery.
            </li>
          </ul>
          <img
            src="/homeLoanPdf/RERA_notRegistered.png"
            alt=""
            class="w-3/12"
          />
        </div>
      </div>
      <!-- What Buyers Should Do -->
      <div class="space-y-3 py-10">
        <p class="font-FourthHead text-minSubHead">
          4. What You Should Do as a Buyer
        </p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li>Avoid unregistered under-construction properties.</li>
          <li>
            Ask for the <strong>RERA number</strong> and verify it on your state’s
            RERA portal.
          </li>
          <li>
            If the builder says “registration is in progress,” wait until it is
            officially done.
          </li>
          <li class="bg-[#ffffbf] py-2 rounded-md">
            Remember: <strong>“No RERA, No Loan”</strong> is the general rule.
          </li>
        </ul>
      </div>

      <!-- Exceptions -->
      <div class="bg-btnBg p-4">
        <div class="bg-[#ffffbf] p-[2rem] space-y-3">
          <p class="font-FourthHead text-minSubHead">Exceptions</p>
          <p class="font-Paragraph text-minParaFont">
            Some <strong>fully completed properties or plots</strong> with all final
            approvals may be considered without RERA registration. However, banks
            still demand:
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>Completion Certificate (CC)</li>
            <li>Occupancy Certificate (OC)</li>
            <li>Title deed & updated property tax receipts</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
<!-- Seller is already on Loan , buying Property is already onn Loan pending-->
<div>
  <div
    class="content-block space-y-8 px-16 pt-20"
    data-title="Buying Property Already on Loan"
  >
    <h2 class="font-FourthHead text-mobHeadFont">
      Buying Property Already Under Home Loan
      <div class="w-full h-1 bg-btnBg my-4"></div>
    </h2>
    <p class="font-Paragraph text-minParaFont">
      If the property you're buying is already under a home loan, Indian banks follow a defined process
      to safeguard both the buyer and lender. Here's a step-by-step guide.
    </p>

    <!-- Step-by-step process -->
    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">1. Seller’s Loan Statement</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Seller must obtain a loan outstanding letter and foreclosure NOC from their bank.</li>
        <li>These confirm the amount payable and that original property documents will be released after payment.</li>
      </ul>
    </div>

    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">2. Buyer Applies for Home Loan</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Buyer applies to their bank/NBFC with KYC, ITR, and property documents like a normal loan.</li>
      </ul>
    </div>

    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">3. Tri-Party Agreement (Optional)</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Agreement between buyer, seller, and seller’s bank for coordinated settlement.</li>
      </ul>
    </div>

    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">4. Bank Pays Seller’s Bank</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Your bank pays the seller’s bank the pending loan amount.</li>
        <li>The remaining amount is paid to the seller directly.</li>
      </ul>
    </div>

    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">5. Property Documents Released</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Seller’s bank issues a No Objection Certificate (NOC) and releases original documents to buyer’s bank.</li>
      </ul>
    </div>

    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">6. Sale Deed & Registration</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Sale deed is executed and registered in the buyer's name.</li>
        <li>Buyer’s bank keeps the documents as security.</li>
      </ul>
    </div>

    <!-- Required Documents -->
    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">Documents Required</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li><strong>Buyer:</strong> PAN, Aadhaar, ITRs, bank statements, salary slips, agreement to sale</li>
        <li><strong>Seller:</strong> Title documents, loan statement, foreclosure letter/NOC, sanction letter</li>
      </ul>
    </div>

    <!-- Bank Conditions -->
    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">Bank Conditions</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>Clean and verified property title</li>
        <li>No legal disputes on property</li>
        <li>Original documents recoverable</li>
        <li>Seller cooperation is mandatory</li>
      </ul>
    </div>

    <!-- Special Cases -->
    <div class="space-y-3 py-5">
      <p class="font-FourthHead text-minSubHead">Special Scenarios</p>
      <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
        <li>If seller doesn’t cooperate, loan might be rejected</li>
        <li>If seller’s bank disallows partial settlement, buyer may have to pay entire dues upfront</li>
      </ul>
    </div>

    <!-- Tips -->
    <div class="bg-btnBg p-4">
      <div class="bg-[#ffffbf] p-[2rem] space-y-3">
        <p class="font-FourthHead text-minSubHead">Tips for Buyers</p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li>Deal only with reputed lenders and developers</li>
          <li>Use escrow accounts wherever possible</li>
          <li>Get all agreements in writing from seller and both banks</li>
        </ul>
      </div>
    </div>
  </div>
</div>


  <!-- check leasehold or freehold -->

  <div>
    <div
      class="content-block space-y-10 px-16 pt-20"
      data-title="Property is Freehold or Leasehold"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Know Your Ownership

        <br />
        <span class="text-minSubHead">
          if your property Freehold or Leasehold</span
        >
        <div class="w-full h-1 bg-btnBg mb-4"></div>
      </h2>

      <!-- Why It Matters -->
      <div class="space-y-4 text-minParaFont font-Paragraph">
        <p class="font-FourthHead text-minSubHead">Why It Matters</p>
        <p>
          Understanding the ownership status of your property is crucial for:
        </p>
        <ul class="list-disc pl-5 space-y-1">
          <li>Selling or transferring the property</li>
          <li>Taking a loan or mortgage</li>
          <li>Avoiding legal disputes in future</li>
        </ul>
      </div>

      <!-- How to Check -->
      <div class="space-y-6 text-minParaFont font-Paragraph">
        <p class="font-FourthHead text-minSubHead">
          How to Check If Your Property is Freehold or Leasehold
        </p>

        <div class="space-y-3">
          <p class="font-semibold">1. Check Your Sale Deed / Conveyance Deed</p>
          <ul class="list-disc pl-5 space-y-1">
            <li>
              Look for phrases like “<strong>absolute ownership</strong>” →
              Freehold
            </li>
            <li>“<strong>Lease for 99 years</strong>” → Leasehold</li>
            <li>
              If it mentions <em>lessor</em>, <em>lessee</em>, or
              <em>lease term</em> → Leasehold
            </li>
          </ul>
        </div>

        <div class="space-y-3">
          <p class="font-semibold">
            2. Check Allotment or Possession Letter (from GDA, DDA, etc.)
          </p>
          <ul class="list-disc pl-5 space-y-1">
            <li>
              Government authority allotments are often leasehold by default
            </li>
            <li>
              Will mention terms like <em
                >lease rent, premium, conversion option</em
              >
            </li>
          </ul>
        </div>

        <div class="space-y-3">
          <p class="font-semibold">
            3. Check Property Tax Bill or Mutation Records
          </p>
          <ul class="list-disc pl-5 space-y-1">
            <li>Local municipal records may indicate ownership type</li>
            <li>
              Freehold properties are often listed under owner's name directly
            </li>
          </ul>
        </div>

        <div class="space-y-3">
          <p class="font-semibold">4. Visit the Sub-Registrar Office</p>
          <ul class="list-disc pl-5 space-y-1">
            <li>Ask for a copy of the registered deed or Index II</li>
            <li>You can file an RTI or request certified copies</li>
          </ul>
        </div>

        <div class="space-y-3">
          <p class="font-semibold">5. Check Online (If Available)</p>
          <ul class="list-disc pl-5 space-y-1">
            <li>
              Some authorities offer online verification (e.g., GDA, DDA, LDA)
            </li>
            <li>Use allotment number, property ID, or registered mobile</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="content-block px-16 space-y-20 pt-14">
      <!-- Key Differences Table -->
      <div class="space-y-4 text-minParaFont font-Paragraph">
        <p class="font-FourthHead text-minSubHead">
          Key Differences at a Glance
        </p>
        <div class="overflow-x-auto">
          <table class="w-full border border-btnBg text-left">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Feature</th>
                <th class="p-2">Freehold Property</th>
                <th class="p-2">Leasehold Property</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">Land Ownership</td>
                <td class="px-3 py-2 border-t border-btnBg"
                  >Owner owns land and building</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >Land is leased; building may be owned</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">Tenure</td>
                <td class="px-3 py-2 border-t border-btnBg">Permanent</td>
                <td class="px-3 py-2 border-t border-btnBg"
                  >Fixed term (usually 30–99 years)</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">Government Dues</td>
                <td class="px-3 py-2 border-t border-btnBg"
                  >None (except property tax)</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >Ground rent/lease renewal dues</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">Transfer & Sale</td>
                <td class="px-3 py-2 border-t border-btnBg">Easy</td>
                <td class="px-3 py-2 border-t border-btnBg"
                  >May need authority permission</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">Loan Eligibility</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >Widely accepted by banks</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >May have limitations</td
                >
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- What If Leasehold? -->

      <div
        class="bg-gray-100 p-[2rem] space-y-3 text-minParaFont font-Paragraph"
      >
        <p class="font-FourthHead text-minSubHead">
          What If You Discover It’s Leasehold?
        </p>
        <p class="font-FourthHead">
          You can usually convert it to Freehold by:
        </p>
        <ul class="list-disc pl-5 space-y-1">
          <li>Submitting an application to the development authority</li>
          <li>Paying conversion charges + stamp duty</li>
          <li>
            Providing documents like sale deed, possession letter, ID, NOC, etc.
          </li>
        </ul>
        <p>
          Once converted, you'll receive a <strong
            >Freehold Conveyance Deed</strong
          >
        </p>
      </div>

      <!-- Tip -->
      <div class="bg-btnBg p-4 mt-6">
        <div
          class="bg-[#ffffbf] p-[2rem] space-y-3 text-minParaFont font-Paragraph"
        >
          <p class="font-FourthHead text-minSubHead">💡 Pro Tip:</p>
          <p>
            Always verify before purchase whether the property is freehold or
            leasehold — and if leasehold, ask whether it has been converted or
            not.
          </p>
        </div>
      </div>
    </div>
    <!-- Home loan for investment -->

    <div>
      <div
        class="content-block space-y-10 px-16 pt-20"
        data-title="Home Loan for investment is good or bad"
      >
        <h2 class="font-FourthHead text-mobHeadFont">
          Is Home Loan for investment
          <br />
          <span class="text-minSubHead">
            Good Option for Buying Property as an Investment?</span
          >
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <!-- Intro -->
        <div class="text-minParaFont font-Paragraph space-y-4">
          <p>
            <strong>Yes — but only if done smartly.</strong>
          </p>
          <p>
            Buying property through a home loan can help you build long-term
            wealth, but it works <strong
              >only when the return (rent or appreciation) is higher than the
              cost of the loan (interest + taxes + maintenance)</strong
            >.
          </p>
        </div>

        <!-- When It’s a Good Investment -->
        <div class="space-y-4">
          <div class="flex gap-2 items-center">
            <img
              src="/icons/circle-check.svg"
              alt="icons-circle-check"
              class="h-5"
            />

            <p class="font-FourthHead text-minSubHead">
              When It’s a Good Investment
            </p>
          </div>

          <table
            class="w-full text-left text-minParaFont font-Paragraph border border-btnBg"
          >
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Scenario</th>
                <th class="p-2">Why it Works</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >🏙️ Buying in a high-growth area</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >Property value may double in 8–10 years in locations with
                  infrastructure projects (e.g., GDA zones, Yamuna Expressway,
                  metro corridors)</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >🏠 You rent it out</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >Rental income helps cover part or full EMI, reducing your
                  monthly burden</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >📈 Appreciation outpaces loan cost</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >If the loan interest is 8–9% but the property appreciates at
                  10–12% per year, your asset is growing faster than your
                  liability</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">💰 Tax benefits</td>
                <td class="px-3 py-2 border-t border-btnBg"
                  >You get deductions under Section 24(b) (up to ₹2L interest)
                  and Section 80C (up to ₹1.5L principal repayment)</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >🧲 Long-term investment horizon</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >Real estate works best when held for 7–15 years, allowing
                  value to grow gradually</td
                >
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="content-block px-16 space-y-20 pt-14">
        <!-- When It’s NOT a Good Idea -->
        <div class="space-y-4">
          <p class="font-FourthHead text-minSubHead">
            ❌ When It’s NOT a Good Idea
          </p>
          <table
            class="w-full text-left text-minParaFont font-Paragraph border border-btnBg"
          >
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2">Risk</th>
                <th class="p-2">Why It's Problematic</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >🏨 Slow or saturated location</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >No price growth → you only pay interest without returns</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >😟 Relying completely on rent</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >If tenants leave or delay payment, you must manage full EMI
                  yourself</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >💸 Short holding period less than (5 yrs)</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >High stamp duty, registration, and loan interest cost may
                  outweigh profit</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >📟 Poor documentation/title</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >If property has legal issues, resale is difficult and loan
                  approval is risky</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >❗ Weak income or tight EMI ratio</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >If the EMI is too high compared to your income, it leads to
                  financial stress or default risk</td
                >
              </tr>
            </tbody>
          </table>
        </div>
        <!-- Example Calculation -->
        <div class="space-y-4">
          <p class="font-FourthHead text-minSubHead">🧐 Example Calculation</p>
          <table
            class="w-full text-left text-minParaFont font-Paragraph border border-btnBg"
          >
            <tbody>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">🏷️ Property Cost</td
                >
                <td class="px-3 py-2 border-t border-btnBg">₹60 lakhs</td>
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">🏦 Loan @ 8.5%</td>
                <td class="px-3 py-2 border-t border-btnBg">₹48 lakhs</td>
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">💳 Monthly EMI</td>
                <td class="px-3 py-2 border-t border-btnBg">∼₹41,000</td>
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">🏠 Rent (Year 1)</td
                >
                <td class="px-3 py-2 border-t border-btnBg">₹18,000</td>
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >📉 Out-of-pocket Gap</td
                >
                <td class="px-3 py-2 border-t border-btnBg">∼₹23,000/month</td>
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg"
                  >📈 Expected Resale (10 years)</td
                >
                <td class="px-3 py-2 border-t border-btnBg"
                  >₹1.1 Cr – ₹1.2 Cr</td
                >
              </tr>
              <tr>
                <td class="px-3 py-2 border-t border-btnBg">💰 Net Gain</td>
                <td class="px-3 py-2 border-t border-btnBg"
                  >₹25–30 lakhs (approx)</td
                >
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="content-block px-16 space-y-20 pt-14">
        <!-- Pro Tips -->
        <div class="bg-btnBg p-4 mt-6">
          <div
            class="bg-[#ffffbf] p-6 space-y-3 text-minParaFont font-Paragraph"
          >
            <p class="font-FourthHead text-minSubHead">
              💡 Pro Tips for Smart Home Loan Investment
            </p>
            <ul class="list-disc pl-5 space-y-1">
              <li>
                Choose properties near infrastructure projects (e.g.,
                expressways, airports, metro)
              </li>
              <li>
                Prefer authority-allotted plots or ready-to-move homes to reduce
                builder risk
              </li>
              <li>Calculate rent vs EMI gap before buying</li>
              <li>
                Keep financial backup in case of rental delays or market
                slowdown
              </li>
              <li>
                Verify freehold status, layout approval, builder reputation
              </li>
            </ul>
          </div>
        </div>
        <!-- final takeaway -->
        <div class="bg-gray-100 p-4 mt-4 text-minParaFont font-Paragraph">
          <p class="font-FourthHead text-minSubHead">Final Takeaway</p>
          <br />

          <div class="flex gap-2 items-center">
            <img
              src="/icons/circle-check.svg"
              alt="icons-circle-check"
              class="h-5"
            />
            Yes,<strong
              >a home loan can be a great wealth-building tool.But only when you
              have:</strong
            >
          </div>
          <br />

          <ul class="list-disc pl-5 space-y-4">
            <li>The <strong>right location</strong></li>
            <li>A <strong>realistic rent plan</strong></li>
            <li>A <strong>long-term outlook</strong></li>
            <li>And <strong>financial stability</strong></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Calculate Property Value -->
    <div
      class="content-block px-16 space-y-6 pt-14"
      data-title="Calculate Property Value"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Calculate Property Value <br />
        <span class="text-minSubHead">
          How do Banks Calculate Property Value for a Home Loan?
        </span>
        <div class="w-full h-1 bg-btnBg mb-4"></div>
      </h2>

      <!-- Intro -->
      <p class="font-Paragraph text-minParaFont">
        When you apply for a home loan, banks don’t blindly accept the sale
        agreement value. They perform internal checks using multiple valuation
        methods to ensure the asset justifies the loan amount.
      </p>

      <!-- Section 1: Agreement Value -->
      <div class="space-y-3 pt-12">
        <p class="font-FourthHead text-minSubHead">
          1. Agreement Value (Registry Amount)
        </p>
        <p class="font-Paragraph text-minParaFont">
          This is the value declared in your <strong>sale deed</strong> or
          <strong>builder-buyer agreement</strong>. It is:
        </p>
        <div class="flex gap-10 items-center">
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>Based on circle rate or actual market value.</li>
            <li>Used to calculate stamp duty and registration fees.</li>
            <li>Accepted by banks if it aligns with market trends.</li>
          </ul>
          <img src="/homeLoanPdf/agreement_Value.png" class="w-3/12" />
        </div>

        <p class="font-Paragraph text-minParaFont">
          <strong>Example:</strong> If your sale agreement is signed for ₹60 lakhs,
          that’s your agreement value.
        </p>
      </div>

      <!-- Section 2: Internal Valuation -->
      <div class="space-y-3 pt-12">
        <p class="font-FourthHead text-minSubHead">
          2. Bank’s Internal Valuation (Technical Valuation)
        </p>
        <p class="font-Paragraph text-minParaFont">
          Banks assign a certified valuer or civil engineer to physically
          inspect the property and determine its current market value.
        </p>

        <table class="w-full font-Paragraph text-minParaFont">
          <thead class="bg-btnBg">
            <tr>
              <th class="p-2 text-left">What’s Checked?</th>
              <th class="p-2 text-left">Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Location</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Prime, semi-urban, or remote area</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Construction quality</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Age, material, finishing quality</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Built-up area & layout</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Usable square footage, ventilation</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Market comparables</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Price of similar nearby properties</td
              >
            </tr>
            <tr>
              <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                >Govt. circle rate</td
              >
              <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                >Acts as the minimum valuation base</td
              >
            </tr>
          </tbody>
        </table>

        <p class="font-Paragraph text-minParaFont">
          <strong>Example:</strong> If the agreement value is ₹60 lakhs but the valuer
          estimates ₹55 lakhs, then banks consider ₹55L as property value.
        </p>
      </div>
    </div>

    <!-- How much bank will approve -->

    <div>
      <div
        class="content-block space-y-10 px-16 pt-20"
        data-title="How Much Loan will Bank Approve?"
      >
        <h2 class="font-FourthHead text-mobHeadFont">
          How Much Loan will Bank Approve? <br />

          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>
        <!-- Section 3: LTV -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minSubHead">
            Loan-to-Value Ratio (LTV)
          </p>

          <div class="">
            <ul class=" text-minParaFont space-y-6">
              <li>
                <span class="font-FourthHead my-4"
                  >1. For properties valued up to ₹33 lakhs:</span
                ><br />
                Maximum LTV: <span class="font-FourthHead">90%</span><br />
                Loan Amount:
                <span class="font-FourthHead">Up to ₹30 lakhs</span><br />
                <em
                  >This bracket supports affordable housing with a lower upfront
                  margin.</em
                >
              </li>
              <li>
                <span class="font-FourthHead my-4"
                  >2. For properties between ₹33 lakhs and ₹93 lakhs:</span
                ><br />
                Maximum LTV: <span class="font-FourthHead">80%</span><br />
                Loan Amount:
                <span class="font-FourthHead">Up to ₹75 lakhs</span><br />
                <em
                  >Banks lower the LTV slightly for mid-range properties to
                  reduce lending risk.</em
                >
              </li>
              <li>
                <span class="font-FourthHead my-4"
                  >3. For properties above ₹93 lakhs:</span
                ><br />
                Maximum LTV: <span class="font-FourthHead">75%</span><br />
                Loan Amount:
                <span class="font-FourthHead"
                  >Depends on borrower’s profile</span
                ><br />
                <em
                  >Luxury properties attract tighter control, and eligibility
                  depends on income and creditworthiness.</em
                >
              </li>
            </ul>
          </div>
        </div>
        <div>
          <div>
            <p class="font-FourthHead text-minParaFont py-4">
              Then apply the following LTV limits:
            </p>

            <div class="flex justify-center">
              <table class="w-full font-Paragraph text-minParaFont">
                <thead class="bg-btnBg">
                  <tr>
                    <th class="p-2 text-left">Property Value</th>
                    <th class="p-2 text-left">Max LTV</th>
                    <th class="p-2 text-left">Loan Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 border-t border-btnBg"
                      >Up to ₹33 lakhs</td
                    >
                    <td class="font-Paragraph px-3 border-t border-btnBg"
                      >90%</td
                    >
                    <td class="font-Paragraph px-3 border-t border-btnBg"
                      >Up to ₹30 lakhs</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 border-t border-btnBg"
                      >₹33 – ₹93 lakhs</td
                    >
                    <td class="font-Paragraph px-3 border-t border-btnBg"
                      >80%</td
                    >
                    <td class="font-Paragraph px-3 border-t border-btnBg"
                      >Up to ₹75 lakhs</td
                    >
                  </tr>
                  <tr>
                    <td class="bg-[#ffffbf] px-3 border-t border-btnBg"
                      >Above ₹93 lakhs</td
                    >
                    <td class="font-Paragraph px-3 border-t border-btnBg"
                      >75%</td
                    >
                    <td class="font-Paragraph px-3 border-t border-btnBg"
                      >Depends on profile</td
                    >
                  </tr>
                </tbody>
              </table>
              <img src="/homeLoanPdf/LTV.png" class="w-3/12" />
            </div>
          </div>

          <!-- Rural Notes -->
          <div class="space-y-3 bg-gray-100 p-4">
            <p class="font-FourthHead text-minSubHead">
              In Rural or Non-Metro Areas
            </p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>
                Banks validate ownership records, road access, and government
                maps.
              </li>
              <li>
                Circle rate + sale deed often becomes the baseline in rural
                zones.
              </li>
              <li>
                Some RRBs or HFCs allow affidavit-based valuation, subject to
                stricter vetting.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="content-block px-16 pt-20 h-[{PAGE_HEIGHT}px]">
        <!-- Example Scenario -->
        <div class="space-y-3">
          <p class="font-FourthHead text-minSubHead">Example Scenario</p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Component</th>
                <th class="p-2 text-left">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Agreement Value</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹60 lakhs</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Bank Valuation</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹60 lakhs</td
                >
              </tr>
              <tr class="font-FourthHead">
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >LTV Applied</td
                >
                <td class=" px-3 py-2 border-t border-btnBg">80%</td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Loan Amount</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹48 lakhs</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Buyer’s Contribution</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹12 lakhs</td
                >
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex justify-center">
          <img src="/homeLoanPdf/LTV_pie_chart.png" class="w-6/12" />
        </div>

        <!-- Tips -->
        <div class="bg-btnBg p-4 mt-10">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <p class="font-FourthHead text-minSubHead">💡 Tips for Borrowers</p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2"
            >
              <li>
                Don’t assume full loan against sale price — go by bank
                valuation.
              </li>
              <li>
                Keep 20–25% of the total cost ready as down payment and other
                charges.
              </li>
              <li>Request a copy of the valuation report for transparency.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <!-- property is not identified -->
<div>
  <div
    class="content-block space-y-10 px-16 pt-14"
    data-title="If property is not identified"
  >
    <h2 class="font-FourthHead text-mobHeadFont">
      Home Loan Without Identifying Property?<br />
      <div class="w-full h-1 bg-btnBg mb-4"></div>
    </h2>

    <!-- Section: Pre-Approved Loan -->
    <div class="space-y-3">
      <div class="flex items-center gap-3">
         <p class="font-FourthHead text-minSubHead">
          Pre-Approved Loan Sanction
        </p>
       
      </div>
      <div>
        <ul class="text-minParaFont space-y-6">
          <li>
            <span class="font-FourthHead my-4">What it Means:</span><br />
            The bank evaluates your income, credit score, and liabilities and gives
            you a loan sanction letter even before you finalize a property.
          </li>
          <li>
            <span class="font-FourthHead my-4">Validity:</span><br />
            Typically valid for
            <span class="font-FourthHead">3 to 6 months</span>.
          </li>
          <li>
            <span class="font-FourthHead my-4">Use Case:</span><br />
            Helps you negotiate better with sellers/builders and know your loan
            eligibility in advance.
          </li>
          <li>
            <span class="font-FourthHead my-4">Important:</span><br />
            Loan disbursal will happen only after the property is finalized and
            passes legal/technical checks.
          </li>
        </ul>
      </div>
    </div>
  </div>

  <div class="content-block px-16 pt-10 space-y-10">
    <!-- Loan Eligibility Table + Pie Chart -->
    <div>
      <p class="font-FourthHead text-minParaFont py-4">
        Estimated Loan Based on Income (No Property Yet):
      </p>
      <div class="flex flex-col md:flex-row gap-8 items-center">
        <!-- Pie Chart SVG -->
       
        <!-- Table -->
        <div class="flex-1">
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Monthly Income</th>
                <th class="p-2 text-left">Estimated Loan Amount</th>
                <th class="p-2 text-left">Remarks</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg">₹40,000</td>
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹18–22 lakhs</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Assuming 20-year term & low liabilities</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg">₹60,000</td>
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹30–35 lakhs</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Based on 40–50% EMI-to-income ratio</td
                >
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg">₹90,000</td>
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >₹45–55 lakhs</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg"
                  >Depends on credit score & term</td
                >
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Tips Section -->
    <div class="bg-btnBg p-4">
      <div class="bg-[#ffffbf] p-[2rem] space-y-3">
        <p class="font-FourthHead text-minSubHead">💡 Tips Before Applying</p>
        <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
          <li>
            Ask for a pre-approved sanction letter if property is not
            finalized yet.
          </li>
          <li>
            Keep your income documents and credit history clean — it decides
            your limit.
          </li>
          <li>Use the sanction to shortlist properties within your range.</li>
          <li>
            Property documents & valuation are mandatory before disbursal.
          </li>
        </ul>
      </div>
    </div>
  </div>
</div>
    <!-- Family as Co-Applicant -->
    <div>
      <div
        class="content-block px-16 space-y-6 pt-14"
        data-title="Family as Co-Applicant"
      >
        <h2 class="font-FourthHead text-mobHeadFont">
          Family as Co-Applicants <br />
          <span class="text-minSubHead">
            Why Banks Prefer Family as Co-Applicants
          </span>
          <div class="w-full h-1 bg-btnBg mb-4"></div>
        </h2>

        <p class="font-Paragraph text-minParaFont">
          In India, when applying for a joint home loan, banks give significant
          weight to the <strong>relationship between applicants</strong>. They
          prioritize co-applicants who are
          <strong>legally and emotionally invested</strong> in the property and the
          repayment journey. This ensures long-term accountability.
        </p>

        <div class="grid grid-cols-2 pt-10">
          <div class="bg-[#ffffbf] p-2">
            <p class="font-FourthHead text-minParaFont py-5">
              Commonly Allowed Co-Applicants:
            </p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-1"
            >
              <li>Husband and wife</li>
              <li>Father and son</li>
              <li>Mother and son</li>
              <li>Brothers (if unmarried and staying together)</li>
              <li>Parent and unmarried daughter (with restrictions)</li>
            </ul>
            <div class="flex items-end pt-2">
              <img
                src="/homeLoanPdf/Co-applicant_allowed.png"
                class="w-full h-[300px]"
              />
            </div>
          </div>

          <div class="bg-btnBg p-2">
            <p class="font-FourthHead text-minParaFont py-5">
              Generally Not Allowed:
            </p>
            <ul
              class="list-disc pl-5 font-Paragraph text-minParaFont space-y-1"
            >
              <li>Friends, cousins, or distant relatives</li>
              <li>
                Married sisters or their spouses (unless owning the property
                together)
              </li>
              <li>In-laws without shared legal title</li>
              <li>Business partners unless linked by blood/marriage</li>
            </ul>
            <div class="flex items-end pt-8">
              <img
                src="/homeLoanPdf/Co-applicant_not-allowed.png"
                class="w-full h-[300px]"
              />
            </div>
          </div>
        </div>
      </div>
      <div class="content-block space-y-6 pt-14 px-16">
        <p class="font-FourthHead text-minSubHead">
          Why So Restrictive? – The Bank’s Perspective
        </p>
        <ul class=" font-Paragraph text-minParaFont space-y-2">
          <li class="flex items-center border-b">
            <p>
              <span class="font-FourthHead">Repayment Risk:</span>
              If co-applicants are not legally or emotionally bound (like distant
              relatives or married sisters),
              <img
                src="/homeLoanPdf/Repayment-risk.png"
                style="float: right; margin-left: 12px; width: 20%;"
              />
              their long-term repayment intention is unclear or weak. If conflict
              arises, one may step back — leaving the others and the bank exposed.
            </p>
          </li>
          <li class="flex items-center border-b">
            <p>
              <span class="font-FourthHead">Property Ownership Conflict:</span>
              A home loan is usually granted only when all co-applicants are also
              co-owners of the property.
              <img
                src="/homeLoanPdf/Property-ownership-conflict.png"
                style="float: right; margin-left: 12px; width: 20%;"
              /> In the case of a married sister, if she is not a co-owner, her husband
              may have rights or influence over the property later — especially if
              legal disputes arise — and he is not a party to the loan.
            </p>
          </li>
          <li class="flex items-center border-b">
            <p>
              <span class="font-FourthHead">Inheritance & Ownership Risks:</span
              >
              In blood relationships, there is a presumption of joint inheritance
              or natural succession. But when married women (especially sisters)
              <img
                src="/homeLoanPdf/Inheritance_ownership.png"
                style="float: right; margin-left: 12px; width: 20%;"
              />
              are involved without proper title backing, their independent family’s
              stake (in-laws, spouse) becomes a risk factor from the bank’s legal
              perspective.
            </p>
          </li>
        </ul>
        <div class=" pt-14 space-y-6">
          <!-- Real-World Scenarios -->
          <p class="font-FourthHead text-minSubHead">
            Real-World Bank Scenarios
          </p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-3">
            <li>
              <strong>Married Sister Not Allowed:</strong> Even if she’s financially
              sound, unless she is a co-owner of the property and her husband is
              also made party to the agreement, banks reject such loans citing unclear
              repayment responsibility.
            </li>
            <li>
              <strong>Spouse Always Preferred:</strong> Spouse is the most accepted
              co-applicant due to shared household and mutual legal liability. Even
              if one spouse doesn’t have income, they can be added for ownership
              purposes.
            </li>
            <li>
              <strong>Co-Borrowers Must Be Co-Owners:</strong> In most home loan
              structures, every co-borrower must be a co-owner in the sale deed to
              avoid tax and legal complications.
            </li>
          </ul>
        </div>
      </div>

      <div class="content-block space-y-20 pt-14 px-16">
        <div class="">
          <!-- Best Practices Table -->
          <p class="font-FourthHead text-minSubHead">
            Best Practices for Home Loan Co-Applications
          </p>
          <table class="w-full font-Paragraph text-minParaFont">
            <thead class="bg-btnBg">
              <tr>
                <th class="p-2 text-left">Guideline</th>
                <th class="p-2 text-left">Why It Matters</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Apply with close blood relatives or spouse</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                  Ensures repayment is backed by shared legal/financial
                  responsibility
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >All co-applicants should be co-owners</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                  Protects everyone’s legal interest in the property
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg"
                  >Avoid co-applicants without property rights</td
                >
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                  Banks won’t accept their liability if they don’t benefit from
                  ownership
                </td>
              </tr>
              <tr>
                <td class="bg-[#ffffbf] px-3 py-2 border-t border-btnBg">
                  Married daughters/sisters must include spouse (if applicable)
                </td>
                <td class="font-Paragraph px-3 py-2 border-t border-btnBg">
                  Ensures family unit’s long-term interest is aligned with
                  repayment
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="space-y-4">
          <p class="font-FourthHead text-minSubHead">
            Example Case – Why Banks Deny Married Sister
          </p>
          <p class="font-Paragraph text-minParaFont">
            <strong>Scenario:</strong> Rajiv and his married sister Pooja apply for
            a home loan. Pooja isn’t listed on the property, and her husband isn’t
            part of the deal.
          </p>
          <p class="font-FourthHead text-minParaFont">Bank’s Viewpoint:</p>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>No legal obligation from Pooja’s spouse</li>
            <li>Risk that she may move out or deprioritize repayment</li>
            <li>
              Inheritance or dispute claims in future may arise from her marital
              family
            </li>
            <li class="bg-[#ffffbf] py-2 rounded-md">
              Hence, the loan is <strong
                >rejected on relationship/involvement mismatch grounds</strong
              >
            </li>
          </ul>
        </div>

        <div class="bg-btnBg p-4 mt-20">
          <div class="bg-[#ffffbf] p-[2rem] space-y-3">
            <p class="font-FourthHead text-minSubHead">💡 Conclusion</p>
            <p class="font-Paragraph text-minParaFont">
              <strong
                >“Strong relationships create strong loan profiles.”</strong
              >
            </p>
            <p class="font-Paragraph text-minParaFont">
              Banks prefer co-applicants with direct family ties, shared
              property ownership, and clear liability to ensure repayment
              security. When planning a joint home loan, align <span
                class="font-FourthHead"
              >
                repayment, ownership, and relationship strength.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- How Home Loans Are Sanctioned -->
    <div class="">
      <div
        class="flex flex-col content-block px-16 pt-20"
        data-title="How Home Loans Are Sanctioned"
      >
        <h2 class="font-FourthHead text-headFont">
          How Home Loans Are Sanctioned <br />
          <span class="text-minSubHead"
            >Insider’s Guide: Credit Manager’s Checklist
          </span>
        </h2>
        <div class="w-full h-1 bg-btnBg my-4"></div>
        <p class="mb-4 font-Paragraph text-subParaFont">
          Most homebuyers assume loan eligibility depends only on salary or
          ITRs. But in reality, banks evaluate multiple parameters: income
          stability, credit history, property legality, builder credentials, and
          repayment capacity. This framework helps both salaried and
          self-employed buyers navigate approvals faster.
        </p>
        <div class=" pt-10 space-y-10">
          <div class=" flex flex-col">
            <p class="font-FourthHead text-minSubHead">
              1. FOIR-Based Assessment (Fixed Obligations to Income Ratio)
            </p>

            <p class="font-Paragraph text-minParaFont my-4">
              Approach: Evaluates EMI affordability based on net monthly income
              and current obligations.
            </p>
            <ul class="space-y-3 font-FourthHead text-minParaFont">
              <li>
                Formula: <br /> <br />
                <span class="bg-[#ffffbf] font-Paragraph"
                  >FOIR = (Existing EMIs + Proposed EMI) ÷ Net Monthly Income
                  FOIR Range Allowed: 40%–60% (varies by bank)</span
                >
              </li>
              <li>
                Used For: <br />
                <span class="font-Paragraph">
                  All home loan types (salaried & business income)
                </span>
              </li>
              <li>
                Advantages: <br />
                <span class="font-Paragraph">
                  Reflects true EMI capacity; adjusts for co-applicants too.
                </span>
              </li>
              <li>
                Watch-out: <br />
                <span class="font-Paragraph">
                  Banking trail must justify claimed income.
                </span>
              </li>
            </ul>
          </div>

          <div class=" flex flex-col">
            <p class="font-FourthHead text-minSubHead">
              2. Bank Account & Salary Credit Validation
            </p>

            <p class="font-Paragraph text-minParaFont my-4 bg-[#ffffbf]">
              Approach: Verifies regular salary or business income via bank
              statements.
            </p>
            <ul class="space-y-4 font-FourthHead text-minParaFont">
              <li>
                Typical Requirements:<br /> <br />
                <span class=" font-Paragraph">
                  6 months’ salary slips (salaried)
                </span><br />
                <span class=" font-Paragraph">
                  Last 12 months bank statements (self-employed)
                </span><br />
              </li>
              <li>
                Used For:<br />
                <span class="font-Paragraph">
                  EMI calculation & repayment capacity
                </span>
              </li>
              <li>
                Watch-out:<br />
                <span class="font-Paragraph">
                  Cash deposits or inconsistent salary credits raise red flags.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="content-block px-16 pt-10 space-y-20">
        <div class=" flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            3. Property Value & LTV (Loan to Value Ratio)
          </p>

          <p class="font-Paragraph text-minParaFont my-4">
            Approach: Bank calculates maximum loan based on circle rate, market
            value, and approved valuation.
          </p>
          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Formula: <br /> <br />
              <span class="bg-[#ffffbf] font-Paragraph"
                >LTV = (Loan Sanctioned ÷ Property Value) × 100 LTV Limit:
                75%–90%</span
              >
            </li>
            <li>
              Used For:
              <br />
              <span class="font-Paragraph">
                New/resale residential properties
              </span>
            </li>
            <li>
              Advantages: <br />
              <span class="font-Paragraph">
                Banks use lowest of sale deed, valuation, or circle rate.
              </span>
            </li>
            <li>
              Watch-out: <br />
              <span class="font-Paragraph">
                Gap between market value and registry value must be funded by
                borrower as down payment.
              </span>
            </li>
          </ul>
        </div>

        <div class=" flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            4. Credit Score + Repayment History
          </p>

          <p class="font-Paragraph text-minParaFont my-4">
            Approach: CIBIL score and repayment consistency form trust score for
            sanctioning.
          </p>
          <ul class="space-y-3 font-FourthHead text-minParaFont">
            <li>
              Rule: <br /> <br />
              <span class="bg-[#ffffbf] font-Paragraph"
                >Score above 700 + No defaults = Faster & higher eligibility
              </span>
            </li>
            <li>
              Used For: <br />

              <span class="font-Paragraph">
                All banks and NBFCs, especially for top-up & balance transfers
              </span>
            </li>
            <li>
              Advantages: <br />
              <span class="font-Paragraph">
                Good track record often waives some documentation.
              </span>
            </li>
            <li>
              Watch-out: <br />
              <span class="font-Paragraph">
                Score doesn’t override income or property issues.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class="content-block px-16 pt-10 space-y-20">
        <div class=" flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            5. Builder / Project Risk Evaluation
          </p>

          <p class="font-Paragraph text-minParaFont my-4 bg-[#ffffbf]">
            Approach: Lenders check if project is RERA-approved and legally
            clear.
          </p>
          <ul class="space-y-4 font-FourthHead text-minParaFont">
            <li>
              Considerations: <br /> <br />
              <span class=" font-Paragraph"> RERA certificate & number </span>
              <br />
              <span class=" font-Paragraph"> Approved building plan </span>
              <br />
              <span class=" font-Paragraph">
                Builder financials & past record
              </span>
            </li>

            <li>
              Used For:<br />
              <span class="font-Paragraph"> Under-construction projects </span>
            </li>

            <li>
              Advantages:<br />
              <span class="font-Paragraph">
                Pre-approved projects get faster disbursals.
              </span>
            </li>

            <li>
              Watch-out:<br />
              <span class="font-Paragraph">
                No-RERA = High risk. Banks may refuse or limit funding.
              </span>
            </li>
          </ul>
        </div>
        <div class=" flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            6. Documentation Strength
          </p>

          <p class="font-Paragraph text-minParaFont my-4 bg-[#ffffbf]">
            Approach: Ensures property title is clean, ownership is valid, and
            chain of sale is legal.
          </p>
          <ul class="space-y-4 font-FourthHead text-minParaFont">
            <li>
              Key Requirements:<br /> <br />
              <span class=" font-Paragraph">
                Registered Sale Deed (seller name must match)
              </span> <br />
              <span class=" font-Paragraph">
                Sale deed chain (history of transfers)
              </span> <br />

              <span class=" font-Paragraph">
                Authority approval (especially for rural/semi-urban)
              </span> <br />
              <span class=" font-Paragraph">
                Occupancy or Completion Certificate
              </span> <br />
              <span class=" font-Paragraph"> Encumbrance Certificate </span>
            </li>

            <li>
              Watch-out:<br />
              <span class="font-Paragraph">
                Missing signatures or map approvals can delay or derail the
                loan.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class="content-block px-16 pt-10 space-y-20">
        <div class=" flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            7.Co-Applicant & Family Income Inclusion
          </p>

          <p class="font-Paragraph text-minParaFont my-4">
            Approach: Combine income of spouse or parent to enhance loan
            eligibility.
          </p>
          <ul class="space-y-4 font-FourthHead text-minParaFont">
            <li>
              Formula:<br /> <br />
              <span class="bg-[#ffffbf] font-Paragraph">
                Total Net Income = Applicant + Co-applicant(s) income
              </span>
            </li>
            <li>
              Used For:<br />
              <span class="font-Paragraph"> Joint home loans </span>
            </li>
            <li>
              Advantages:<br />
              <span class="font-Paragraph">
                Boosts sanction amount without extra liabilities.
              </span>
            </li>
            <li>
              Watch-out:<br />
              <span class="font-Paragraph">
                All co-applicants must have stable income and clear credit
                history.
              </span>
            </li>
          </ul>
        </div>
        <div class=" flex flex-col">
          <p class="font-FourthHead text-minSubHead">
            8. Down Payment Gap Solutions
          </p>

          <p class="font-Paragraph text-minParaFont my-4 bg-[#ffffbf]">
            Scenario: Buyer is eligible but lacks 20% down payment.
          </p>
          <ul class="space-y-4 font-FourthHead text-minParaFont">
            <li>
              Bank Alternatives:<br /> <br />
              <span class=" font-Paragraph">
                Personal Loan (if FOIR allows)
              </span><br />
              <span class=" font-Paragraph">
                Top-up Loan (if another loan exists)
              </span><br />
              <span class=" font-Paragraph">
                LAP on other property (only select banks allow)
              </span><br />
              <span class=" font-Paragraph">
                Gift from family (proof required)
              </span><br />
            </li>
            <li>
              Watch-out:<br />
              <span class="font-Paragraph">
                Using same property as collateral for LAP + Home Loan is rarely
                permitted.
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div class=" content-block px-16 pt-10"></div>

      <div class=" content-block px-16 pt-10">
        <div class="bg-btnBg p-4">
          <!-- <h2 class="font-FourthHead text-minParaFont mb-2">Conclusion</h2>
              <p class="font-FifthHead text-minParaFont mb-2">
                Every bank checks different things before giving a loan, so their rules and calculations may be a little different. <br>
               <span class="font-Paragraph">For example, </span>  {$applicationData.selectedBank.BankName}
                looks at how stable your income is, how easily you can repay the loan, and if the loan amount is right for you.
              </p> -->
          <div class="bg-[#ffffbf] p-5 space-y-5">
            <p class="font-FourthHead text-minSubHead flex items-center gap-2">
              How Banks Decide Which Model to Use?
            </p>

            <table class="font-FourthHead text-minParaFont w-full">
              <thead class="bg-btnBg">
                <tr>
                  <th class="p-2">Bank Type</th>
                  <th class="p-2">Preferred Model(s)</th>
                </tr>
              </thead>
              <tbody class="">
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">PSU Banks </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    ITR-based, Turnover-based, FOIR</td
                  >
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">Private Banks </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    ITR + GST + Banking (combo model), FOIR</td
                  >
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12"
                    >NBFCs (Traditional)
                  </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    GST turnover or ITR-based</td
                  >
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">NBFCs (Fintech) </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    Banking-based, GST-based, Surrogate models
                  </td>
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">Digital Lenders </td>
                  <td class=" font-Paragraph px-4 h-12 py-4"
                    >Credit score + bank statements, app behavior</td
                  >
                </tr>
              </tbody>
            </table>

            <p class="font-FourthHead text-minSubHead flex items-center gap-2">
              Final Summary: What You Should Know
            </p>

            <table class="font-FourthHead text-minParaFont w-full">
              <thead class="bg-btnBg">
                <tr>
                  <th class="p-2">Model </th>
                  <th class="p-2">Best Suited For</th>
                </tr>
              </thead>
              <tbody class="">
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">PSU Banks </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    ITR-based, Turnover-based, FOIR</td
                  >
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">Private Banks </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    ITR + GST + Banking (combo model), FOIR</td
                  >
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12"
                    >NBFCs (Traditional)
                  </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    GST turnover or ITR-based</td
                  >
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">NBFCs (Fintech) </td>
                  <td class=" font-Paragraph px-4 h-12 py-4">
                    Banking-based, GST-based, Surrogate models
                  </td>
                </tr>
                <tr class="bg-white border-t border-btnBg text-minParaFont">
                  <td class="font-FourthHead px-3 h-12">Digital Lenders </td>
                  <td class=" font-Paragraph px-4 h-12 py-4"
                    >Credit score + bank statements, app behavior</td
                  >
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="flex flex-col pt-2 text-minParaFont">
      <p class="font-FourthHead">KEEP IN MIND:</p>
      <ul class="font-Paragraph list-disc pl-4">
        <li>
          The interest rate shown is an indicative estimate, based on current
          lending trends and typical borrower profiles.
        </li>
        <li>
          Your final rate and sanctioned amount may differ slightly (2–5%) <sup
            ><span class="text-green-500">+</span><span class="text-dangerColor"
              >-</span
            ></sup
          > depending on factors like your credit score and eligibility at the time
          of disbursement.
        </li>
      </ul>
    </div>

    <!-- Insider Loan Advice  -->
    <div
      class="content-block bg-white relative overflow-hidden px-16 pt-20 h-[1122px]"
      data-title="Insider Loan Advice"
    >
      <div class="flex flex-col h-[80%] justify-between">
        <div class="flex flex-col">
          <h2 class="font-FourthHead text-headFont">Insider Loan Advice</h2>
          <div class="w-full h-1 bg-btnBg my-4"></div>
          <ul class="flex flex-col gap-[3rem]">
            <div
              class="font-FourthHead text-subParaFont pt-4 flex flex-col gap-1"
            >
              <div class="flex items-start gap-2">
                <img src="/pngs/RM.png" alt="pngs-RM" class="h-[2.4rem]" />
                <li>Optional Add-Ons Offered by Lenders</li>
              </div>

              <ul class="font-Paragraph text-minParaFont pl-[3rem] space-y-1">
                <li>i. Life Insurance</li>
                <li>ii. Health Insurance</li>
              </ul>
            </div>

            <div class="font-FourthHead text-subParaFont flex flex-col gap-1">
              <div class="flex items-start gap-2">
                <img src="/pngs/fun.png" alt="pngs-fun" class="h-[2.4rem]" />
                <li>How we Helps You Make Smart Loan Choices</li>
              </div>

              <ul
                class="font-Paragraph text-minParaFont pl-[3rem] space-y-[1rem] pb-[2rem]"
              >
                <li>
                  When Rohan applied for a personal loan, he was offered several
                  add-ons—some useful, others unnecessary. Unsure of what was
                  required, he turned to <strong>DigitalDSA</strong> .
                </li>
                <li>
                  Our team <strong
                    >clearly explained which services were optional</strong
                  >
                  and helped him
                  <strong>confidently decline what he didn’t need</strong> , without
                  affecting his loan approval.
                </li>
                <li>
                  We also supported him in communicating with the lender,
                  ensuring a <strong>smooth, stress-free experience</strong> with
                  no hidden pressure, just informed decisions.
                </li>
              </ul>
            </div>
          </ul>
        </div>

        <div class="bg-btnBg">
          <div class="p-[3rem]">
            <div class="flex items-center gap-[2rem] bg-[#ffffbf] p-4">
              <img src="/pngs/bulb.png" alt="bulb-icon" class="h-[4rem]" />
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont">
                  Want to Get the Best Loan Terms Without Pressure?
                  <span class="font-Paragraph text-minParaFont">
                    Let our experts assist you at every step.</span
                  >
                </p>

                <p class="ffont-Paragraph text-minParaFont">
                  <span class="font-FourthHead">
                    Book a Free Appointment-
                    <a
                      class="text-linkColor underline underline-offset-4 font-Paragraph"
                      href="https://digitaldsa.com/appointment"
                      >www.digitaldsa.com/appointment</a
                    >
                  </span> with DigitalDSA today – it's quick, personalized, and focused
                  on your best interest.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fill Business Loan Application Yourself -->
    <div
      class="content-block px-16 space-y-6 pt-14"
      data-title="Fill your application your self"
    >
      <h2 class="font-FourthHead text-mobHeadFont">
        Fill Your Application Yourself
        <div class="w-full h-1 bg-btnBg my-4"></div>
      </h2>

      <p class="font-Paragraph text-minParaFont">
        When applying for a <strong>Home Loan</strong>, it's crucial that you or
        a co-applicant personally fill in the core details. Mistakes here can
        delay processing or even lead to rejection.
      </p>

      <ul class="list-decimal pl-5 space-y-2 font-Paragraph text-minParaFont">
        <li>Applicant’s Full Name (as per PAN/Aadhaar)</li>
        <li>Permanent & Current Residential Address</li>
        <li>Loan Amount & Property Details</li>
        <li>Employer Details & Monthly Income</li>
        <li>Co-applicant/Guarantor Information (if any)</li>
        <li>
          Review all terms, declarations, and authorization clauses before
          signing
        </li>
      </ul>

      <p class="font-Paragraph text-minParaFont">
        While loan agents or bank staff may guide you through documentation, <strong
          >these key inputs must be entered by the applicant</strong
        > or an authorized co-borrower to ensure correctness and future accountability.
      </p>

      <!-- Why It Matters -->
      <div class="space-y-2 pt-6">
        <div class="flex items-center gap-2">
          <img src="/icons/circle-check.svg" alt="icon-check" class="h-5" />
          <p class="font-FourthHead text-minSubHead">Why It Matters:</p>
        </div>
        <p class="font-Paragraph text-minParaFont">
          Errors in your name, address, PAN, or employment details can lead to
          failed verifications with CIBIL, income tax, or property registry
          systems — <strong>causing sanction delays or rejection</strong>.
        </p>
      </div>

      <!-- Real-Life Example -->
      <div class="space-y-2 pt-4">
        <div class="flex items-center gap-2">
          <img
            src="/icons/financialProfile.svg"
            alt="financial-profile"
            class="h-7"
          />
          <p class="font-FourthHead text-minParaFont">Real-Life Example:</p>
        </div>
        <p class="font-Paragraph text-minParaFont">
          A salaried professional’s home loan was delayed because the address
          mentioned on the application didn’t match the one linked to his
          Aadhaar and salary slips. This mismatch triggered additional
          verification and pushed back disbursal by 10 days.
        </p>
      </div>

      <!-- Important Tips -->
      <div class="bg-btnBg p-4 mt-20">
        <div class="bg-[#ffffbf] p-[2rem] space-y-3">
          <div class="flex items-center gap-2">
            <img src="/icons/bulb.svg" alt="bulb-icon" class="h-5" />
            <p class="font-FourthHead text-minSubHead">Important Tip:</p>
          </div>
          <ul class="list-disc pl-5 font-Paragraph text-minParaFont space-y-2">
            <li>
              Double-check PAN, Aadhaar, address, and employment documents
              before submission
            </li>
            <li>
              Fill all income and loan detail sections completely—avoid blanks
            </li>
            <li>Clarify upfront if co-applicant or guarantor is needed</li>
            <li>
              Review loan tenure, interest rate, EMI, and foreclosure rules
            </li>
            <li>
              Request a signed or digital copy of your completed application for
              your records
            </li>
          </ul>
        </div>
      </div>

      <!-- Insurance for Business Loans -->
      <div class="">
        <div class="flex flex-col">
          <div
            class="content-block pt-20 px-16"
            data-title="Understand Insurance for Business Loans"
          >
            <h2 class=" font-FourthHead text-headFont">Understand Insurance</h2>
            <div class="w-full h-1 bg-btnBg my-4"></div>
            <p class="font-Paragraph text-subParaFont">
              When taking a business loan, banks or NBFCs often suggest
              purchasing an insurance policy along with it. This is not always
              mandatory. We help you understand the benefits, risks, and when it
              truly makes sense for your business and financial stability.
            </p>
            <div class="flex flex-col gap-4 pt-10">
              <div
                class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
              >
                <div class="flex items-center gap-3">
                  <img
                    src="/pngs/insurance.png"
                    alt="insurance"
                    class="h-[3rem]"
                  />
                  <h3>Why Banks Offer Insurance with Business Loans</h3>
                </div>
                <div class="w-full h-[2px] bg-btnBg"></div>
              </div>

              <div class="flex flex-col gap-4">
                <p class="font-Paragraph text-minParaFont">
                  For business loans, insurance is often positioned as a safety
                  net for both borrower and lender:
                </p>
                <ul
                  class="list-disc pl-4 space-y-2 font-Paragraph text-minParaFont"
                >
                  <li>
                    <span class="font-FourthHead">To protect the lender:</span> In
                    case of the borrower's death or business disruption, the insurance
                    can help recover dues.
                  </li>
                  <li>
                    <span class="font-FourthHead"
                      >To avoid burdening co-applicants or guarantors:</span
                    > The insurance ensures the liability doesn’t pass on unfairly.
                  </li>
                  <li>
                    <span class="font-FourthHead"
                      >To improve loan approval chances:</span
                    > Some lenders prefer borrowers with coverage as it reduces default
                    risk.
                  </li>
                </ul>
                <p class="font-Paragraph text-minParaFont">
                  However, <span class="font-FourthHead"
                    >this doesn't mean you should accept blindly.</span
                  > Understanding what the policy covers — and if it aligns with
                  your business structure — is key.
                </p>
              </div>
            </div>
          </div>

          <!-- Pros -->
          <div class="flex flex-col gap-4 content-block pt-20 px-16">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img src="/pngs/pros.png" alt="pros" class="h-[3.4rem]" />
                <h3>Pros of Taking Insurance from the Same Lender</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <table class="w-full">
              <thead class="bg-btnBg">
                <tr class="text-center font-FourthHead text-minParaFont">
                  <td class="p-2">Benefit</td>
                  <td class="p-2">Why It Matters</td>
                </tr>
              </thead>
              <tbody class="font-Paragraph text-minParaFont">
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >Faster Processing</td
                  >
                  <td class="text-start p-4"
                    >Insurance from the same lender speeds up disbursement,
                    especially for larger business loans.</td
                  >
                </tr>
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >Business Continuity Protection</td
                  >
                  <td class="text-start p-4"
                    >The insurance can cover EMI payments in case of temporary
                    business shutdowns or accidents.</td
                  >
                </tr>
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >Simplified Claim Process</td
                  >
                  <td class="text-start p-4"
                    >Lender can directly process claims without external
                    coordination.</td
                  >
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Cons -->
          <div class="flex flex-col gap-4 content-block pt-20 px-16">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img src="/pngs/cons.png" alt="cons" class="h-[2.6rem]" />
                <h3>Cons of Bank-Bundled Insurance</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <table class="w-full">
              <thead class="bg-btnBg">
                <tr class="text-center font-FourthHead text-subParaFont">
                  <td class="p-2">Concern</td>
                  <td class="p-2">Explanation</td>
                </tr>
              </thead>
              <tbody class="font-Paragraph text-minParaFont">
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >Higher Loan Amount</td
                  >
                  <td class="text-start p-4"
                    >The premium gets added to your loan — increasing both EMI
                    and total interest.</td
                  >
                </tr>
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >Unnecessary for Some</td
                  >
                  <td class="text-start p-4"
                    >If your business is asset-backed or already insured, this
                    could be a duplication.</td
                  >
                </tr>
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >Limited Flexibility</td
                  >
                  <td class="text-start p-4"
                    >These plans are not portable or usable beyond the loan
                    period.</td
                  >
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Already Insured? -->
          <div class="flex flex-col gap-4 content-block pt-20 px-16">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img
                  src="/pngs/financialProfile.png"
                  alt="financialProfile"
                  class="h-[2.6rem]"
                />
                <h3>Already Have Business Insurance or Keyman Cover?</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <div class="flex flex-col gap-4 font-Paragraph text-minParaFont">
              <p>
                If your business already has keyman insurance, asset insurance,
                or business continuity coverage — you may not need the bank's
                bundled plan.
              </p>
              <div class="bg-[#ffffbf] p-4">
                <p class="font-FourthHead">Example:</p>
                <p>
                  Mrs. Mehta’s company had a keyman insurance policy of ₹50
                  lakhs. When she applied for a ₹10 lakh business loan, the bank
                  offered a bundled insurance for ₹18,000. She shared her
                  existing policy — and the bank waived the new one.
                </p>
              </div>
            </div>
          </div>

          <!-- Third-Party Insurance -->
          <div class="flex flex-col gap-4 content-block pt-20 px-16">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img
                  src="/pngs/anotherBank.png"
                  alt="anotherBank"
                  class="h-[2rem]"
                />
                <h3>Using a Different Insurance Provider?</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <div class="font-Paragraph text-minParaFont flex flex-col gap-2">
              <p>You are free to use an external insurance provider. Ensure:</p>
              <ul class="list-disc pl-4">
                <li>Your lender accepts third-party coverage.</li>
                <li>
                  Policy clearly states it covers loan liabilities in case of
                  death or disability.
                </li>
                <li>Your nominee and co-applicant are aware of the process.</li>
              </ul>
            </div>
          </div>

          <!-- Expert Suggestion -->
          <div class="flex flex-col gap-4 content-block pt-20 px-16">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img
                  src="/pngs/expertSuggest.png"
                  alt="expertSuggest"
                  class="h-[3rem]"
                />
                <h3>Expert Suggestion — What Should You Do?</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg"></div>
            </div>
            <table class="w-full">
              <thead class="bg-btnBg">
                <tr class="text-center font-FourthHead text-minParaFont">
                  <td class="p-2">Scenario</td>
                  <td class="p-2">Recommendation</td>
                </tr>
              </thead>
              <tbody class="font-Paragraph text-minParaFont">
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >You have existing business insurance</td
                  >
                  <td class="text-start p-4"
                    >Submit proof and skip the bundled policy.</td
                  >
                </tr>
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >No insurance and loan is critical</td
                  >
                  <td class="text-start p-4"
                    >Consider the bundled plan — but review terms and check if
                    refundable.</td
                  >
                </tr>
                <tr class="border-b border-btnBg">
                  <td class="bg-[#ffffbf] p-4 font-FourthHead"
                    >You want flexibility & better pricing</td
                  >
                  <td class="text-start p-4"
                    >Explore independent business or keyman plans from leading
                    insurers.</td
                  >
                </tr>
              </tbody>
            </table>
            <p class="font-Paragraph text-minParaFont">
              Still unsure? Book a consult at <a
                class="underline underline-offset-4"
                href="https://digitaldsa.com/appointment"
                >https://digitaldsa.com/appointment</a
              > for personalized advice.
            </p>
          </div>

          <!-- Final Thought -->
          <div class="content-block pt-10 px-16">
            <div
              class="bg-[#ffffbf] p-4 font-Paragraph text-minParaFont flex gap-[2rem] items-start"
            >
              <img src="/pngs/purpose.png" alt="purpose" class="h-[2rem]" />
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minSubHead">Final Thought</p>
                <p>
                  Insurance with a business loan can be useful — but only when
                  it adds real value. Don’t pay extra unless it serves a genuine
                  risk-management purpose.
                </p>
                <ul class="pl-4 list-disc">
                  <li>
                    If your business is already insured — you're well covered.
                  </li>
                  <li>
                    If not, a bundled plan can be a safety net — if priced and
                    structured well.
                  </li>
                </ul>
                <p>Make the decision based on strategy — not pressure.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- why choose us  -->
      <div class="">
        <div class="flex flex-col">
          <div
            class="flex flex-col content-block px-16 pt-20"
            data-title="Why choose us"
          >
            <h2 class="font-FourthHead text-headFont">
              Why Choose Digital DSA ?
            </h2>
            <div class="w-full h-1 bg-btnBg my-4"></div>
            <p class="font-Paragraph text-subParaFont">
              At Digital DSA, we believe that applying for a loan should be
              easy, personal, and stress-free. That’s why we combine powerful
              digital tools with human guidance to help you find the right loan,
              from the right lender, at the right time.
            </p>
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1 py-8"
            ></div>
            <!-- benefits  -->
            <div class="flex flex-col gap-4">
              <div
                class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
              >
                <div class="flex items-center gap-3">
                  <img
                    src="/pngs/benefits.png"
                    alt="benefits"
                    class="h-[2.4rem]"
                  />
                  <h3>Key Benefits of Choosing Digital DSA</h3>
                </div>
                <div class="w-full h-[2px] bg-btnBg my-4"></div>
              </div>
              <!-- table  -->
              <table class="w-full">
                <thead class="bg-btnBg">
                  <tr class="text-center font-FourthHead text-minParaFont">
                    <td class="p-2">Benefit</td>
                    <td class="p-2">Description</td>
                  </tr>
                </thead>
                <tbody class="font-Paragraph text-minParaFont">
                  <tr class="border-b border-btnBg">
                    <td class="bg-[#ffffbf] p-4 font-FourthHead">
                      Personalized Attention
                    </td>
                    <td class="text-start p-4"
                      >Every customer gets city-specific expert support, not
                      just a generic reply.</td
                    >
                  </tr>
                  <tr class="border-b border-btnBg">
                    <td class="bg-[#ffffbf] p-4 font-FourthHead">
                      Better Approval Chances</td
                    >
                    <td class="text-start p-4"
                      >We guide you to apply only where you’re truly eligible —
                      saving time and improving results.</td
                    >
                  </tr>
                  <tr class="border-b border-btnBg">
                    <td class="bg-[#ffffbf] p-4 font-FourthHead"
                      >Faster Disbursal</td
                    >
                    <td class="text-start p-4"
                      >Your R.M. coordinates directly with the bank to speed up
                      the process.</td
                    >
                  </tr>
                  <tr class="border-b border-btnBg">
                    <td class="bg-[#ffffbf] p-4 font-FourthHead"
                      >Transparency Guaranteed</td
                    >
                    <td class="text-start p-4"
                      >No hidden terms, no fake promises — everything is
                      explained upfront.</td
                    >
                  </tr>
                  <tr class="border-b border-btnBg">
                    <td class="bg-[#ffffbf] p-4 font-FourthHead"
                      >Digital Convenience</td
                    >
                    <td class="text-start p-4"
                      >You can apply, track, and communicate online. No need to
                      visit branches.</td
                    >
                  </tr>
                  <tr class="border-b border-btnBg">
                    <td class="bg-[#ffffbf] p-4 font-FourthHead"
                      >Secure Process</td
                    >
                    <td class="text-start p-4"
                      >Your data is encrypted and used only with your consent
                      for shortlisted lenders.</td
                    >
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- limitations  -->
          <div class="flex flex-col gap-4 content-block px-16 pt-16">
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img src="/pngs/eye.png" alt="eye" class="h-[2.4rem]" />
                <h3>Limitations You Should Know (We’re Transparent)</h3>
              </div>
              <div class="w-full h-[2px] bg-btnBg my-4"></div>
            </div>
            <!-- table  -->
            <table class="w-full">
              <thead class="bg-dangerColor text-white">
                <tr class="text-center font-FourthHead text-minParaFont">
                  <td class="p-2">Limitation</td>
                  <td class="p-2">Description</td>
                </tr>
              </thead>
              <tbody class="font-Paragraph text-minParaFont">
                <tr class="border-b border-dangerColor">
                  <td class="bg-[#FAC7C7] p-4 font-FourthHead">
                    No Control Over Bank Policies
                  </td>
                  <td class="text-start p-4"
                    >Final approval and disbursal are always subject to the
                    lender’s terms and internal checks.</td
                  >
                </tr>
                <tr class="border-b border-dangerColor">
                  <td class="bg-[#FAC7C7] p-4 font-FourthHead">
                    Credit Score Dependent</td
                  >
                  <td class="text-start p-4"
                    >We can guide you, but if your credit score is low, loan
                    options may be limited or come with higher interest.</td
                  >
                </tr>
                <tr class="border-b border-dangerColor">
                  <td class="bg-[#FAC7C7] p-4 font-FourthHead"
                    >Non-Guaranteed Approvals</td
                  >
                  <td class="text-start p-4"
                    >We improve your chances, but approvals still depend on
                    lender verification.</td
                  >
                </tr>
                <tr class="border-b border-dangerColor">
                  <td class="bg-[#FAC7C7] p-4 font-FourthHead"
                    >Limited Free Revisions</td
                  >
                  <td class="text-start p-4"
                    >Any custom changes or follow-ups beyond the included
                    service scope may take extra time or resources.</td
                  >
                </tr>
              </tbody>
            </table>
          </div>

          <div
            class="flex flex-col gap-4 font-Paragraph text-subParaFont content-block px-16 pt-20"
          >
            <div
              class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
            >
              <div class="flex items-center gap-3">
                <img src="/pngs/partner.png" alt="partner" class="h-[2.4rem]" />
                <h3>Our Promise</h3>
              </div>
              <div class="w-full h-[2px] my-4 bg-btnBg"></div>
            </div>

            <p class="font-Paragraph text-subParaFont">
              At Digital DSA, we believe transparency is the foundation of
              trust. We guide you through loan options with clarity — no
              pressure, no jargon. Whether it's your first loan or your fifth,
              our goal is to simplify the process and support you from start to
              successful closure.
            </p>

            <div class="bg-[#ffffbf] p-[2rem]">
              <p class="font-FourthHead text-subParaFont">
                Because you don’t just need suggestions — you need a partner who
                understands your journey.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Feedback -->
      <div class="content-block px-16 pt-20" data-title="FeedBack">
        <div class="flex flex-col">
          <div class="flex flex-col">
            <h2 class="font-FourthHead text-headFont">
              We Value Your Feedback
            </h2>
            <div class="w-full h-1 bg-btnBg my-4"></div>
          </div>
          <div class="flex flex-col gap-[3rem]">
            <p class="font-Paragraph text-subParaFont">
              At Digital DSA, we are committed to delivering personalized and
              precise solutions that meet your unique needs. To continuously
              enhance the quality of our service, we invite you to share your
              feedback on this report.
            </p>

            <div class="flex flex-col gap-[3rem]">
              <div class="flex flex-col gap-4">
                <div
                  class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
                >
                  <div class="flex items-center gap-3">
                    <img src="/pngs/msg.png" alt="msg" class="h-[2.5rem]" />
                    <h3>Share Your Thoughts</h3>
                  </div>
                  <div class="w-full h-[2px] bg-btnBg"></div>
                </div>
                <p class="font-Paragraph text-subParaFont">
                  Your feedback is important to us. Please visit your dedicated
                  feedback page to provide your thoughts and suggestions:
                </p>
                <a
                  class="font-Paragraph text-subParaFont underline underline-offset-4 flex items-center gap-1"
                  href="https://digitaldsa.com/complaint-compliment"
                  ><img src="/pngs/link.png" alt="link-icon" class="h-4" /> https://digitaldsa.com/complaint-compliment</a
                >
              </div>

              <div class="flex flex-col gap-4">
                <div
                  class="text-[#e07c4b] w-full font-Paragraph text-miniSubHead flex flex-col gap-1"
                >
                  <div class="flex items-center gap-3">
                    <img src="/pngs/help.png" alt="help" class="h-[2.5rem]" />
                    <h3>Help Us Improve</h3>
                  </div>
                  <div class="w-full h-[2px] bg-btnBg"></div>
                </div>
                <p class="font-Paragraph text-subParaFont">
                  We're always looking to improve. If you have suggestions on
                  how we can enhance your experience or add new features, <span
                    class="font-FourthHead">we'd love to hear from you.</span
                  >
                </p>
              </div>

              <div
                class="bg-[#ffffbf] p-[3rem] flex flex-col justify-center items-center gap-2 text-center font-Paragraph text-subParaFont"
              >
                <img src="/pngs/heart.png" alt="heart-icon" class="h-[2rem]" />
                <p>
                  Thank you for choosing <span class="font-FourthHead"
                    >Digital DSA</span
                  >. We appreciate your trust and are here to assist you at
                  every step.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!--  Annexure-1-->
      <div
        class="content-block h-[1120px] pt-20"
        data-title="Annexure-1 attach"
      >
        <div id="special-section" class="relative">
          <img
            src="/images/insurance-template.png"
            alt="images-insurance-template"
            class=""
          />
          <p class="font-FourthHead text-subParaFont absolute right-0 -top-10">
            Annexure-1
          </p>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  @media print {
    .no-print {
      display: none !important;
    }
  }
  #print-section {
    width: 794px; /* A4 width at 96 DPI */
    background: white;
  }

  .content-block {
    /* Optional: prevent breaking within blocks */
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .page-break {
    page-break-before: always;
    break-before: page;
  }
  :global(.pdf-page) {
    position: relative;
    height: 1121px;
    overflow: hidden;
    box-sizing: border-box;
    padding-bottom: 40px;
  }
  :global(.pdf-watermark) {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 200px; /* Adjust size as needed */
    opacity: 0.05; /* Light transparent effect */
    pointer-events: none; /* Don’t interfere with other content */
    z-index: 10; /* Stay behind text */
  }

  :global(.blank-page) {
    background-color: white;
    min-height: 1000px; /* adjust to PAGE_HEIGHT if needed */
  }

  :global(.index-page) {
    padding: 40px;

    color: #333;
  }

  :global(.index-heading) {
    font-size: 28px;
    margin-bottom: 30px;
    text-align: center;
    color: #ffcc00;
  }

  :global(.index-container) {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  :global(.index-item) {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ffcc00;
    padding: 5px 0;
  }

  :global(.main-title) {
    font-weight: bold;
    font-size: 16px;
    color: #222;
  }

  :global(.sub-title) {
    font-size: 12px;
    padding-left: 20px;
  }

  :global(.index-text) {
    flex: 1;
    @apply font-FourthHead text-subParaFont;
  }

  :global(.index-page-number) {
    min-width: 80px;
    @apply font-FourthHead text-subParaFont;
    text-align: right;
  }

  :global(.index-dots)::before {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    color: #aaa;
  }

  :global(.pdf-footer) {
    position: absolute;
    bottom: 10px;
    right: 10px;
    font-size: 12px;
    color: #555;
  }
  @media print {
    .page-break {
      page-break-before: always;
    }
  }
</style>
