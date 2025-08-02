<script lang="ts">
  import { goto } from "$app/navigation";
  import ApplyMobileModal from "$lib/components/ApplyMobileModal.svelte";
  import InputField from "$lib/components/InputField.svelte";
  // import Apply from "$lib/components/Modal.svelte";
  import { selectedBanks } from "$lib/store/cart/cart";
  import { alertNotification, applicationData } from "$lib/store/stores";
  import { onMount } from "svelte";
  import { fly } from "svelte/transition";
  import { z } from "zod";
  // $:console.log($applicationData)
  export let data;
  // Redirect URL from query params
  let changeContactInfo = false;
  let numberDialog;
  let updatedMobileNumber = "";

  // OTP handling
  let otp = ["", "", "", ""];
  $: otpCode = otp.join("");
  let requestId = "";
  let lastOtpSent = 0;
  const OTP_COOLDOWN = 3000; // 3 seconds
  let countdown = 30;
  let isResendDisabled = true;

  let activeState = {
    newNumber: true,
    isOtpSent: false,
  };

  let isWaiting = false;
  let isLoading = true;
  let mobileError = "";
  $: mobileError;

  function getMobileSchema(previousMobile: number) {
    return z
      .string()
      .regex(/^\d+$/, { message: "Mobile number must contain only numbers" })
      .min(10, { message: "Mobile number must be exactly 10 digits" })
      .max(10, { message: "Mobile number must be exactly 10 digits" })
      .refine((val) => val !== String(previousMobile), {
        message: "New number cannot be the same as the current one.",
      });
  }

  // Miscellaneous
  let widgetData = null;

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
    } catch (error) {
      console.error("Initialization error:", error);

      showAlert(
        "Failed to initialize. Please refresh the page.",
        3000,
        "bg-red-500"
      );
    } finally {
      isLoading = false;
    }
  }

  function sanitizeText(text: string): string {
    const map: Record<"<" | ">" | "&" | '"' | "'", string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&#x27;",
    };

    return text.replace(/[<>&"']/g, (match) => map[match as keyof typeof map]);
  }

  function validateMobile(event?: Event) {
    if (!event) return;

    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, "").slice(0, 10);
    input.value = value;

    updatedMobileNumber = value;
    // console.log(typeof updatedMobileNumber, "updMob");

    const schema = getMobileSchema(data.user.mobileNumber);
    // console.log(typeof data.user.mobileNumber, "prevOne");
    const result = schema.safeParse(value);

    mobileError = result.success
      ? ""
      : result.error.format()._errors[0] || "Invalid mobile number";

    // mobileError = result.success
    //   ? ""
    //   : result.error.format()._errors[0] || "Invalid mobile number";

    // mobileError = result.success ? null : result.error.format();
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

  async function sendOTP() {
    if (Date.now() - lastOtpSent < OTP_COOLDOWN) {
      showAlert(
        "Please wait before requesting another OTP for 3 Seconds",
        3000,
        "text-dangerColor"
      );
      return;
    }

    if (mobileError || !updatedMobileNumber) {
      showAlert("Please enter a valid mobile number", 3000, "text-dangerColor");
      return;
    }

    if (!widgetData) {
      showAlert(
        "Service not initialized. Please refresh.",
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
        body: JSON.stringify({ mobileNumber: Number(updatedMobileNumber) }),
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
      const response = await fetch("/api/Auth/verify-otp-only", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otpCode,
          reqId: requestId,
          newNumber: updatedMobileNumber,
          userName: data.user.name,
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success)
        throw new Error(result.error || "Invalid OTP");

      showAlert("Redirect to dashboard...", 3000, "text-green-500");
      goto("/user/my-application");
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
          mobileNumber: Number(updatedMobileNumber),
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
      // console.info(error.message);

      showAlert("Failed to resend OTP", 3000, "text-dangerColor");
    }
  }

  function handleBackspace(index: number, event: KeyboardEvent) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) {
        (prevInput as HTMLInputElement).focus();
        otp[index - 1] = "";
      }
    }
  }

  function updateDigit(index: number, event: Event) {
    const target = event.target as HTMLInputElement;
    const value = target.value.replace(/\D/g, "").slice(0, 1);
    otp[index] = value;

    if (value && index < otp.length - 1) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) {
        (nextInput as HTMLInputElement).focus();
      }
    }

    if (value && index === otp.length - 1 && otp.every((digit) => digit)) {
      setTimeout(verifyOTP, 300);
    }
  }

  // --- Utility Functions ---
  function handleEnter(event: KeyboardEvent, action: () => void) {
    if (event.key === "Enter") action();
  }

  // $: console.log($applicationData, "app");
  // $: console.log($selectedBanks, "banks");
