<script>
  import ThingsYouShould from "$lib/components/ThingsYouShould.svelte";
  import Button from "$lib/components/Button.svelte";
  import StickyNavbar from "$lib/components/StickyNavbar.svelte";
  import { onMount } from "svelte";
  import Modal from "$lib/components/Modal.svelte";
  import { applicationData } from "$lib/store/stores";
  import Seo from "$lib/components/Seo.svelte";
  import NewPageLayout from "$lib/components/NewPageLayout.svelte";
  import AboveTitleWithoutIconCard from "$lib/components/AboveTitleWithoutIconCard.svelte";
  import AboveTitleWithBlackCard from "$lib/components/AboveTitleWithBlackCard.svelte";
  import AboveTitleWithTopIconCard from "$lib/components/AboveTitleWithTopIconCard.svelte";
  import HelpList from "$lib/components/HelpList.svelte";
  import TwoColumnWithLeftHeading from "$lib/components/TwoColumnWithLeftHeading.svelte";
  import ButtonBanner from "$lib/components/ButtonBanner.svelte";
  import LoanView from "$lib/components/LoanView.svelte";

  let pageData = {
    coverImage: "/images/joyful-office-girl-watching-offer-from-DigitalDSA.jpg",
    coverAlt: "photo of a joyful girl watching unbelievable offers on loan , from DigitalDSA",
    classStyle: "object-cover xl:h-[120svh] 3xl:max-h-[70svh]",
    heading: `Unlock Exclusive Offers : <br> <span class = "text-miniHeadFont"> Personalized. Transparent. Hassle-Free </span>`,
    para: `<p >
    A quick and hassle-free online walkthrough to confidently discover the 
    <strong>best lender</strong> for your <strong>new loan</strong> or 
    <strong>balance transfer</strong>—no guesswork, just the right choice.
  </p>
 `,
    actionBtns: [
      {
        btnName: "Check offers from all banks",
        btnLink: "/get-started",
        btnColor: "#ffcc00",
      },
    ],
  };

  let showModal = false;
  let dialogBox;

  function handlerClose() {
    showModal = !showModal;
    dialogBox.close();
  }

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

  let activeSection = "";

  // end-here

  const initializeActiveSection = () => {
    const firstSection = document.querySelector("[data-section]");
    if (firstSection) {
      activeSection = firstSection.id;
    }
  };

  const handleScroll = () => {
    const sections = document.querySelectorAll("[data-section]");
    let currentSection = "";

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 200 && rect.bottom >= 200) {
        currentSection = section.id;
      }
    });

    if (currentSection) {
      activeSection = currentSection;
    }
  };

  onMount(() => {
    initializeActiveSection();
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  });

  function valuefill() {
    ($applicationData.LoanName = "Home Loan"),
      ($applicationData.typeOfROI = "(HL/Construction/Plot+Construction/Plot)");
    $applicationData.LoanType = "New Loan";
    $applicationData.propertyIdentified = "No";
    $applicationData.pathLink = "/get-started/how-can-we-help#approval";
  }
</script>

<Seo
  type="WebPage"
  title="Unlock the deals on fresh Loan or Balance Transfer with Digital DSA"
  image="/images/joyful-office-girl-watching-offer-from-DigitalDSA.jpg"
  description="Check offers for a fresh loan or balance transfer in minutes. Compare lenders, check offers, and get pre-approval with Digital DSA today!"
  keywords="Home loan online application, Best home loan offers, Home loan balance transfer, Compare home loan lenders, Home loan pre-approval, Low-interest home loans, Increase home loan amount, Home loan top-up facility, Switch home loan lender, Overdraft facility on home loan"
/>

