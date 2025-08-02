<script lang="ts">
  import { goto } from "$app/navigation";
  import { signupSchema } from "$lib/formValidationSchema";
  import { alertNotification } from "$lib/store/stores";
  import { onMount } from "svelte";
  import { fly } from "svelte/transition";
  import { page } from "$app/state";
  import InputField from "$lib/components/InputField.svelte";
  import NewSelect from "$lib/components/NewSelect.svelte";
  import Button from "$lib/components/Button.svelte";
  import { tick } from "svelte";
  // Redirect URL from query params
  let redirectUrl = page.url.searchParams.get("redirect");

  // State management
  let activeState = {
    login: false,
    register: false,
    isOtpSent: false,
    isForeigner: false,
  };
  let isLoading = true;
  let isWaiting = false;

  // Form data and validation
  let formData = {
    userMobile: "",
    userName: "",
    userEmail: "",
    userGender: "",
    userOccupation: "",
  };
  let errors = {};
  const occupationTypes = ["Government Job", "Private Job", "Self-employed"];
  const genderTypes = ["Male", "Female", "Other"];

  // OTP handling
  let otp = ["", "", "", ""];
  $: otpCode = otp.join("");
  let requestId = "";
  let lastOtpSent = 0;
  const OTP_COOLDOWN = 30000; // 30 seconds
  let countdown = 30;
  let isResendDisabled = true;

  // Location and foreigner status
  let country = "";
  let nri = false;
  let visitor = false;
  $: isButtonEnabled = nri || visitor;

  // Miscellaneous
  $: widgetData = null;
  let currentYear = new Date().getFullYear();
  // $: console.log(widgetData, "data");
  // --- Initialization ---
  onMount(async () => {
    await initializeComponent();
  });

  export function showAlert(
    message: string,
    duration: number = 3000,
    color: string = "text-green-500"
  ) {
    alertNotification.set({ message, color });

    setTimeout(() => {
      alertNotification.set(null);
    }, duration);
  }

  async function initializeComponent() {
    isLoading = true;
    try {
      // Fetch widget initialization
      const widgetResponse = await fetch("/api/Auth/init-widget");
      if (!widgetResponse.ok) throw new Error("Failed to initialize widget");
      const widgetResult = await widgetResponse.json();
      if (!widgetResult.success)
        throw new Error(widgetResult.error || "Widget init failed");
      widgetData = widgetResult.widgetData;

      // Fetch user location
      const locationResponse = await fetch("/api/check-location");
      if (!locationResponse.ok) throw new Error("Failed to fetch location");
      const locationData = await locationResponse.json();
      country = locationData.location?.country || "Unknown";

      // Set initial state based on location
      activeState.isForeigner = country !== "IN";
      if (!activeState.isForeigner) activeState.login = true;
    } catch (error) {
      console.error("Initialization error:", error);
      // addToast(
      //   "IP blocked. Try again in 24 hours or contact us.",
      //   "bg-red-400",
      //   "fa-solid fa-circle-exclamation"
      // );
      showAlert(
        "IP blocked. Try again in 24 hours or contact us.",
        3000,
        "bg-red-500"
      );
      activeState.login = true; // Fallback to login
    } finally {
      isLoading = false;
    }
  }

  // --- Security Functions ---
  function isSafeRedirect(url) {
    const allowedDomains = [
      "digitaldsav4.vercel.app",
      "digitaldsa.com",
      "localhost",
    ];
    try {
      const parsed = new URL(url, window.location.origin);
      return allowedDomains.some(
        (domain) =>
          parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`)
      );
    } catch {
      return false;
    }
  }

  function sanitizeText(text) {
    return text.replace(
      /[<>&"']/g,
      (match) =>
        ({
          "<": "&lt;",
          ">": "&gt;",
          "&": "&amp;",
          '"': "&quot;",
          "'": "&#x27;",
        })[match]
    );
  }

  // --- Form Validation and Submission ---
  function validateMobile(event) {
    const value = event.target.value.replace(/\D/g, "").slice(0, 10);
    formData.userMobile = value;
    const result = signupSchema.safeParse({ userMobile: formData.userMobile });

    errors.userMobile = result.success
      ? null
      : result.error.format().userMobile;
  }

  async function handleRegistrationSubmit() {
    const validation = signupSchema.safeParse(formData);
    if (!validation.success) {
      errors = { ...validation.error.format() };
      return;
    }

    errors = {};
    isWaiting = true;
    try {
      const response = await fetch("/api/Auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          userMobile: Number(formData.userMobile),
        }),
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Registration failed");
      showAlert(
        "Registration successful. Redirecting...",
        3000,
        "text-green-500"
      );

      redirectAfterSuccess();
    } catch (error) {
      // addToast(
      //   sanitizeText(error.message || "An error occurred during registration"),
      //   "bg-red-400",
      //   "fa-solid fa-circle-exclamation"
      // );
      showAlert("An error occurred during registration", 3000, "text-dangerColor");
    } finally {
      isWaiting = false;
    }
  }

  // --- OTP Functions ---
  async function sendOTP() {
    if (Date.now() - lastOtpSent < OTP_COOLDOWN) {
      showAlert(
        "Please wait before requesting another OTP for 3 Seconds",
        3000,
        "text-dangerColor"
      );
      return;
    }

    if (errors.userMobile || !formData.userMobile) {
      showAlert("Please enter a valid mobile number", 3000, "text-dangerColor");
      return;
    }

    if (!widgetData) {
      showAlert(
        "IP blocked. Try again in 24 hours or contact us.",
        3000,
        "text-dangerColor"
      );
      return;
    }

    isWaiting = true;
    try {
      const response = await fetch("/api/Auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobileNumber: Number(formData.userMobile) }),
      });
      const result = await response.json();

      if (!response.ok || !result.success)
        throw new Error(result.message || "Failed to send OTP");

      requestId = result.requestId || "";
      activeState.isOtpSent = true;
      startCountdown();
      lastOtpSent = Date.now();
      showAlert("OTP sent successfully", 3000, "text-green-500");

      // Focus first OTP input
       await tick();
      document.getElementById("otp-input-0")?.focus();
    } catch (error) {
      showAlert("Failed to send OTP", 3000, "text-dangerColor");
    } finally {
      isWaiting = false;
    }
  }

  async function verifyOTP() {
    if (otpCode.length !== 4 || !/^\d{4}$/.test(otpCode)) {
      showAlert("Please enter a valid 4-digit OTP", 3000, "text-dangerColor");
      return;
    }

    if (!requestId) {
      showAlert(
        "Session expired. Please request a new OTP.",
        3000,
        "text-dangerColor"
      );
      return;
    }

    isWaiting = true;
    try {
      const response = await fetch("/api/Auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otpCode,
          reqId: requestId,
          mobileNumber: Number(formData.userMobile),
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success)
        throw new Error(result.error || "Invalid OTP");

      if (!result.userExists) {
        activeState.register = true;
        activeState.isOtpSent = false;

        showAlert("Please complete your registration", 3000, "text-green-500");
      } else {
        showAlert("Login successful!", 3000, "text-green-500");
        redirectAfterSuccess();
      }
    } catch (error) {
      showAlert("Invalid OTP. Please try again.", 3000, "text-dangerColor");
    } finally {
      isWaiting = false;
    }
  }

  async function retryOTP() {
    if (Date.now() - lastOtpSent < OTP_COOLDOWN || !requestId) return;

    try {
      const response = await fetch("/api/Auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reqId: requestId,
          mobileNumber: Number(formData.userMobile),
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success)
        throw new Error(result.error || "Failed to resend OTP");

      requestId = result.requestId || requestId;
      lastOtpSent = Date.now();
      startCountdown();
      showAlert("OTP resent successfully", 3000, "text-green-500");
    } catch (error) {
      showAlert("Failed to resend OTP", 3000, "text-dangerColor");
    }
  }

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
    if (value && index === otp.length - 1 && otp.every((digit) => digit)) {
      setTimeout(verifyOTP, 300);
    }
  }

  function handleBackspace(index, event) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`).focus();
      otp[index - 1] = "";
    }
  }

  // --- Utility Functions ---
  function handleEnter(event, action) {
    if (event.key === "Enter") action();
  }

  function proceed() {
    if (activeState.isForeigner && (nri || visitor || (nri && visitor))) {
      activeState.isForeigner = false;
      activeState.login = true;
    }
  }

  function redirectAfterSuccess() {
    if (redirectUrl && isSafeRedirect(redirectUrl)) {
      goto(redirectUrl);
    } else {
      window.location.href = "/";
    }
  }