</script>

<div class="bg-white max-w-[40rem] w-full mx-auto p-[1rem] md:p-[2rem] rounded-lg md:mt-[2rem] shadow-cardShadow">
  <div class="flex flex-col gap-4 items-center">

    <img src="/icons/green-check-icon.png" alt="green-check-icon"  class="h-[4rem] md:h-[6rem] object-cover aspect-circle">

    <h2 class="font-FourthHead text-miniHeadFont md:text-subHeadFont mb-4 text-center">
      Thanks for choosing us!
    </h2>

    <p class="font-SubPara text-minParaFont text-center">
      Please keep the relevant documents ready <span
        class="font-SubPara text-leastMiniFont">(as mentioned in report)</span
      >. Our representative will contact you at
      <span class="font-FourthHead underline underline-offset-4"
        >{data.user.mobileNumber}</span
      > within 24 working hours for further details.
    </p>
    <div>
      <button
        on:click={() => {
          changeContactInfo = true;
          //   checkList = false;
        }}
        class="font-SubPara mt-4 text-linkColor underline underline-offset-4 text-miniParaFont"
      >
        If you wish to update your contact number?
      </button>
    </div>

    <div>
      <button
        class="bg-btnBg hover:opacity-80 text-black rounded-lg py-2 px-3 font-FifthHead text-minParaFont"
        on:click={() => goto("/my-assessment")}
        >Check Assessment</button
      >
    </div>
  </div>
</div>

{#if changeContactInfo}
  <ApplyMobileModal
    bind:showModal={changeContactInfo}
    bind:dialog={numberDialog}
  >
    {#if activeState.isOtpSent}
      <div
        class="flex flex-col justify-between mx-auto carousel-track"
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
                {sanitizeText(updatedMobileNumber)}
                <button
                  type="button"
                  class="ml-2 text-linkColor"
                  on:click={() => {
                    activeState.isOtpSent = false;
                    activeState.newNumber = true;
                  }}
                  aria-label="Edit mobile number"
                >
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>
              </p>
            </div>
          </div>
          <div class="w-full pt-5 flex flex-col justify-center items-center">
            <div id="otp" class="flex gap-2">
              {#each otp as _, index}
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
    {:else if activeState.newNumber}
      <div class="flex flex-col gap-2 justify-between mx-auto carousel-track">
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

        <div
          class="flex flex-col gap-2 items-center justify-center pt-2 w-full"
        >
          <div class="w-full">
            <InputField
              inputType="text"
              name="userMobile"
              bind:bindValue={updatedMobileNumber}
              onInputHandler={validateMobile}
              onChangeHandler={sendOTP}
              label="Updated mobile number"
              iconSrc="/icons/phone-icon.svg"
              altIcon="phone-icon"
            />
            {#if mobileError}
              <p
                class="font-SubPara text-miniParaFont md:text-minParaFont text-start py-1 text-dangerColor"
              >
                {mobileError}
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
    {/if}
  </ApplyMobileModal>
{/if}

<style>
  .carousel-track {
    scrollbar-width: none;
  }
  .carousel-track::-webkit-scrollbar {
    display: none;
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
