<script>
  import InputField from "$lib/components/InputField.svelte";
  import { fly } from "svelte/transition";
  import { z } from "zod";
  import MultipleSelection from "$lib/components/MultipleSelection.svelte";
  import NewSelect from "$lib/components/NewSelect.svelte";
  import PageFullTextDesign from "$lib/components/PageFullTextDesign.svelte";
  import PopupModal from "$lib/components/PopupModal.svelte";
  import { Banks } from "$lib/data/BankName";
  import { onMount } from "svelte";
  import ToastStack from "$lib/components/Toast.svelte";
  import { addToast } from "$lib/store/stores";
  import Check from "$lib/components/Check.svelte";
  import { agentSchema } from "$lib/formValidationSchema";
  import ReCaptcha from "$lib/components/ReCaptcha.svelte";
  import NewPopUp from "$lib/components/NewPopUp.svelte";
  import agentAddress from "$lib/pincode_IN_Selected.json";
  import MultiSelectOptions from "$lib/components/MultiSelectOptions.svelte";
  import OfferCard from "$lib/components/OfferCard.svelte";

  let activeSection = "";
  let otp = ["", "", "", ""];
  let otpCode = "";
  $: otpCode = otp.join("");
  let lastOtpSent = 0;
  const OTP_COOLDOWN = 30000;
  let requestId = "";
  let widgetData = null;

  let activeState = {
    isOtpSent: false,
    otpVerified: false,
  };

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

  let pageData = {
    classStyle: "object-cover xl:h-[90svh] 3xl:max-h-[70svh]",
    heroHeading: "Agent onboarding",
    heroParagraph: `Need help with your queries? <br> Get instant assistance from Digital DSA. Send your query if not urgent or connect with a specialist, immediately.`,
  };

  let businessTypes = [
    {
      title: "Individual",
      value: "Individual",
    },
    {
      title: "Sole Proprietor",
      value: "Sole Proprietor",
    },
    {
      title: "Partnership Firm",
      value: "Partnership Firm",
    },
    {
      title: "Private Limited Company",
      value: "Private Limited Company",
    },
  ];

  let successModal = false;
  let errorModal = false;
  let errors = {};
  let agentExists = false;

  $: errors;

  const agentData = {
    agentName: "",
    agentBusinessName: "",
    agentGender: "",
    agentBusinessType: "",
    agentEmail: "",
    agentMobile: "",
    agentState: "",
    agentCity: "",
    agentBankList: [],
    agentTasks: [],
  };

  let recaptchaToken = "";
  let recaptchaComponent;
  let isWaiting = false;

  $: isWaiting;
  $: agentData;

  let cities = [];
  function updateCities() {
    // console.log(cities, "before");
    cities = agentData.agentState
      ? Object.keys(agentAddress[agentData.agentState])
      : [];
    // console.log(cities, "after");
    agentData.agentCity = "";
  }

  function handleToken(event) {
    recaptchaToken = event.detail.token;
  }

  async function checkAgentExists(mobile) {
    try {
      const response = await fetch("/api/check-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentMobile: Number(mobile) }),
      });

      const data = await response.json();
      // console.log("API Response:", data);

      if (data.agentExists) {
        errors.agentMobile = "Agent already registered.";
      } else {
        errors.agentMobile = null;
        await sendOTP();
      }
    } catch (error) {
      console.error("Error checking agent:", error);
      errors.agentMobile = "Error checking agent.";
    }
  }

  async function validateMobile(event) {
    // console.log("Raw input:", event.target.value);

    // Step 1: Sanitize input (remove non-numeric characters and limit to 10 digits)
    let value = event.target.value.replace(/\D/g, "").trim().slice(0, 10);
    agentData.agentMobile = String(value); // Ensure it's a string

    // Step 2: Create dynamic validation schema using Zod
    const agentSchema = z
      .string()
      .length(10, { message: "Mobile number must be exactly 10 digits" })
      .regex(/^\d{10}$/, {
        message: "Mobile number must contain only numbers",
      });

    // Step 3: Validate mobile number format using schema
    // console.log("Validating against schema:", agentData.agentMobile);
    const result = agentSchema.safeParse(agentData.agentMobile);
    // console.log("Validation result:", result);

    if (!result.success) {
      console.error("Validation failed:", result.error.errors);
      errors.agentMobile = result.error.errors
        .map((err) => err.message)
        .join(", ");
      return;
    }

    errors.agentMobile = null;

    // Step 4: After format validation, check if agent already exists in the database
    await checkAgentExists(agentData.agentMobile);
  }

  $: isAnyFieldEmpty = Object.values(agentData).some(
    (value) => value === "" || (Array.isArray(value) && value.length === 0)
  );

  $: hasErrors = Object.values(errors).some(
    (error) => Array.isArray(error?._errors) && error._errors.length > 0
  );

  $: hasSelectedBanks = agentData.agentBankList.length > 0;
  // Clear error when banks are selected
  $: if (hasSelectedBanks) {
    errors.agentBankList = "";
  }

  const agentSubmitHandler = async () => {
    const result = agentSchema.safeParse(
      Object.fromEntries(Object.entries(agentData))
    );

    if (!result.success) {
      errors = { ...result.error.format() };
      return;
    }

    if (!recaptchaToken) {
      errors = {
        ...errors,
        recaptcha: { _errors: ["Please complete the reCAPTCHA checkbox"] },
      };
      return;
    }

    errors = {};
    isWaiting = true;
    try {
      const response = await fetch("/api/agent-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...agentData,
          agentMobile: Number(agentData.agentMobile),
          "g-recaptcha-response": recaptchaToken,
        }),
      });

      const result = await response.json();
      isWaiting = false;
      if (result.success) {
        errors = {};
        recaptchaToken = "";
        isWaiting = false;
        successModal = true;
      } else {
        errorModal = true;
      }
      document.body.style.overflow = "hidden";
    } catch (error) {
      console.error("Error submitting feedback:", error);
      errorModal = true;
      document.body.style.overflow = "hidden";
      window.location.reload();
    } finally {
      isWaiting = false;
      recaptchaComponent?.reset();
    }
  };

  let isOTPVerified = false;

  async function sendOTP() {
    const now = Date.now();
    if (now - lastOtpSent < OTP_COOLDOWN) {
      addToast(
        "Please wait before requesting another OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    isWaiting = true;
    if (errors.agentMobile) {
      addToast(
        errors.agentMobile,
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      isWaiting = false;
      return;
    }

    if (!widgetData) {
      addToast(
        "Authentication service not initialized. Please refresh the page.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      isWaiting = false;
      return;
    }

    try {
      if (!agentExists) {
        const response = await fetch("/api/Auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mobileNumber: agentData.agentMobile }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to send OTP");
        }

        if (result.success === true) {
          if (result.requestId) {
            requestId = result.requestId;
          } else {
            addToast(
              "OTP sent, but request ID is missing. Retry if verification fails.",
              "bg-yellow-400",
              "fa-solid fa-exclamation-triangle"
            );
          }
          activeState.isOtpSent = true;
          startCountdown();
          lastOtpSent = now;
          addToast(
            "OTP sent successfully",
            "bg-green-500",
            "fa-solid fa-check"
          );
        } else {
          throw new Error(result.message || "Failed to send OTP");
        }
      }
    } catch (error) {
      addToast(
        error.message || "Failed to send OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isWaiting = false;
    }
  }

  async function verifyOTP() {
    isWaiting = true;
    otpCode = otp.map((digit) => digit.replace(/\D/g, "").slice(0, 1)).join("");

    if (!otpCode || otpCode.length !== 4) {
      addToast(
        "Please enter a valid 4-digit OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      isWaiting = false;
      return;
    }

    if (!requestId) {
      addToast(
        "Request ID is missing. Please request a new OTP.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      isWaiting = false;
      return;
    }

    if (!widgetData) {
      addToast(
        "Authentication service not initialized. Please refresh the page.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      isWaiting = false;
      return;
    }

    try {
      const response = await fetch("/api/Auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otpCode,
          reqId: requestId,
          mobileNumber: agentData.agentMobile,
        }),
      });
      const result = await response.json();

      isOTPVerified = true;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "OTP verification failed");
      }

      if (!result.userExists) {
        // activeState.register = true;
        activeState.isOtpSent = false;
        isWaiting = false;
        return;
      }

      addToast("You're verified!", "bg-green-500", "fa-solid fa-check");
      activeState.isOtpSent = false;
    } catch (error) {
      addToast(
        error.message || "Invalid OTP. Please try again.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isWaiting = false;
    }
  }

  async function retryOTP() {
    if (!requestId) {
      addToast(
        "Request ID is missing. Please request a new OTP.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    if (!widgetData) {
      addToast(
        "Authentication service not initialized. Please refresh the page.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    try {
      const response = await fetch("/api/Auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reqId: requestId,
          mobileNumber: agentData.agentMobile,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to resend OTP");
      }

      requestId = result.requestId || requestId; // Fix: Use result.requestId, not result.message
      startCountdown();
      addToast("OTP resent successfully", "bg-green-500", "fa-solid fa-check");
    } catch (error) {
      addToast(
        error.message || "Failed to resend OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    }
  }

  let countdown = 30;
  let isResendDisabled = true;
  function startCountdown() {
    isResendDisabled = true;
    countdown = 30;
    const timer = setInterval(() => {
      if (countdown > 0) countdown--;
      else {
        clearInterval(timer);
        isResendDisabled = false;
      }
    }, 1000);
  }

  function updateDigit(index, event) {
    const value = event.target.value.replace(/\D/g, "").slice(0, 1);
    otp[index] = value;
    if (value && index < otp.length - 1) {
      document.getElementById(`otp-input-${index + 1}`).focus();
    }
  }

  function handleBackspace(index, event) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`).focus();
      otp[index - 1] = "";
    }
  }

  onMount(async () => {
    try {
      const response = await fetch("/api/Auth/init-widget");
      const result = await response.json();

      if (result.success) {
        widgetData = result.widgetData;
      } else {
        throw new Error(result.error || "Failed to initialize widget");
      }
    } catch (error) {
      addToast(
        "Failed to initialize authentication service. Please refresh the page.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    }
  });

  function handleEnter(event, action) {
    if (event.key === "Enter") action();
  }
</script>

<PopupModal
  isOpen={successModal}
  content={{
    title: "We Got You!",
    subTitle: `Thank you for reaching out! <br/> We've received your message and will get back to you soon.`,
    icon: "/pngs/fun.png",
    altName: "fun-emoji",
  }}
  onClose={() => {
    successModal = false;
    window.location.reload();
  }}
/>

<PopupModal
  isOpen={errorModal}
  content={{
    title: "Sorry!",
    subTitle: "Something went wrong. Please try again.",
    icon: "/pngs/sad.png",
    altName: "sad-emoji",
  }}
  onClose={() => {
    errorModal = false;
    window.location.reload();
  }}
/>

<section>
  <ToastStack />
  <PageFullTextDesign {pageData}>
    <OfferCard />
    <div class="mx-1 lg:mx-0 lg:px-[4rem] pt-[4rem] pb-[8rem]">
      {#each ["Personal & Business Details", "Select Banks & Tasks"] as list, index}
        <details
          open
          class="dropdown col-span-3 bg-darkColor text-white {index <
          list.length - 1
            ? 'border-b'
            : ''}"
        >
          <summary
            class="col-span-3 list-none p-[.5rem] cursor-pointer"
            on:click={(e) => toggleDropdown(e, index)}
          >
            <div class="mx-auto flex w-full items-center justify-between gap-4">
              <h2 class="text-navFont">{list}</h2>
              <div class="icon-container justify-self-end text-navFont">
                <span><i class="fa-solid fa-angle-down faq-icon"></i></span>
              </div>
            </div>
          </summary>

          <form method="post" on:submit|preventDefault={agentSubmitHandler}>
            {#if index == 0}
              <div class="grid sm:grid-cols-2 gap-4 py-4 bg-white text-black">
                <div>
                  <InputField
                    inputType="text"
                    name="agentName"
                    bind:bindValue={agentData.agentName}
                    onInputHandler={() => {
                      if (errors.agentName) {
                        errors = { ...errors, agentName: "" };
                      }
                    }}
                    label="Enter name"
                    iconSrc="/icons/userBg.svg"
                    altIcon="user-icon"
                  />
                  {#if errors.agentName}
                    <p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentName._errors[0]}
                    </p>
                  {/if}
                </div>

                <div>
                  <NewSelect
                    placeholder="Choose Gender"
                    nestedOptions={[
                      {
                        title: "Male",
                        value: "Male",
                      },
                      {
                        title: "Female",
                        value: "Female",
                      },
                    ]}
                    bind:selectedValue={agentData.agentGender}
                    onChange={() => {
                      if (errors.agentGender) {
                        errors = { ...errors, agentGender: "" };
                      }
                    }}
                    icon="/icons/gender.svg"
                    iconBg="bg-transparent"
                    optionListClass="hover:bg-darkColor hover:text-white"
                    disabled={!agentData.agentName}
                  />
                  {#if errors.agentGender}<p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentGender._errors[0]}
                    </p>
                  {/if}
                </div>

                <div class="flex flex-col gap-2">
                  <NewSelect
                    placeholder="Business type"
                    nestedOptions={businessTypes}
                    bind:selectedValue={agentData.agentBusinessType}
                    onChange={() => {
                      if (errors.agentBusinessType) {
                        errors = { ...errors, agentBusinessType: "" };
                      }
                    }}
                    icon="/icons/unsecuredLoan.svg"
                    iconBg="bg-transparent"
                    optionListClass="hover:bg-darkColor hover:text-white"
                    disabled={!agentData.agentGender}
                  />
                  {#if errors.agentBusinessType}<p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentBusinessType._errors[0]}
                    </p>
                  {/if}
                </div>

                <div>
                  <InputField
                    inputType="text"
                    name="agentBusinessName"
                    bind:bindValue={agentData.agentBusinessName}
                    onInputHandler={() => {
                      if (errors.agentBusinessName) {
                        errors = { ...errors, agentBusinessName: "" };
                      }
                    }}
                    label="Business name"
                    iconSrc="/icons/work.svg"
                    altIcon="user-icon"
                    disabled={!agentData.agentBusinessType}
                  />

                  {#if errors.agentBusinessName}<p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentBusinessName._errors[0]}
                    </p>
                  {/if}
                </div>

                <!-- <div>
                  <MultiSelectOptions
                    options={["Home Loan", "Plot Loan"]}
                    bind:selectedValues={agentData.agentLoanTypes}
                    placeholder="Select options"
                    disabled={false}
                    icon="/path/to/icon.png"
                  />
                </div> -->

                <div>
                  <InputField
                    inputType="text"
                    name="agentEmail"
                    bind:bindValue={agentData.agentEmail}
                    onInputHandler={() => {
                      if (errors.agentEmail) {
                        errors = { ...errors, agentEmail: "" };
                      }
                    }}
                    label="Enter email"
                    iconSrc="/icons/mailBg.svg"
                    altIcon="user-icon"
                    disabled={!agentData.agentBusinessName}
                  />
                  {#if errors.agentEmail}<p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentEmail._errors[0]}
                    </p>
                  {/if}
                </div>

                <div>
                  <InputField
                    inputType="text"
                    name="agentMobile"
                    bind:bindValue={agentData.agentMobile}
                    onChangeHandler={validateMobile}
                    label="Enter mobile number"
                    iconSrc="/icons/contact.svg"
                    altIcon="user-icon"
                    disabled={!agentData.agentEmail}
                  />
                  {#if errors.agentMobile}
                    <p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentMobile._errors
                        ? errors.agentMobile._errors[0]
                        : errors.agentMobile}
                    </p>
                  {/if}
                </div>

                <div>
                  <NewSelect
                    placeholder="Choose state"
                    options={Object.keys(agentAddress)}
                    bind:selectedValue={agentData.agentState}
                    onChange={() => {
                      updateCities();
                      // if (errors.agentBusinessType) {
                      //   errors = { ...errors, agentBusinessType: "" };
                      // }
                    }}
                    icon="/icons/enquiry-icon.png"
                    iconBg="bg-transparent"
                    optionListClass="hover:bg-darkColor hover:text-white"
                  />
                  <!-- {#if errors.agentBusinessType}<p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentBusinessType._errors[0]}
                    </p>
                  {/if} -->
                </div>

                <div>
                  <NewSelect
                    placeholder="Choose city"
                    options={cities}
                    bind:selectedValue={agentData.agentCity}
                    onChange={() => {
                      // if (errors.agentBusinessType) {
                      //   errors = { ...errors, agentBusinessType: "" };
                      // }
                    }}
                    icon="/icons/enquiry-icon.png"
                    iconBg="bg-transparent"
                    optionListClass="hover:bg-darkColor hover:text-white"
                    disabled={cities.length === 0}
                  />
                  <!-- {#if errors.agentBusinessType}<p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentBusinessType._errors[0]}
                    </p>
                  {/if} -->
                </div>
              </div>
            {:else if index == 1}
              <div class="flex flex-col gap-4 py-4 bg-white text-black">
                <div>
                  <MultipleSelection
                    bind:selectedOptions={agentData.agentBankList}
                    onChangeHandler={() => {
                      if (hasSelectedBanks) {
                        errors.agentBankList = "";
                      }
                    }}
                    options={Banks}
                    titleAvailable="Available Banks"
                    titleSelected="Selected Banks"
                  />
                  {#if errors.agentBankList && !hasSelectedBanks}
                    <p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.agentBankList._errors[0]}
                    </p>
                  {/if}
                </div>

                <div class="flex flex-col gap-2">
                  <h2 class="font-FourthHead">Choose tasks</h2>
                  <div class="flex flex-col gap-2">
                    <Check
                      bind:groupVal={agentData.agentTasks}
                      onChange={() => {
                        if (errors.agentTasks) {
                          errors = { ...errors, agentTasks: "" };
                        }
                      }}
                      groupName="tasks"
                      groupValue={[
                        "Loan Assessment",
                        "Physical Assessment",
                        "Lead Generation",
                      ]}
                      groupId="taskSelection"
                      checkColor="black"
                      disabled={agentData.agentBankList.length == 0}
                    />
                    {#if errors.agentTasks}<p
                        class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                      >
                        {errors.agentTasks._errors[0]}
                      </p>
                    {/if}
                  </div>
                </div>

                <div class=" my-5 w-full mx-auto space-y-6">
                  <div class=" grid place-content-end">
                    <ReCaptcha
                      on:token={handleToken}
                      bind:this={recaptchaComponent}
                    />
                  </div>
                  {#if errors.recaptcha}
                    <p
                      class="text-dangerColor font-SubPara text-minParaFont text-center"
                    >
                      {errors.recaptcha._errors[0]}
                    </p>
                  {/if}

                  {#if isWaiting}
                    <button
                      type="button"
                      class="text-white bg-gray-200 font-Paragraph focus:outline-none text-minParaFont md:text-subParaFont w-full px-5 py-2.5 text-center cursor-not-allowed"
                      disabled
                    >
                      <div class="flex justify-center items-center">
                        <div class="loader"></div>
                      </div>
                    </button>
                  {:else}
                    <button
                      type="submit"
                      class="text-white focus:outline-none font-Paragraph text-minParaFont md:text-subParaFont w-full px-5 py-2.5 text-center
                        {hasErrors || isAnyFieldEmpty || !recaptchaToken
                        ? 'bg-gray-200 cursor-not-allowed'
                        : 'bg-darkColor hover:opacity-80'}"
                      disabled={hasErrors || isAnyFieldEmpty || !recaptchaToken}
                    >
                      Submit
                    </button>
                  {/if}
                </div>
              </div>
            {/if}
          </form>
        </details>
      {/each}
    </div>

    {#if activeState.isOtpSent}
      <NewPopUp isOpen={activeState.isOtpSent}>
        <div
          id="Login"
          class="h-[45%] flex flex-col justify-center items-center"
          in:fly={{ x: 100, duration: 400 }}
        >
          <h1 class="font-FourthHead text-minSubHead">OTP Verification</h1>
          <p class="font-Paragraph text-minParaFont">
            Enter the OTP you received at <br /><span class="font-HeadingBold"
              >{agentData.agentMobile}</span
            >
          </p>
          <div class="w-full pt-5 flex flex-col justify-center items-center">
            <div id="otp" class="flex gap-2">
              {#each otp as digit, index}
                <input
                  id={`otp-input-${index}`}
                  class="h-12 w-12 rounded border border-[#0000003A] bg-white text-center font-Paragraph text-paraFont text-black outline-none focus:border-btnBg"
                  type="number"
                  maxlength="1"
                  bind:value={otp[index]}
                  on:keydown={(e) => {
                    handleBackspace(index, e);
                    handleEnter(e, verifyOTP);
                  }}
                  on:input={(e) => updateDigit(index, e)}
                  autocomplete="one-time-code"
                />
              {/each}
            </div>
            <div class="mt-4 flex w-full justify-center items-center">
              <button
                type="button"
                on:click={() => retryOTP()}
                on:keydown={(e) => handleEnter(e, retryOTP)}
                class="font-FifthHead text-miniSubHead text-[#006EBE]"
                disabled={isResendDisabled}
                >{isResendDisabled
                  ? `Resend OTP in ${countdown}s`
                  : "Resend OTP"}</button
              >
            </div>
            <div class="mt-4 flex justify-center items-center w-full">
              {#if isWaiting}
                <button
                  type="button"
                  class="w-full rounded-full px-[2rem] py-3 font-Paragraph text-subParaFont hover:opacity-90"
                  ><div class="flex text-center">
                    <div class="loader"></div>
                  </div></button
                >
              {:else}
                <button
                  type="button"
                  on:click={() => {
                    verifyOTP();
                  }}
                  on:keydown={(e) => handleEnter(e, verifyOTP)}
                  class="w-full rounded bg-btnBg py-[0.7rem] font-Paragraph text-subParaFont hover:opacity-90"
                  >Verify OTP <span
                    ><i class="fa-regular fa-paper-plane"></i></span
                  ></button
                >
              {/if}
            </div>
          </div>
        </div>
      </NewPopUp>
    {/if}
  </PageFullTextDesign>
</section>

<style>
  /* Vertical scrollbar */
  ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }

  /* Track */
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  /* Handle */
  ::-webkit-scrollbar-thumb {
    background: #fcb650;
  }

  /* Handle on hover */
  ::-webkit-scrollbar-thumb:hover {
    background: #555;
  }

  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    margin: 0;
  }

  .loader {
    width: 20px;
    aspect-ratio: 1;
    display: grid;
    border-radius: 50%;
    background:
      linear-gradient(
          0deg,
          rgb(0 0 0 / 50%) 30%,
          #0000 0 70%,
          rgb(0 0 0 / 100%) 0
        )
        50% / 8% 100%,
      linear-gradient(
          90deg,
          rgb(0 0 0 / 25%) 30%,
          #0000 0 70%,
          rgb(0 0 0 / 75%) 0
        )
        50% / 100% 8%;
    background-repeat: no-repeat;
    animation: l23 1s infinite steps(12);
  }
  .loader::before,
  .loader::after {
    content: "";
    grid-area: 1/1;
    border-radius: 50%;
    background: inherit;
    opacity: 0.915;
    transform: rotate(30deg);
  }
  .loader::after {
    opacity: 0.83;
    transform: rotate(60deg);
  }
  @keyframes l23 {
    100% {
      transform: rotate(1turn);
    }
  }
</style>
