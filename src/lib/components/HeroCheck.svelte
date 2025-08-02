<script>
  import BlogCard from "./BlogCard.svelte";
  import Button from "./Button.svelte";
  import { slide } from "svelte/transition";
  import CounterBanner from "./CounterBanner.svelte";
  import CompaniesBanner from "./CompaniesBanner.svelte";
  import MobileBanksCarousel from "./MobileBanksCarousel.svelte";
  import { onMount } from "svelte";
  import Tooltip from "./Tooltip.svelte";
  import VerticalBlog from "./VerticalBlog.svelte";
  import ButtonBanner from "./ButtonBanner.svelte";
  import Testimonials from "./Testimonials.svelte";
  import { goto } from "$app/navigation";
  import HeroCard from "./HeroCard.svelte";
  import AdvanceCalculator from "./AdvanceCalculator.svelte";

  const loansListItem = [
    {
      title: "Home Loans",
      icon: "/icons/home.svg",
      altName: "home-loan-icon",
      url: "home-loan",
      link: `/home-loan`,
      desc: "Compare top home loan options to finance your dream home, transfer an existing home loan for better interest rates, or explore top-up loans for additional funds.",
      actionBtn: [
        {
          btnName: `More about Home Loans`,
          link: `/home-loan`,
        },
      ],
    },

    {
      title: "Plot Loans",
      icon: "/icons/plotLoans.svg",
      altName: "plot-loan-icon",
      url: "plot-loan",
      link: `/plot-loan`,
      desc: "Find the best financing options for purchasing a residential or commercial plot, or explore construction loans to build your property as per your needs.",
      actionBtn: [
        {
          btnName: `More about Plot Loans`,
          link: `/plot-loan`,
        },
      ],
    },

    {
      title: "Loan Against Property",
      icon: "/icons/lap.svg",
      altName: "lap-icon",
      url: "lap",
      link: `/lap`,
      desc: "Leverage your residential, commercial, or industrial property to secure funds for business expansion, education, or personal financial needs.",
      actionBtn: [
        {
          btnName: `More about Loan Against Property`,
          link: `/lap`,
        },
      ],
    },

    {
      title: "Personal Loans",
      icon: "/icons/personalLoan.svg",
      altName: "personal-loan-icon",
      url: "personal-loan",
      link: `/personal-loan`,
      desc: "Explore flexible personal loan options for urgent financial needs, weddings, vacations, or any other personal expenses, without the need for collateral.",
      actionBtn: [
        {
          btnName: `More about Personal Loans`,
          link: `/personal-loan`,
        },
      ],
    },

    {
      title: "Business Loans",
      icon: "/icons/business.svg",
      altName: "business-loan-icon",
      url: "business-loan",
      link: `/business-loan`,
      desc: "Compare financing solutions for businesses, including working capital loans, term loans, and overdraft facilities to efficiently manage cash flow.",
      actionBtn: [
        {
          btnName: `More about Business Loans`,
          link: `/business-loan`,
        },
      ],
    },

    {
      title: "Professional Loans",
      icon: "/icons/professionalLoan.svg",
      altName: "professional-loan-icon",
      url: "professional-loan",
      link: `/professional-loan`,
      desc: "Tailored loan solutions for professionals like doctors, chartered accountants, and architects to grow their practice, purchase equipment, or manage expenses.",
      actionBtn: [
        {
          btnName: `More about Professional Loans`,
          link: `/professional-loan`,
        },
      ],
    },
  ];

  const listItem = [
    {
      title: "Secured loans",
      icon: "/icons/uniqueLink.svg",
      altName: "home-loan-icon",
      url: "home-loan",
      desc: " Get a new home loan to buy your dream house, transfer your existing home loan for better interest rates, or avail a top-up loan for extra financial support.",
      subList: [
        { name: "Home Loan", link: "/home-loan" },
        { name: "Plot Loan", link: "/plot-loan" },
        { name: "Loan Against Property", link: "/lap" },
      ],
    },
    {
      title: "Unsecured loans",
      icon: "/icons/unsecuredLoan.svg",
      altName: "unsecured-loan-icon",
      url: "plot-loan",
      desc: `Secure funding to purchase a residential or commercial plot, or opt for a construction loan to build your property as per your vision.`,
      subList: [
        { name: "Personal Loan", link: "/personal-loan" },
        {
          name: "Business Loan",
          link: "/business-loan",
        },
        {
          name: "Professional Loan",
          link: "/professional-loan",
        },
      ],
    },
    {
      title: "Our calculators",
      icon: "/icons/calc.svg",
      altName: "calc-icon",
      url: "lap",
      desc: ` Unlock the value of your residential, commercial, or industrial property by availing a loan for business expansion, education, or personal expenses.`,
      subList: [
        { name: "EMI Calculator", link: "/calculators/emi-calculator" },
        {
          name: "Eligibility Calculator",
          link: "/calculators/eligibility-calculator",
        },
        {
          name: "Affordability Calculator",
          link: "/calculators/affordability-calculator",
        },
        {
          name: "Balance Transfer Calculator",
          link: "/calculators/balance-transfer-calculator",
        },
        {
          name: "Stamp-duty Calculator",
          link: "/calculators/stamp-duty-calculator",
        },
      ],
    },
    {
      title: "Planners",
      icon: "/icons/mutualFund.svg",
      altName: "coin-icon",
      url: "business-loan",
      desc: `Expand your business with our customized financing options, including working capital loans, term loans, and overdraft facilities for managing cash flow.`,
      subList: [
        {
          name: "Part Payment Planner",
          link: "/planners/part-payment-planner",
        },
        {
          name: "Flexible EMI Planner",
          link: "/planners/flexible-emi-planner",
        },
        {
          name: "Part Payment & Flexible EMI Planner (Both)",
          link: "/planners/both",
        },
        {
          name: "Budget Planner",
          link: "/planners/budget-planner",
        },
      ],
    },
    {
      title: "Money map",
      icon: "/icons/coinStack.svg",
      altName: "coins-icon",
      url: "professional-loan",
      desc: `Specially designed loans for doctors, chartered accountants, and engineers to help grow their practice, purchase equipment, or meet professional expenses.`,

      subList: [
        {
          name: "How Long Will Your Savings Support You?",
          link: "/money-map/how-long-will-your-savings-support-you",
        },
        {
          name: "How Much to Save by Retirement?",
          link: "/money-map/how-much-to-save-by-retirement",
        },
        {
          name: "How Long Will it Take to Save?",
          link: "/money-map/how-long-will-it-take-to-save",
        },
        {
          name: "How Much Can I Save with regular Contributions?",
          link: "/money-map/how-much-can-i-save-with-regular-contributions",
        },
        {
          name: "How to reach your desired corpus?",
          link: "/money-map/how-to-reach-your-desired-corpus",
        },
      ],
    },
  ];

  const blogList = [
    {
      coverImg: "/images/indian-family-having-dinner-in-a-beautiful-home.jpg",
      altName: "Indian family enjoying dinner together at home",
      sourceName: "Freepik",
      originalSource:
        "https://www.freepik.com/free-photo/boyfriend-girlfriend-eating-waffles-together-home_21076266.htm",
      title: "Smart Cost of Living Strategies",
      paragraph:
        "Discover practical budgeting tips, savings strategies, and financial assistance options to manage daily expenses effectively. Get expert guidance to ease financial stress and maintain stability.",
      linkName: "Explore Cost of Living Solutions",
      link: "/finance-support/cost-of-living",
    },
    {
      coverImg:
        "/images/working-woman-taking-loan-readiness-assessment-from-DigitalDSA.jpg",
      altName:
        "A professional woman evaluating her loan eligibility with DigitalDSA",
      sourceName: "Freepik",
      originalSource: "https://www.freepik.com",
      title: "Loan Readiness Assessment: Are You Prepared?",
      paragraph: `Assess your financial stability before making major loan decisions. 98% of users found key insights on creditworthiness, financial planning, and loan eligibility.`,
      linkName: "Check Your Loan Readiness",
      link: "/loan-readiness-test",
    },
    {
      coverImg:
        "/images/couple-participating-in-financial-wellbeing-survey-of-DigitalDSA.jpg",
      altName:
        "A happy couple taking the financial wellbeing survey at DigitalDSA",
      sourceName: "Freepik",
      originalSource:
        "https://www.freepik.com/free-photo/people-tickling-each-other_38625493.htm",
      title: "Know Your Financial Wellbeing Score",
      paragraph:
        "Understand your Financial Wellbeing (FWB) score and take charge of your financial future. Learn how to manage expenses, handle emergencies, and work toward your financial goals.",
      linkName: "Check Your FWB Score Now",
      link: "/financial-wellbeing",
    },
  ];

  const helpList = [
    {
      title: "Support & FAQs",
      titleIcon: "icons/support.svg",
      titleAlt: "Customer support and FAQs icon",
      listItem: [
        {
          name: "What is a Phishing Scam? How to Stay Safe Online",
          link: "/cyber-security-against-scams",
        },
        {
          name: "Financial Assistance & Cost of Living Support",
          link: "/finance-support/cost-of-living",
        },
        {
          name: "Submit a Complaint or Share Your Feedback",
          link: "/complaint-compliment",
        },
      ],
    },
    {
      title: "Get in Touch with Us",
      titleIcon: "icons/contact.svg",
      titleAlt: "Contact and customer support icon",
      url: "/contact",
      paragraph:
        "Need help? Reach out to us via message, chat with our virtual assistant, or call for direct support.",
    },
  ];

  let isVisible = false;
  let showBankList = false;

  const toggleDropdown = (event, index) => {
    event.preventDefault();
    const summaryElement = event.currentTarget;
    const icon = summaryElement.querySelector(".faq-icon");
    const detailsElement = summaryElement.parentElement;

    // Close all dropdowns except the clicked one
    document.querySelectorAll(".dropdown").forEach((otherDetails, idx) => {
      const otherIcon = otherDetails.querySelector(".faq-icon");

      if (idx !== index) {
        otherDetails.removeAttribute("open");
        if (otherIcon) {
          otherIcon.classList.remove("fa-angle-up");
          otherIcon.classList.add("fa-angle-down");
        }
      }
    });

    // Toggle current dropdown open/close state
    const isOpen = detailsElement.hasAttribute("open");
    if (isOpen) {
      detailsElement.removeAttribute("open");
      icon.classList.remove("fa-angle-up");
      icon.classList.add("fa-angle-down");
    } else {
      detailsElement.setAttribute("open", "true");
      icon.classList.remove("fa-angle-down");
      icon.classList.add("fa-angle-up");
    }
    setTimeout(() => {
      detailsElement.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  let isMobile = false;

  const updateIsMobile = () => {
    isMobile = window.innerWidth < 640;
  };

  onMount(() => {
    showBankList = true;
    updateIsMobile();
    window.addEventListener("resize", updateIsMobile);

    return () => {
      window.removeEventListener("resize", updateIsMobile);
    };
  });

  let mobileSubList = false;
</script>

<section class="w-full relative h-full">
  <div
    class="w-full h-[3rem] bg-white justify-center items-center overflow-hidden z-40 md:hidden flex"
  >
    <div
      class="grid grid-cols-3 justify-center items-center bg-black text-white py-2"
    >
      <div class=" col-span-2">
        <p class="font-Paragraph text-para custom-pulse text-center">
          ⚖️ Supreme Court's Latest Judgment on Property Ownership 🏛️
        </p>
      </div>
      <div class=" justify-self-end">
        <button
          class="border rounded-full border-btnBg p-2 font-Paragraph text-leastPara"
          on:click={() => goto("/assessment")}
        >
          Verify your Status
        </button>
      </div>
    </div>
  </div>
  <div id="pageDesign" class="relative mx-auto">
    <div
      class="w-full h-[3rem] bg-black text-white justify-center items-center overflow-hidden absolute top-0 z-40 my-2 hidden md:flex"
    >
      <div class="flex gap-2 items-center">
        <p class="font-Paragraph text-para custom-pulse">
          ⚖️ Supreme Court's Latest Judgment on Property Ownership 🏛️
        </p>
        <button
          class="border rounded-full border-btnBg px-4 py-2 font-Paragraph text-leastPara"
          on:click={() => goto("/assessment")}
        >
          Instantly Verify Your Status
        </button>
      </div>
    </div>
    <div
      class="relative mx-auto pt-[8rem] sm:pt-[18rem] md:pt-[20rem] lg:pt-0 w-full"
    >
      {#if !isMobile}
        <div
          id="image"
          class="absolute top-0 left-1/2 transform -translate-x-1/2 w-full"
        >
          <img
            src="/images/checkHero.webp"
            alt="DigitalDSA landing page of a girl looking at loan offers"
            class="object-cover mx-auto"
            width="1600px"
            height="849px"
            loading="eager"
          />

          <div
            class="absolute top-0 right-0 bg-opacity-50 text-white text-center"
          >
            <Tooltip
              hoverLink="https://www.freepik.com/free-photo/smiling-woman-using-gadgets-drinking-coffee-cafe_4332899.htm"
            />
          </div>
        </div>
      {:else}
        <div
          id="image"
          class="absolute top-0 left-1/2 transform -translate-x-1/2 w-full"
        >
          <img
            src="/images/mobileHero.webp"
            alt="DigitalDSA landing page of a girl looking at loan offers"
            class="object-cover mx-auto"
            width="600px"
            loading="eager"
          />

          <div
            class="absolute top-0 right-0 bg-opacity-50 text-white text-center"
          >
            <Tooltip
              hoverLink="https://www.freepik.com/free-photo/smiling-woman-using-gadgets-drinking-coffee-cafe_4332899.htm"
            />
          </div>
        </div>
      {/if}

      <div class="z-20 relative flex flex-col gap-[2rem] pt-[6svh] w-full">
        <div
          class="hidden lg:flex bg-white text-black relative p-[3rem] flex-col gap-[2rem] lg:w-[60%] xl:w-[50%] mt-2"
        >
          <!-- <div class="flex flex-col gap-2 font-ThirdHead text-title">
            <h1 class="">Are you getting the best</h1>
            <span class="font-ThirdHead text-headFont"
              ><span class="bg-btnBg px-2">loan deal?</span></span
            >
          </div>
          <div>
            <p class="space-y-1">
              <span class=" font-thin flex gap-1">
                <span class=" italic font-FifthHead animate-pulse"
                  >Stop Overpaying</span
                >, in ignorance.
                <img
                  src="/icons/banned.svg"
                  alt="banned-icon"
                  class="h-6 ml-2"
                />
              </span>
              <span class=" font-thin flex gap-2">
                Always take
                <span class="italic font-FifthHead animate-pulse">
                  informed decisions</span
                >
                <img
                  src="/icons/lightbulb.svg"
                  alt="lightbulb-icon"
                  class="h-6"
                />
              </span>
            </p>
          </div>
          <ul class=" flex flex-col gap-2 text-sm">
            <span class=" "> With us, you can : </span>
            <li class="flex gap-2 items-center">
              <span
                ><img
                  src="/icons/circle-check.svg"
                  alt="circle-check-icon"
                  class="h-4"
                /></span
              >Effortlessly Compare Lenders
            </li>
            <li class="flex gap-2 items-center">
              <span
                ><img
                  src="/icons/circle-check.svg"
                  alt="circle-check-icon"
                  class="h-4"
                /></span
              >Secure Lowest Rate
            </li>
            <li class="flex gap-2 items-center">
              <span
                ><img
                  src="/icons/circle-check.svg"
                  alt="circle-check-icon"
                  class="h-4"
                /></span
              >Save Time & Money
            </li>
            <li class="flex gap-2 items-center">
              <span
                ><img
                  src="/icons/circle-check.svg"
                  alt="circle-check-icon"
                  class="h-4"
                /></span
              >Find Perfect Loan with Exclusive Offers
            </li>
          </ul>

          <div class="w-full h-[1px] bg-gray-200"></div>

          <div class="flex flex-col gap-[2rem] bg-gray-200 py-8 px-4">
            <div class="flex flex-col gap-2">
              <p
                class="font-FourthHead text-subParaFont md:text-minSubHead underline decoration-2 underline-offset-[4px] decoration-btnBg"
              >
                Our Statistics
              </p>
              <div class="flex flex-col md:flex-row gap-4 items-start">
                <div class="font-FifthHead text-subParaFont">
                  <p>ISO 9001-2018 Certified.</p>
                </div>

                <div class="flex flex-col md:flex-row gap-2">
                  <div>
                    <i class="fa-solid text-black fa-star"></i>
                    <i class="fa-solid text-black fa-star"></i>
                    <i class="fa-solid text-black fa-star"></i>
                    <i class="fa-solid text-black fa-star"></i><i
                      class="fa-solid text-black fa-star-half-stroke"
                    ></i>
                  </div>
                  <p class="font-FifthHead text-subParaFont">
                    4.9 <span class="font-SubPara text-minParaFont text-black"
                      >(18,767 votes)</span
                    >
                  </p>
                </div>
              </div>
            </div>
            {#if showBankList}
              <div>
                <CounterBanner />
              </div>
            {/if}
          </div> -->

          <HeroCard />
          <div
            class="absolute left-0 top-1/2 h-[80%] w-4 -translate-y-1/2 transform bg-underlineBg"
          ></div>
        </div>

        <!-- <SecondCardTest /> -->

        <!-- <AdvanceCalculator /> -->

        <div class="bg-white hidden lg:block text-center py-4">
          <h2 class="font-FourthHead text-mobSubHead text-center">
            We're backed by <span class="bg-btnBg px-[.5rem]"
              >100<sup class="text-lg">+</sup></span
            > lenders
          </h2>
          <span class="text-center font-SubPara text-minParaFont text-gray-400"
            >Disclaimer: The bank logos displayed are for illustrative purposes
            only and remain the property of their respective owners.</span
          >

          <div>
            <CompaniesBanner />
          </div>
        </div>

        <div
          class="hidden lg:flex flex-col gap-4 lg:gap-[3rem] border bg-white pt-[4rem]"
          id="loans"
        >
          <div class="text-center space-y-3">
            <h2
              class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont text-center"
            >
              One Destination to Compare all the Banks
            </h2>
            <p class="font-Paragraph text-minParaFont md:text-subParaFont">
              Smart Financing for Every Dream—Find Yours Today!
            </p>
          </div>

          <div
            class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-[3rem] px-[0.5rem] py-[2rem] md:p-[4rem]"
          >
            {#each loansListItem as list}
              <a
                href={list.url}
                class="text-black rounded-[2rem] group pb-[3rem]"
              >
                <div
                  class="flex flex-col justify-center items-center h-full gap-[1rem]"
                >
                  <img
                    src={list.icon}
                    alt={list.altName}
                    class="transition-transform duration-300 group-hover:scale-110"
                  />
                  <p class="font-FourthHead text-miniSubHead text-center">
                    {list.title}
                  </p>
                  <p class="font-SubPara text-subParaFont text-center">
                    {list.desc}
                  </p>
                </div>
              </a>
            {/each}
          </div>
        </div>

        <div class="px-2 lg:mx-0">
          <div
            class="w-full bg-white mx-auto divide-y-[1px] divide-dividerColor relative"
            id="secSection"
          >
            <div
              class="px-6 flex lg:hidden flex-col gap-[2rem] py-[3rem] md:p-[2rem]"
            >
              <div class="flex flex-col gap-4">
                <div class="flex gap-2">
                  <h2 class="font-ThirdHead text-title">
                    Are you getting the best <span
                      class="underline decoration-4 underline-offset-4 decoration-btnBg"
                    >
                      loan deal?</span
                    >
                  </h2>
                </div>

                <p class="font-Paragraph text-minParaFont md:text-subParaFont">
                  Effortlessly compare lenders, secure low rates, exclusive
                  offers, save time, money, and find perfect loans.
                </p>
              </div>

              <div class="flex flex-col gap-4">
                <div
                  class="flex flex-col gap-4 w-full lg:justify-center items-center mx-auto sm:flex-row"
                >
                  <div class="w-[85%] sm:w-auto">
                    <Button
                      btnName="Compare banks Now"
                      btnBorder="black"
                      btnColor="#ffcc00"
                      link="/get-started/how-can-we-help"
                    />
                  </div>
                  <div class="w-[85%] sm:w-auto">
                    <Button
                      btnName="Book an appointment"
                      btnBorder="black"
                      btnColor=""
                      link="/appointment"
                    />
                  </div>
                </div>
              </div>

              <div
                class="absolute top-0 h-2 left-0 w-full bg-underlineBg lg:hidden"
              ></div>
            </div>

            <div
              class="lg:hidden flex flex-col gap-[4rem] bg-gray-200 py-[4rem] px-4"
            >
              <div class="flex flex-col gap-2">
                <p
                  class="font-ThirdHead text-mobSubHead md:text-minSubHead underline decoration-2 underline-offset-[4px] decoration-btnBg"
                >
                  Our Statistics
                </p>
                <div class="flex flex-col sm:flex-row gap-4 items-start">
                  <div class="font-FifthHead text-subParaFont">
                    <p>ISO 9001-2018 Certified.</p>
                  </div>

                  <div class="flex flex-col sm:flex-row gap-2">
                    <div>
                      <i class="fa-solid text-black fa-star"></i>
                      <i class="fa-solid text-black fa-star"></i>
                      <i class="fa-solid text-black fa-star"></i>
                      <i class="fa-solid text-black fa-star"></i><i
                        class="fa-solid text-black fa-star-half-stroke"
                      ></i>
                    </div>
                    <p class="font-ThirdHead text-subParaFont">
                      4.9 <span class="font-SubPara text-minParaFont text-black"
                        >(18,767 votes)</span
                      >
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <CounterBanner />
              </div>
            </div>

            <div class="text-center space-y-4 py-[2rem] px-6 lg:hidden">
              <h2
                class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont text-center"
              >
                One Destination to Compare all the Banks
              </h2>
              <p class="font-SubPara text-minParaFont">
                Smart Financing for Every Dream—Find Yours Today!
              </p>
            </div>
            <div class="lg:hidden border-b border-borderColor">
              <div class="px-[2rem] md:hidden" id="mobLoans">
                {#each listItem as list, index}
                  <details
                    on:toggle={() => (mobileSubList = !mobileSubList)}
                    class="border-spanColor dropdown col-span-3 {index <
                    listItem.length - 1
                      ? 'border-b'
                      : ''} py-[1.5rem]"
                  >
                    <summary
                      class="col-span-3 list-none"
                      on:click={(e) => toggleDropdown(e, index)}
                    >
                      <div class="w-full">
                        <div
                          class="col-span-3 flex items-center justify-between gap-4 py-2"
                        >
                          <div class="justify-self-start">
                            <img src={list.icon} alt={list.altName} />
                          </div>
                          <div
                            class="mx-auto flex w-full items-center justify-between gap-4"
                          >
                            <!-- <a href={list.url}> -->
                            <h2 class="font-FourthHead text-miniSubHead">
                              {list.title}
                            </h2>
                            <!-- </a> -->
                            <div
                              class="icon-container justify-self-end text-mobSubHead"
                            >
                              <span
                                ><i class="fa-solid fa-angle-down faq-icon"
                                ></i></span
                              >
                            </div>
                          </div>
                        </div>
                      </div>
                    </summary>

                    {#if mobileSubList}
                      <ul
                        class="grid gap-[2rem] py-4"
                        in:slide={{ duration: 600 }}
                        out:slide={{ duration: 400 }}
                      >
                        {#each list.subList as item, index}
                          <div
                            class="flex cursor-pointer items-center justify-between {index ==
                            list.subList.length - 1
                              ? 'border-none pb-2'
                              : 'border-b pb-4'}  border-borderColor font-SubPara text-subParaFont hover:border-underlineBg"
                          >
                            <a href={item.link} class="text-linkColor"
                              >{item.name}</a
                            >
                          </div>
                        {/each}
                      </ul>
                    {/if}
                  </details>
                {/each}
              </div>
            </div>

            <div
              id="PageHit"
              class="grid py-[2rem] md:gap-[4rem] px-6 md:p-[2rem] lg:p-[4rem] md:grid-cols-2 lg:grid-cols-3 lg:gap-[3rem] divide-y md:divide-y-0 divide-gray-100"
            >
              {#each blogList as blog}
                <div class="py-[4rem] md:py-0">
                  <BlogCard
                    icon={blog.coverImg}
                    altName={blog.altName}
                    title={blog.title}
                    paragraph={blog.paragraph}
                    linkName={blog.linkName}
                    url={blog.link}
                    sourceName={blog.sourceName}
                    originalSource={blog.originalSource}
                  />
                </div>
              {/each}
            </div>

            <ButtonBanner
              contents={{
                heading: `Are you experiencing financial difficulty?`,
                btnName: "Get Help",
                BtnBorder: "#4F4C4D",
                btnColor: "#ffcc00",
                btnLink: "/finance-support/financial-hardship",
              }}
            />

            <div class="w-full px-6 md:p-[2rem] lg:p-[4rem] py-[6rem]">
              <div class="flex flex-col gap-[2rem]">
                <h2 class="font-ThirdHead text-mobSubHead md:text-miniHeadFont">
                  More from Digital DSA
                </h2>
                <div class="grid gap-10 md:gap-[3rem] lg:grid-cols-3">
                  <VerticalBlog
                    blogLists={[
                      {
                        icon: "/images/landingPageBudget0.jpg",
                        altName:
                          "Step-by-step guide on creating a budget for better financial management",
                        heading: "How to Create a Budget: A Step-by-Step Guide",
                        url: "/finance-support/how-to-make-budget",
                        sourceName: "pexels",
                        originalSource: "pexels.com",
                      },
                      {
                        icon: "/images/senior-couple-looking-on-phone.jpg",
                        altName:
                          "Senior couple learning how to protect themselves from online scams with DigitalDSA",
                        heading:
                          "Stay Safe: How to Protect Yourself from Financial Scams",
                        url: "/cyber-security-against-scams",
                        sourceName: "freepik",
                        originalSource: "freepik.com",
                      },
                      {
                        icon: "/images/homeLoanFamilyBlog.jpg",
                        altName:
                          "Understanding the benefits of buying vs. renting a home with expert financial insights",
                        heading:
                          "Buying vs. Renting: Which One is Right for You?",
                        url: "/home-loan/buy-or-rent",
                        sourceName: "freepik",
                        originalSource: "freepik.com",
                      },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div class="w-full px-6 md:p-[2rem] lg:p-[4rem] py-[6rem]">
              <div class="flex flex-col gap-[1rem] md:gap-[2rem]">
                <h2
                  class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont"
                >
                  Our happy clients <br /> says about us
                </h2>
                <div>
                  <Testimonials />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="bg-black text-white text-center pt-4 lg:hidden">
    <h2 class="font-FourthHead text-miniSubHead text-center">
      We're backed by <span class="bg-btnBg p-1 text-black"
        >100<sup class="text-lg">+</sup></span
      > lenders
    </h2>
    <span class="text-center font-SubPara text-minParaFont text-gray-400"
      >Disclaimer: Bank logos displayed here are for illustrative purposes only
      and are the property of their respective owners.</span
    >

    <div>
      <MobileBanksCarousel />
    </div>
  </div>

  <div class="relative z-20 bg-darkColor text-white">
    <div class="mx-auto w-full xl:w-full 2xl:w-[87%]">
      <div
        class="divide-y divide-iconColor py-[3rem] px-6 md:p-[2rem] lg:p-[4rem]"
      >
        <div class=" flex flex-col gap-4">
          <h2
            class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont mb-5"
          >
            We’re here to help
          </h2>
          <div
            class="grid w-full gap-2 divide-y divide-iconColor md:grid-cols-4 md:divide-x md:divide-y-0"
          >
            <div class="md:col-span-2 hidden flex-col py-5 md:py-0 md:flex">
              {#each helpList.slice(0, 1) as help}
                <div class="flex items-center gap-4">
                  <img
                    src={help.titleIcon}
                    alt={help.titleAlt}
                    class="h-4 md:h-[2rem]"
                  />
                  <div class="flex items-center gap-4">
                    <h2
                      class="font-FourthHead text-minSubHead md:text-miniSubHead"
                    >
                      {help.title}
                    </h2>
                    <span><i class="fa-solid fa-angle-down md:hidden"></i></span
                    >
                  </div>
                </div>

                <ul class="space-y-4 gap-x-[2rem] pl-[2rem] pr-4 pt-4">
                  {#each help.listItem as item}
                    <a
                      href={item.link}
                      class="flex justify-between w-full cursor-pointer items-center border-b border-iconColor pb-4 font-SubPara text-subParaFont hover:border-underlineBg text-white"
                    >
                      {item.name}
                      <span><i class="fa-solid fa-angle-right"></i></span>
                    </a>
                  {/each}
                </ul>
              {/each}
            </div>

            <!-- mobile  -->
            <details
              on:toggle={() => (isVisible = !isVisible)}
              class="border-spanColor col-span-4 border-b py-3 md:hidden"
            >
              <summary class="col-span-3 list-none">
                <div class="w-full">
                  {#each helpList.slice(0, 1) as help}
                    <div
                      class="col-span-3 flex items-center gap-4 justify-between py-2"
                    >
                      <div class="justify-self-start">
                        <img src={help.titleIcon} alt={help.titleAlt} />
                      </div>
                      <div
                        class="pr-4 mx-auto flex w-full items-center justify-between gap-4"
                      >
                        <h2 class="font-FourthHead text-miniSubHead">
                          {help.title}
                        </h2>
                        <div class="icon-container justify-self-end">
                          <span>
                            <i class="fa-solid fa-angle-down faq-icon"></i>
                          </span>
                        </div>
                      </div>
                    </div>
                  {/each}
                </div>
              </summary>

              {#if isVisible}
                <ul
                  class="grid sm:grid-cols-2 gap-y-4 gap-x-[2rem] p-4"
                  in:slide={{ duration: 600 }}
                  out:slide={{ duration: 600 }}
                >
                  {#each helpList as help}
                    {#if help.listItem}
                      {#each help.listItem as item}
                        <a
                          href={item.link}
                          class="flex cursor-pointer items-center text-white justify-between border-b border-iconColor pb-4 font-Paragraph text-minParaFont hover:border-underlineBg"
                          >{item.name}
                          <span><i class="fa-solid fa-angle-right"></i></span
                          ></a
                        >
                      {/each}
                    {/if}
                  {/each}
                </ul>
              {/if}
            </details>

            <div
              class="col-span-4 md:col-span-2 grid md:px-6 sm:divide-x md:divide-x-0 md:divide-y divide-y divide-iconColor"
            >
              {#each helpList.slice(1, 3) as help}
                <div class="flex flex-col gap-4 py-5 md:py-0">
                  <div class="flex items-center gap-4">
                    <img
                      src={help.titleIcon}
                      alt={help.titleAlt}
                      class="h-[3rem]"
                    />
                    <div
                      class="flex items-center gap-4 w-full justify-between md:justify-start"
                    >
                      <a
                        href={help.url}
                        class="font-FourthHead text-miniSubHead decoration-btnBg underline-offset-8 hover:underline text-white"
                      >
                        {help.title}
                      </a>
                      <div>
                        <i class="fa-solid fa-angle-right"></i>
                      </div>
                    </div>
                  </div>
                  <div class="pl-[2.2rem] flex flex-col gap-2">
                    <p
                      class="flex gap-2 font-SubPara text-minParaFont md:text-subParaFont items-center"
                    >
                      <img
                        src="/icons/circle-check.svg"
                        alt="circle-check"
                        class="h-[1rem]"
                      />Submit Your Inquiries with Ease
                    </p>
                    <p
                      class="flex gap-2 font-SubPara text-minParaFont md:text-subParaFont items-center"
                    >
                      <img
                        src="/icons/circle-check.svg"
                        alt="circle-check"
                        class="h-[1rem]"
                      />Discover Collaboration Opportunities
                    </p>
                    <p
                      class="flex gap-2 font-SubPara text-minParaFont md:text-subParaFont items-center"
                    >
                      <img
                        src="/icons/circle-check.svg"
                        alt="circle-check"
                        class="h-[1rem]"
                      />Access Dedicated Customer Support
                    </p>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </div>

        <div
          class="grid items-start gap-4 py-[3rem] lg:mt-[4rem] lg:grid-cols-3 xl:gap-[10rem]"
        >
          <h2
            class="font-ThirdHead text-mobSubHead md:text-miniHeadFont lg:text-minHeadFont w-max"
          >
            Things You Should <br /> Know
          </h2>
          <div class="lg:col-span-2">
            <ul
              class="list-disc pl-6 font-SubPara text-minParaFont md:text-subParaFont space-y-2"
            >
              <li>
                Our platform connects users with financial institutions but does
                not provide loans directly.
              </li>
              <li>
                Loan eligibility, approval, and disbursement are determined by
                the lender based on their policies and credit assessment.
              </li>
              <li>
                Interest rates, fees, and loan terms vary by lender and may be
                subject to periodic changes.
              </li>
              <li>
                Carefully review all terms and conditions before proceeding with
                any financial commitments.
              </li>
              <li>
                We facilitate loan applications, but final approval and terms
                are at the lender’s discretion.
              </li>
              <li>
                Refer to our
                <a
                  href="/terms-conditions"
                  class="underline hover:no-underline underline-offset-4 text-white"
                >
                  Terms and Conditions
                </a>
                for detailed information on eligibility, processing, and policies.
              </li>
              <li>
                By using this platform, you acknowledge the importance of making
                informed financial decisions.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  details summary .icon-container .faq-icon {
    transition: transform 0.3s ease;
  }

  details[open] summary .icon-container .faq-icon {
    transform: rotate(180deg);
  }
  @keyframes pulseColor {
    0% {
      color: white;
    }
    50% {
      color: #ffcc00;
    }
    100% {
      color: white;
    }
  }

  .custom-pulse {
    animation: pulseColor 7s infinite;
  }

  @media (min-width: 1401px) and (max-width: 2560px) {
    #pageDesign {
      width: 1360px;
    }
    #image {
      height: calc(100% + 10%);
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

  @media (min-width: 1024px) {
    #image {
      width: calc(100% + 180px);
    }
  }

  @media (min-width: 1024px) and (max-width: 1400px) {
    #pageDesign {
      width: 95%;
    }
  }

  @media (max-width: 1023px) {
    #image {
      height: calc(60%);
    }
  }

  @media (max-width: 640px) {
    #image {
      height: calc(50% + 180px);
    }
    #secSection {
      margin-top: 8rem;
    }
  }
  @media (max-width: 600px) {
    #secSection {
      margin-top: 7rem;
    }
  }
  @media (max-width: 570px) {
    #secSection {
      margin-top: 6rem;
    }
  }
  @media (max-width: 530px) {
    #secSection {
      margin-top: 5rem;
    }
  }

  @media (max-width: 520px) {
    #secSection {
      margin-top: 4rem;
    }
  }

  @media (max-width: 480px) {
    #secSection {
      margin-top: 3rem;
    }
  }

  @media (max-width: 460px) {
    #secSection {
      margin-top: 2rem;
    }
  }
  @media (max-width: 420px) {
    #secSection {
      margin-top: 1rem;
    }
  }
  @media (max-width: 420px) {
    #secSection {
      margin-top: 0;
    }
  }

  /* @media (min-width: 1600px) {
    #image {
      width: 1500px;
    }
  }

  @media (min-width: 1300px) {
    #image {
      width: 1487px;
    }
  } */
</style>