<section>
  <NewPageLayout {pageData} onClick={handlerClose}>
    <div class="hidden lg:block">
      <StickyNavbar
        navList={{
          items: [
            {
              name: "Types of loan",
              targetId: `types`,
            },
            {
              name: "How it works ?",
              targetId: `works`,
            },
            {
              name: "Your existing loan",
              targetId: `existing`,
            },
            {
              name: "Tools & calculators",
              targetId: `tools`,
            },
          ],
          actionBtns: [
            {
              btnName: "Check offers from all banks",
              btnLink: "/get-started",
              btnColor: "#ffcc00",
            },
          ],
        }}
        {activeSection}
      />

      <div id="types" data-section="types" class="section">
        <LoanView
          contents={{
            heading: "Types of loan",
            listItem: [
              {
                title: "Home Loans",
                icon: "/icons/home.svg",
                altName: "home-loan-icon",
                url: "home-loan",
                link: `/home-loan`,
                desc: "Compare top home loan options to finance your dream home, transfer an existing home loan for better interest rates, or explore top-up loans for additional funds.",
                btnName: "Explore now",
              },

              {
                title: "Plot Loans",
                icon: "/icons/plotLoans.svg",
                altName: "plot-loan-icon",
                url: "plot-loan",
                link: `/plot-loan`,
                desc: "Find the best financing options for purchasing a residential or commercial plot, or explore construction loans to build your property as per your needs.",
                btnName: "Explore now",
              },

              {
                title: "Loan Against Property",
                icon: "/icons/lap.svg",
                altName: "lap-icon",
                url: "lap",
                link: `/lap`,
                desc: "Leverage your residential, commercial, or industrial property to secure funds for business expansion, education, or personal financial needs.",
                btnName: "Explore now",
              },

              {
                title: "Personal Loans",
                icon: "/icons/personalLoan.svg",
                altName: "personal-loan-icon",
                url: "personal-loan",
                link: `/personal-loan`,
                desc: "Explore flexible personal loan options for urgent financial needs, weddings, vacations, or any other personal expenses, without the need for collateral.",
                btnName: "Explore now",
              },

              {
                title: "Business Loans",
                icon: "/icons/business.svg",
                altName: "business-loan-icon",
                url: "business-loan",
                link: `/business-loan`,
                desc: "Compare financing solutions for businesses, including working capital loans, term loans, and overdraft facilities to efficiently manage cash flow.",
                btnName: "Explore now",
              },

              {
                title: "Professional Loans",
                icon: "/icons/professionalLoan.svg",
                altName: "professional-loan-icon",
                url: "professional-loan",
                link: `/professional-loan`,
                desc: "Tailored loan solutions for professionals like doctors, chartered accountants, and architects to grow their practice, purchase equipment, or manage expenses.",
                btnName: "Explore now",
              },
            ],
          }}
        />

        <TwoColumnWithLeftHeading
          contents={{
            heading: `How it works ?`,
            list: [
              {
                heading: `Choose your loan type <br/> i.e. <span class="font-Paragraph">(<span class="font-FourthHead">H</span>ome loan, <span class="font-FourthHead">P</span>lot loan, <span class="font-FourthHead">P</span>ersonal loan, <span class="font-FourthHead">P</span>rofessional loan, <span class="font-FourthHead">B</span>usiness loan)  </span>`,
              },
              {
                heading: `Add your relevant details`,
              },
              {
                heading: `Compare your preferred bank with the top bank offers and get the best deal for you.`,
              },
              {
                heading: `We match you with the best loan options—100% free, based on your details.`,
              },
            ],
            listSecPara: `If you have more than 2 borrowers (other than spouse), it's best to <a href="/appointment" class="underline underline-offset-4 hover:no-underline">book an appointment</a> first.
                          <br> 
                          If you're self-employed talk to us about financing your home loan and business banking needs together.
                          `,
          }}
        >
          <div>
            <Button
              btnName="Compare Loans Now"
              link="/get-started"
              btnBorder="#4F4C4D"
            />
          </div>
        </TwoColumnWithLeftHeading>

        <ButtonBanner
          contents={{
            heading: `Access your loan report instantly in PDF.`,
            btnName: `Get Loan Report`,
            btnColor: "#ffcc00",
          }}
        />
      </div>
      <div id="works" data-section="works" class="section"></div>
      <div id="existing" data-section="existing" class="section">
        <AboveTitleWithoutIconCard
          contents={{
            heading: `Change your existing loan`,
            xlGridCol: 3,
            borderBottom: true,
            cards: [
              {
                heading: "You can switch your existing home loan",
                para: `Switching your existing home loan can help you save money and get better terms! 
                        <br>
                        Whether you're looking for lower costs or more flexible repayment options, transferring your home loan could be a smart financial move.
                        `,
                btnName: "Compare loan offers",
                btnLink: "/get-started/how-can-we-help",
                btnColor: "#ffcc00",
              },
              {
                heading: "Take an overdraft facility on your home loan​",
                para: `Withdraw funds as needed and pay interest only on the used
                  amount.
                  <br/> 
                  Enjoy flexibility, lower rates than personal loans,
                  and easy access to extra funds for expenses or investments!`,
                btnName: "Talk to us",
                btnLink: "/appointment",
              },
              {
                heading: "Increase your home loan (Top up)​",
                para: `If you’re planning renovations, want to consolidate your debts
                  or simply need extra cash, borrowing additional funds with
                  your existing home loan could be the solution.`,
                linkName: "Tell me more about topping up my home loan",
                url: "/home-loan/top-up-only",
              },
            ],
          }}
        />
      </div>
      <div id="tools" data-section="tools" class="section">
        <AboveTitleWithTopIconCard
          contents={{
            heading: `Smart savings calculators – Plan your future with confidence`,
            xlGridCol: 4,
            borderBottom: true,
            cards: [
              {
                heading: "Know How Long Your Savings Will Last",
                para: `Determine how many years your savings can support your lifestyle.`,
                icon: "/icons/clock.svg",
                altName: "clock-icon",
                linkName: "Check Your Savings Longevity",
                url: "/money-map/how-long-will-your-savings-support-you",
              },
              {
                heading: "Track Your Progress Towards Your Goal​",
                para: `Estimate the time required to reach your financial milestones.`,
                icon: "/icons/phoneConnection.svg",
                altName: "phoneConnection-icon",
                linkName: "Plan Your Savings Journey",
                url: "/money-map/how-long-will-it-take-to-save",
              },
              {
                heading: "Set a Target for Retirement Savings​​",
                para: `Calculate the amount needed for a secure and comfortable retirement.`,
                icon: "/icons/negotiate.svg",
                altName: "negotiate-icon",
                linkName: "Plan Your Retirement Fund",
                url: "/money-map/how-much-to-save-by-retirement",
              },
              {
                heading: "Grow Your Savings with Consistency​",
                para: `See how regular contributions can maximize your savings over time.`,
                icon: "/icons/coinHouse.svg",
                altName: "coinHose-icon",
                linkName: "Calculate Your Future Savings",
                url: "/money-map/how-much-can-i-save-with-regular-contributions",
              },
            ],
          }}
        />
        <AboveTitleWithBlackCard
          contents={{
            heading: "Home loan calculator",
            xlGridCol: 4,
            borderBottom: true,
            cards: [
              {
                heading: "How much can I borrow?",
                icon: "/icons/calc.svg",
                iconAltName: "icon-calc",
                url: "/calculators/eligibility-calculator",
              },
              {
                heading: "Home loan repayments calculator",
                icon: "/icons/lap.svg",
                iconAltName: "loan-icon",
                url: "/calculators/emi-calculator",
              },
              {
                heading: "Stamp duty calculator",
                icon: "/icons/apply.svg",
                iconAltName: "icons-apply",
                url: "/calculators/stamp-duty-calculator",
              },
              {
                heading: "Calculators & tools?",
                icon: "/icons/calc.svg",
                iconAltName: "icons-calc",
                url: "/home-loan/home-loan-tools-calculator",
              },
            ],
          }}
        />
      </div>
    </div>
    <div class="lg:hidden block">
      {#each ["Types of loan", "How it works ?", "Your existing loan", "Tools & calculators"] as list, index}
        <details
          class="dropdown col-span-3 bg-darkColor text-white {index <
          list.length - 1
            ? 'border-b'
            : ''} "
        >
          <summary
            class="col-span-3 list-none px-[1rem] py-[1.5rem]"
            on:click={(e) => toggleDropdown(e, index)}
          >
            <div class="mx-auto flex w-full items-center justify-between gap-4">
              <h2 class="text-navFont">{list}</h2>
              <div class="icon-container justify-self-end text-mobSubHead">
                <span><i class="fa-solid fa-angle-down faq-icon"></i></span>
              </div>
            </div>
          </summary>
          {#if index == 0}
            <div id="types" class="bg-white text-black">
              <LoanView
                contents={{
                  heading: "Types of loan",
                  listItem: [
                    {
                      title: "Home Loans",
                      icon: "/icons/home.svg",
                      altName: "home-loan-icon",
                      url: "home-loan",
                      link: `/home-loan`,
                      desc: "Compare top home loan options to finance your dream home, transfer an existing home loan for better interest rates, or explore top-up loans for additional funds.",
                      btnName: "Explore now",
                    },

                    {
                      title: "Plot Loans",
                      icon: "/icons/plotLoans.svg",
                      altName: "plot-loan-icon",
                      url: "plot-loan",
                      link: `/plot-loan`,
                      desc: "Find the best financing options for purchasing a residential or commercial plot, or explore construction loans to build your property as per your needs.",
                      btnName: "Explore now",
                    },

                    {
                      title: "Loan Against Property",
                      icon: "/icons/lap.svg",
                      altName: "lap-icon",
                      url: "lap",
                      link: `/lap`,
                      desc: "Leverage your residential, commercial, or industrial property to secure funds for business expansion, education, or personal financial needs.",
                      btnName: "Explore now",
                    },

                    {
                      title: "Personal Loans",
                      icon: "/icons/personalLoan.svg",
                      altName: "personal-loan-icon",
                      url: "personal-loan",
                      link: `/personal-loan`,
                      desc: "Explore flexible personal loan options for urgent financial needs, weddings, vacations, or any other personal expenses, without the need for collateral.",
                      btnName: "Explore now",
                    },

                    {
                      title: "Business Loans",
                      icon: "/icons/business.svg",
                      altName: "business-loan-icon",
                      url: "business-loan",
                      link: `/business-loan`,
                      desc: "Compare financing solutions for businesses, including working capital loans, term loans, and overdraft facilities to efficiently manage cash flow.",
                      btnName: "Explore now",
                    },

                    {
                      title: "Professional Loans",
                      icon: "/icons/professionalLoan.svg",
                      altName: "professional-loan-icon",
                      url: "professional-loan",
                      link: `/professional-loan`,
                      desc: "Tailored loan solutions for professionals like doctors, chartered accountants, and architects to grow their practice, purchase equipment, or manage expenses.",
                      btnName: "Explore now",
                    },
                  ],
                }}
              />
            </div>
          {:else if index == 1}
            <div id="works" class="bg-white text-black">
              <TwoColumnWithLeftHeading
                contents={{
                  heading: `How it works ?`,
                  list: [
                    {
                      heading: `Choose your loan type <br/> i.e. <span class="font-Paragraph">(<span class="font-FourthHead">H</span>ome loan, <span class="font-FourthHead">P</span>lot loan, <span class="font-FourthHead">P</span>ersonal loan, <span class="font-FourthHead">P</span>rofessional loan, <span class="font-FourthHead">B</span>usiness loan)  </span>`,
                    },
                    {
                      heading: `Add your relevant details`,
                    },
                    {
                      heading: `Compare your preferred bank with the top bank offers and get the best deal for you.`,
                    },
                    {
                      heading: `We match you with the best loan options—100% free, based on your details.`,
                    },
                  ],
                  listSecPara: `If you have more than 2 borrowers (other than spouse), it's best to <a href="/appointment" class="underline underline-offset-4 hover:no-underline">book an appointment</a> first.
                        <br> 
                        If you're self-employed talk to us about financing your home loan and business banking needs together.
                        `,
                }}
              >
                <div>
                  <Button
                    btnName="Compare Loans Now"
                    link="/get-started"
                    btnBorder="#4F4C4D"
                  />
                </div>
              </TwoColumnWithLeftHeading>

              <ButtonBanner
                contents={{
                  heading: `Access your loan report instantly in PDF.`,
                  btnName: `Get Loan Report`,
                  btnColor: "#ffcc00",
                }}
              />
            </div>
          {:else if index == 2}
            <div id="existing" class="bg-white text-black">
              <AboveTitleWithoutIconCard
                contents={{
                  heading: `Change your existing loan`,
                  xlGridCol: 3,
                  borderBottom: true,
                  cards: [
                    {
                      heading: "You can switch your existing home loan",
                      para: `Switching your existing home loan can help you save money and get better terms! 
                        <br>
                        Whether you're looking for lower costs or more flexible repayment options, transferring your home loan could be a smart financial move.
                        `,
                      btnName: "Compare loan offers",
                      btnLink: "/get-started/how-can-we-help",
                      btnColor: "#ffcc00",
                    },
                    {
                      heading: "Take an overdraft facility on your home loan​",
                      para: `Withdraw funds as needed and pay interest only on the used
                  amount.
                  <br/> 
                  Enjoy flexibility, lower rates than personal loans,
                  and easy access to extra funds for expenses or investments!`,
                      btnName: "Talk to us",
                      btnLink: "/appointment",
                    },
                    {
                      heading: "Increase your home loan (Top up)​",
                      para: `If you’re planning renovations, want to consolidate your debts
                  or simply need extra cash, borrowing additional funds with
                  your existing home loan could be the solution.`,
                      linkName: "Tell me more about topping up my home loan",
                      url: "/home-loan/top-up-only",
                    },
                  ],
                }}
              />
            </div>
          {:else if index == 3}
            <div id="tools" class="bg-white text-black">
              <AboveTitleWithTopIconCard
                contents={{
                  heading: `Smart savings calculators – Plan your future with confidence`,
                  xlGridCol: 4,
                  borderBottom: true,
                  cards: [
                    {
                      heading: "Know How Long Your Savings Will Last",
                      para: `Determine how many years your savings can support your lifestyle.`,
                      icon: "/icons/clock.svg",
                      altName: "clock-icon",
                      linkName: "Check Your Savings Longevity",
                      url: "/money-map/how-long-will-your-savings-support-you",
                    },
                    {
                      heading: "Track Your Progress Towards Your Goal​",
                      para: `Estimate the time required to reach your financial milestones.`,
                      icon: "/icons/phoneConnection.svg",
                      altName: "phoneConnection-icon",
                      linkName: "Plan Your Savings Journey",
                      url: "/money-map/how-long-will-it-take-to-save",
                    },
                    {
                      heading: "Set a Target for Retirement Savings​​",
                      para: `Calculate the amount needed for a secure and comfortable retirement.`,
                      icon: "/icons/negotiate.svg",
                      altName: "negotiate-icon",
                      linkName: "Plan Your Retirement Fund",
                      url: "/money-map/how-much-to-save-by-retirement",
                    },
                    {
                      heading: "Grow Your Savings with Consistency​",
                      para: `See how regular contributions can maximize your savings over time.`,
                      icon: "/icons/coinHouse.svg",
                      altName: "coinHose-icon",
                      linkName: "Calculate Your Future Savings",
                      url: "/money-map/how-much-can-i-save-with-regular-contributions",
                    },
                  ],
                }}
              />
              <AboveTitleWithBlackCard
                contents={{
                  heading: "Home loan calculator",
                  xlGridCol: 4,
                  borderBottom: true,
                  cards: [
                    {
                      heading: "How much can I borrow?",
                      icon: "/icons/calc.svg",
                      iconAltName: "icon-calc",
                      url: "/calculators/eligibility-calculator",
                    },
                    {
                      heading: "Home loan repayments calculator",
                      icon: "/icons/lap.svg",
                      iconAltName: "loan-icon",
                      url: "/calculators/emi-calculator",
                    },
                    {
                      heading: "Stamp duty calculator",
                      icon: "/icons/apply.svg",
                      iconAltName: "icons-apply",
                      url: "/calculators/stamp-duty-calculator",
                    },
                    {
                      heading: "Calculators & tools?",
                      icon: "/icons/calc.svg",
                      iconAltName: "icons-calc",
                      url: "/home-loan/home-loan-tools-calculator",
                    },
                  ],
                }}
              />
            </div>
          {/if}
        </details>
      {/each}
    </div>

    <div slot="secondary">
      <HelpList
        contents={{
          heading: `We're here to help`,
          xlGridCol: 4,
          borderBottom: true,
          cards: [
            {
              heading: "Book an </br> appointment",
              para: "Book instantly to speak to a home loan specialist at a time that suits you",
              icon: "/icons/appointment.svg",
              altName: "appointment Icon",
              url: "/appointment",
            },
            {
              heading: "Check loan offers",
              para: "In as little as 10 minutes and tailored exactly as per your financial profile.",
              icon: "/icons/manageLoan2.svg",
              altName: "Alert Icon",
              url: "/get-started/how-can-we-help",
            },
            {
              heading: "Contact us",
              para: "Fast-track your call and connect with a specialist in the Digital DSA.",
              icon: "/icons/contact.svg",
              altName: "Alert Icon",
              url: "/contact",
            },
            {
              heading: "Message us",
              para: `Get instant help from our online assistants  or chat to a specialist.`,
              icon: "/icons/msg.svg",
              altName: "Alert Icon",
              url: "/contact",
            },
          ],
        }}
      />
      <ThingsYouShould
        thinkKnow={{
          heading: "Things you should know",
          paraGraph: [
            `<span class="font-FourthHead">Independent Facilitator:</span> DigitalDSA operates as an independent loan facilitator and web aggregator, bridging the gap between loan consumers and licensed banks or NBFCs. We are not an authorized financial institution and do not offer loans directly.`,
            `<span class="font-FourthHead">Loan Approval:</span> The sole discretion of approving or rejecting a loan lies with the respective bank or NBFC where the user applies. DigitalDSA does not guarantee loan approval or offer assurance from any specific bank or NBFC. All loans are subject to credit approval, and their terms, conditions, fees, and charges apply.`,
            `<span class="font-FourthHead">Liability:</span> DigitalDSA is not responsible for any loss, damage, or failure at the user’s end during loan processing. The final decision of the bank or NBFC is binding on both the user and DigitalDSA.`,
            `<span class="font-FourthHead">Important Information:</span> This information is provided without considering your personal objectives, financial situation, or needs. Please assess its suitability before acting. Exclusive offers are available only when you avail of a loan through DigitalDSA and meet specific conditions.`,
          ],
        }}
        disc="list-decimal"
      ></ThingsYouShould>
    </div>
    <Modal bind:showModal bind:dialog={dialogBox}>
      <div class="grid md:grid-cols-2 relative">
        <div
          class="col-span-1 flex flex-col gap-4 justify-center md:border-r md:border-borderColor p-[1rem] md:p-[5rem]"
        >
          <p
            class="font-ThirdHead text-minSubHead md:text-miniHeadFont xl:text-minHeadFont"
          >
            Already a customer with us?
          </p>
          <p class="font-Paragraph text-subParaFont md:text-paraFont">
            Save time by using your Digital DSA details
          </p>
          <div>
            <Button
              btnName="Apply Online"
              btnColor="#ffcc00"
              link="/get-started/how-can-we-help"
            />
          </div>
        </div>
        <div
          class="h-10 w-10 bg-black text-paraFont font-Paragraph p-2 rounded-full text-center absolute text-white top-[45%] left-[48.3%] hidden md:block"
        >
          Or
        </div>
        <div
          class="col-span-1 flex flex-col gap-4 justify-center p-[1rem] md:p-[5rem]"
        >
          <p
            class="font-ThirdHead text-minSubHead md:text-miniHeadFont xl:text-minHeadFont"
          >
            Not one of our customers?
          </p>
          <p class="font-Paragraph text-subParaFont md:text-paraFont">
            Start your application now?
          </p>
          <div>
            <Button
              btnName="Get Started"
              btnColor="#ffcc00"
              link="/get-started/how-can-we-help"
            />
          </div>
        </div>
      </div>
    </Modal>
  </NewPageLayout>
</section>

<style>
  .custom-tooltip {
    background-color: #4caf50; /* Green background */
    box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1); /* Optional shadow */
  }
  .section {
    scroll-margin-top: 4rem; /* Adjust this value to match your navbar height */
  }
</style>