</script>

<svelte:head>
  <title>Login - Digital DSA</title>
  <meta
    name="description"
    content="Login to your Digital DSA account using your mobile number. Secure and easy access to loan comparison services."
  />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
</svelte:head>

<section
  class="relative z-50 flex h-screen flex-col items-center justify-center gap-4 p-2 md:p-4 font-FifthHead overflow-hidden bg-gray-100"
>
  {#if isLoading}
    <div class="flex justify-center items-center h-screen">
      <div class="loader" aria-label="Loading"></div>
    </div>
  {:else if !widgetData}
    <div
      class=" mx-auto w-full md:w-[27rem] rounded-2xl bg-white shadow-[16px_16px_10px_rgba(0,0,0,0.2)] flex flex-col justify-start no-scrollBar overflow-auto"
    >
      <!-- Logo -->

      <div class=" w-full flex justify-center p-1 md:p-4 bg-dangerColor">
        <img src="/icons/danger.svg" alt="" class="h-16" />
      </div>

      <!-- Content -->
      <div class="flex flex-col gap-[3rem] px-2 pt-2">
        <div
          class="h-[45%] space-y-4 flex flex-col justify-between items-center"
          id="Login"
        >
          <h2 class="text-center text-subHeadFont tracking-tighter">
            Warning!
          </h2>
          <p
            class="font-Paragraph text-miniSubHead italic text-gray-500 mx-auto"
          >
            Access Denied: Your IP has been temporarily blocked. Please contact
            our support team for assistance or try again after 24 hours.
          </p>
        </div>
        <div class="mx-auto pt-4">
          <Button
            btnClassStyle="text-white p-2 "
            btnName="Contact us"
            btnColor="#ef4444"
            btnBorder="#ffffff"
            link="/contact"
          />
        </div>
      </div>
    </div>
  {:else}
    <div
      class="container relative mx-auto w-full md:w-[27rem] rounded bg-white shadow-[rgba(0,0,0,0.2)_0px_3px_5px_-1px,rgba(0,0,0,0.14)_0px_5px_8px_0px,rgba(0,0,0,0.12)_0px_1px_14px_0px] p-1 md:p-4 flex flex-col justify-start no-scrollBar"
    >
      <!-- Logo -->
      <div>
        <a
          href="/"
          class="logo mx-auto z-20 flex w-fit flex-col items-center p-2"
        >
          <svg
            class="companyLogo h-[3rem]"
            viewBox="0 0 240 308"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            ><path
              d="M30.5 169.5H2H1V199C2.45627 205.335 3.18626 207.48 4.5 211.5C10.2202 222.646 13.4274 228.895 19 235C39.5123 255.816 50.7544 265.268 70.5 279.5C87.3287 291.375 97.2975 297.277 116 306.5V274C92.8974 261.06 80.6435 253.672 64 239.5C50.4881 228.981 43.961 221.47 34 205.5L30.5 193C29 180.5 30.5 169.5 30.5 169.5Z"
              class="fill-black"
            ></path><path
              d="M124 306.5V274L165.5 247C179.805 236.01 187.611 228.744 201 213C204.175 208.231 210 196 210 194.5V169.5H239V199C233.698 218.887 228.069 228.559 214 243C199.055 258.965 189.501 267.594 167 281.5C163.581 284.496 159.145 287.427 144.5 296C129.927 304.406 129.996 303.717 124 306.5Z"
              class="fill-black"
            ></path><path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M2 22L116 1V265C96.5556 254.068 73 236 73 236C73 236 50.1412 216.703 38 196V44.5L30.5 45.5V139.5H2V22ZM86 36.5L67.5 40V189.5C75.2471 199.395 79.1562 202.72 86 208V36.5Z"
              class="fill-black"
            ></path><path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M124 1V265C145.836 252.997 172 232.5 172 232.5C186.975 219.923 193.076 212.553 201 199L203 193V44.5L210 47.5V139.5H239V21L124 1ZM172 40L153.5 36.5V208L172 189.5V40Z"
              class="fill-black"
            ></path><path
              d="M30.5 193C29 180.5 30.5 169.5 30.5 169.5H2H1V199C2.45627 205.335 3.18626 207.48 4.5 211.5C10.2202 222.646 13.4274 228.895 19 235C39.5123 255.816 50.7544 265.268 70.5 279.5C87.3287 291.375 97.2975 297.277 116 306.5V274C92.8974 261.06 80.6435 253.672 64 239.5C50.4881 228.981 43.961 221.47 34 205.5M30.5 193C30.5 193 32.6332 200.618 34 205.5M30.5 193L34 205.5M210 169.5H239V199C233.698 218.887 228.069 228.559 214 243C199.055 258.965 189.501 267.594 167 281.5C163.581 284.496 159.145 287.427 144.5 296C129.927 304.406 129.996 303.717 124 306.5V274L165.5 247C179.805 236.01 187.611 228.744 201 213C204.175 208.231 210 196 210 194.5M210 169.5C210 169.5 210 193 210 194.5M210 169.5V194.5M2 22L116 1V265C96.5556 254.068 73 236 73 236C73 236 50.1412 216.703 38 196V44.5L30.5 45.5V139.5H2V22ZM67.5 40L86 36.5V208C79.1562 202.72 75.2471 199.395 67.5 189.5V40ZM124 1V265C145.836 252.997 172 232.5 172 232.5C186.975 219.923 193.076 212.553 201 199L203 193V44.5L210 47.5V139.5H239V21L124 1ZM153.5 36.5L172 40V189.5L153.5 208V36.5Z"
              stroke="white"
            ></path></svg
          >
          <div class="flex flex-col items-center justify-center">
            <p
              class="font-FifthHead text-minParaFont md:text-miniSubHead text-black"
            >
              Digital DSA
            </p>
            <p class="font-Paragraph text-[0.6rem] text-black">
              powered by E Yantrik
            </p>
          </div>
        </a>
      </div>

      <!-- Content -->
      <div class="flex flex-col p-2">
        {#if activeState.register}
          <div
            id="signup"
            class="flex flex-col gap-2 md:gap-4 relative"
            in:fly={{ x: 100, duration: 400 }}
            out:fly={{ x: -100, duration: 400 }}
          >
            <h1
              class="mb-2 font-FourthHead text-miniSubHead md:text-minSubHead"
            >
              Profile Setup
            </h1>
            <div class="flex w-full flex-col gap-4">
              <InputField
                inputType="text"
                name="userName"
                bind:bindValue={formData.userName}
                label="Enter name"
                iconSrc="/icons/user.svg"
                altIcon="user-icon"
                imgClass="bg-btnBg"
              />
              {#if errors.userName}<p
                  class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                >
                  {errors.userName._errors[0]}
                </p>{/if}
              <InputField
                inputType="text"
                name="userEmail"
                bind:bindValue={formData.userEmail}
                label="Enter email"
                iconSrc="/icons/mail.svg"
                altIcon="mail-icon"
                imgClass="bg-btnBg"
              />
              {#if errors.userEmail}<p
                  class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                >
                  {errors.userEmail._errors[0]}
                </p>{/if}

              <NewSelect
                showOptionsHeight=" "
                placeholder="Your gender"
                options={genderTypes}
                bind:selectedValue={formData.userGender}
                icon="/icons/gender.svg"
                iconBg="bg-btnBg"
                optionListClass="hover:bg-darkColor hover:text-white"
              />

              {#if errors.userGender}<p
                  class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                >
                  {errors.userGender._errors[0]}
                </p>{/if}
              <NewSelect
                showOptionsHeight=" "
                placeholder="Your occupation"
                options={occupationTypes}
                bind:selectedValue={formData.userOccupation}
                icon="/icons/work.svg"
                iconBg="bg-btnBg"
                optionListClass="hover:bg-darkColor hover:text-white"
              />
              {#if errors.userOccupation}<p
                  class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                >
                  {errors.userOccupation._errors[0]}
                </p>{/if}

              <div
                class="flex flex-col gap-2 w-full justify-center items-center"
              >
                {#if isWaiting}
                  <button
                    type="button"
                    class="w-full px-[2rem] py-3 font-Paragraph text-minParaFont md:text-subParaFont bg-btnBg/30 cursor-not-allowed"
                    disabled
                  >
                    <div class="flex justify-center text-center">
                      <div class="loader" aria-label="Loading"></div>
                    </div>
                  </button>
                {:else}
                  <button
                    type="submit"
                    on:click={handleRegistrationSubmit}
                    on:keydown={(e) => handleEnter(e, handleRegistrationSubmit)}
                    class="w-full bg-btnBg p-3 font-Paragraph text-minParaFont md:text-subParaFont hover:opacity-90"
                    aria-label="Complete registration"
                  >
                    Complete <i class="fa-regular fa-paper-plane"></i>
                  </button>
                {/if}
                {#if $alertNotification}
                  <p
                    class="font-SubPara text-leastMiniFont {$alertNotification.color ||
                      'text-green-500'}"
                  >
                    {$alertNotification.message}
                  </p>
                {/if}
              </div>
            </div>
          </div>
        {:else if activeState.isOtpSent}
          <div
            id="Login"
            class="h-[45%] flex flex-col justify-between w-full mx-auto"
            in:fly={{ x: 100, duration: 400 }}
          >
            <div class="container">
              <div class="flex flex-col justify-center mx-auto text-center">
                <h1 class="font-FourthHead text-miniSubHead md:text-minSubHead">
                  OTP Verification
                </h1>
                <p class="font-SubPara text-minParaFont">
                  Enter the OTP you received at
                </p>
                <div class="relative">
                  <p class="font-FourthHead">
                    {sanitizeText(formData.userMobile)}
                    <button
                      type="button"
                      class="ml-2 text-linkColor"
                      on:click={() => {
                        activeState.isOtpSent = false;
                        activeState.login = true;
                      }}
                      aria-label="Edit mobile number"
                    >
                      <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                  </p>
                </div>
              </div>
              <div
                class="w-full pt-5 flex flex-col justify-center items-center"
              >
                <div id="otp" class="flex gap-2">
                  {#each otp as digit, index}
                    <input
                      id={`otp-input-${index}`}
                      class="h-12 w-12 rounded border border-[#0000003A] bg-white text-center font-Paragraph text-paraFont text-black outline-none focus:border-btnBg"
                      type="text"
                      inputmode="numeric"
                      pattern="[0-9]*"
                      maxlength="1"
                      bind:value={otp[index]}
                      on:keydown={(e) => {
                        handleBackspace(index, e);
                        handleEnter(e, verifyOTP);
                      }}
                      on:input={(e) => updateDigit(index, e)}
                      autocomplete="one-time-code"
                      aria-label={`OTP digit ${index + 1}`}
                    />
                  {/each}
                </div>
                <div class="mt-4 flex w-full justify-center items-center">
                  <button
                    type="button"
                    on:click={retryOTP}
                    on:keydown={(e) => handleEnter(e, retryOTP)}
                    class="font-FifthHead text-subParaFont text-linkColor"
                    disabled={isResendDisabled}
                    aria-label={isResendDisabled
                      ? `Resend OTP in ${countdown} seconds`
                      : "Resend OTP"}
                  >
                    {isResendDisabled
                      ? `Resend OTP in ${countdown}s`
                      : "Resend OTP"}
                  </button>
                </div>
                <div
                  class="mt-4 flex flex-col gap-2 justify-center items-center w-full"
                >
                  {#if isWaiting}
                    <button
                      type="button"
                      class="w-full px-[2rem] py-3 font-Paragraph text-minParaFont md:text-subParaFont bg-btnBg/30 cursor-not-allowed"
                      disabled
                    >
                      <div class="flex justify-center text-center">
                        <div class="loader" aria-label="Loading"></div>
                      </div>
                    </button>
                  {:else}
                    <button
                      type="button"
                      on:click={verifyOTP}
                      on:keydown={(e) => handleEnter(e, verifyOTP)}
                      class="w-full bg-btnBg p-3 font-Paragraph text-minParaFont md:text-subParaFont hover:opacity-90"
                      aria-label="Verify OTP"
                    >
                      Verify OTP <i class="fa-regular fa-paper-plane"></i>
                    </button>
                  {/if}

                  {#if $alertNotification}
                    <p
                      class="font-SubPara text-leastMiniFont {$alertNotification.color ||
                        'text-green-500'}"
                    >
                      {$alertNotification.message}
                    </p>
                  {/if}
                </div>
              </div>
            </div>
          </div>
        {:else if activeState.isForeigner}
          <div class="p-2 text-center">
            <h2 class="text-2xl font-bold text-gray-900">Access Notice</h2>

            <p class="font-Paragraph text-minParaFont text-gray-700 mt-4">
              This site is meant for <span class="font-bold text-red-600"
                >Indian residents only.</span
              >
            </p>

            <p class="font-Paragraph text-minParaFont text-gray-600 mt-2">
              If you are an NRI, you can access the platform only if you have an
              Indian mobile number. Alternatively, you may proceed through a
              General Power of Attorney (GPA) who is an Indian resident with an
              Indian mobile number.
            </p>

            <p class="font-Paragraph text-minParaFont text-gray-600 mt-2">
              Our services compare <span class="font-bold"
                >only Indian banks</span
              > and financial institutions.
            </p>

            <div
              class="mt-4 p-4 bg-yellow-100 border border-yellow-400 rounded-md"
            >
              <p class="text-yellow-800 font-Paragraph text-minParaFont">
                It looks like you are accessing this site from outside India or
                through a VPN.
              </p>
              <p class="text-yellow-700 font-Paragraph text-minParaFont mt-1">
                Please disable your VPN or select one of the options below to
                proceed.
              </p>
            </div>

            <div class="mt-4 text-left">
              <label
                class="flex items-center space-x-2 cursor-pointer font-Paragraph text-minParaFont"
              >
                <input
                  type="checkbox"
                  bind:checked={nri}
                  class="form-checkbox text-blue-500 w-5 h-5"
                />
                <span class="text-gray-700">
                  I am an NRI with an Indian mobile number
                </span>
              </label>

              <label
                class="flex items-center space-x-2 mt-2 cursor-pointer font-Paragraph text-minParaFont"
              >
                <input
                  type="checkbox"
                  bind:checked={visitor}
                  class="form-checkbox text-blue-500 w-5 h-5"
                />
                <span class="text-gray-700">
                  I am temporarily visiting outside India
                </span>
              </label>
            </div>

            <button
              on:click={proceed}
              type="button"
              id="confirm-btn"
              class="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              disabled={!isButtonEnabled}
            >
              Confirm & Proceed
            </button>

            <div class="mt-4 text-sm text-gray-600">
              If you are in India and still seeing this message, try disabling
              your VPN.
            </div>
          </div>
        {:else if activeState.login}
          <div
            class="h-[45%] space-y-3 flex flex-col justify-between mx-auto"
            id="Login"
          >
            <div class="container pt-4">
              <div class="content-center items-center justify-center">
                <div>
                  <InputField
                    inputType="text"
                    name="userMobile"
                    bind:bindValue={formData.userMobile}
                    onInputHandler={validateMobile}
                    onChangeHandler={sendOTP}
                    label="Enter mobile number"
                    numIcon="+91"
                    imgClass="bg-btnBg"
                  />
                  {#if errors.userMobile}
                    <p
                      class="font-SubPara text-[0.7rem] md:text-minParaFont text-start py-1 text-dangerColor"
                    >
                      {errors.userMobile._errors[0]}
                    </p>
                  {/if}
                </div>
                <div class="mt-4 flex flex-col gap-2 w-full">
                  {#if isWaiting}
                    <button
                      type="button"
                      class="w-full px-[2rem] py-3 font-Paragraph text-minParaFont md:text-subParaFont bg-btnBg/30 cursor-not-allowed"
                      disabled
                    >
                      <div class="flex justify-center text-center">
                        <div class="loader" aria-label="Loading"></div>
                      </div>
                    </button>
                  {:else}
                    <button
                      on:click={sendOTP}
                      on:keydown={(e) => handleEnter(e, sendOTP)}
                      class="w-full bg-btnBg p-3 font-Paragraph text-minParaFont md:text-subParaFont hover:opacity-90"
                      aria-label="Get OTP"
                    >
                      Get OTP <i class="fa-regular fa-paper-plane"></i>
                    </button>
                  {/if}
                  {#if $alertNotification}
                    <p
                      class="font-SubPara text-leastMiniFont {$alertNotification.color ||
                        ''}"
                    >
                      {$alertNotification.message}
                    </p>
                  {/if}
                </div>
              </div>
            </div>
            <p
              class="font-Paragraph text-minParaFont text-gray-500 pt-[1rem] bottom-6 mx-auto"
            >
              By proceeding, you confirm that you have read and agree to our <a
                href="/terms-conditions"
                class="underline text-linkColor">Terms and Conditions</a
              >. You also acknowledge that you have reviewed our
              <a href="/privacy-policy" class="underline text-linkColor"
                >Privacy Policy</a
              >.
            </p>
          </div>
        {/if}
      </div>
    </div>

    <div class="text-center font-Paragraph text-minParaFont space-y-3">
      <div
        class="flex flex-col items-center justify-center gap-1 lg:flex-row text-gray-500"
      >
        <p>
          © 2018-{currentYear}. All rights reserved by E YANTRIK for Digital
          DSA.
        </p>
      </div>
    </div>
  {/if}
</section>

<style>
  .no-scrollBar::-webkit-scrollbar {
    display: none;
  }

  /* Hide scrollbar for IE, Edge and Firefox */
  .no-scrollBar {
    -ms-overflow-style: none; /* IE and Edge */
    scrollbar-width: none; /* Firefox */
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
