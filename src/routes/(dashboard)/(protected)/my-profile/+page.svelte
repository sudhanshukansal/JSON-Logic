<script lang="ts">
  import InputField from "$lib/components/InputField.svelte";
  import NewSelect from "$lib/components/NewSelect.svelte";
  import { fade } from "svelte/transition";
  import { onMount } from "svelte";
  import ToastStack from "$lib/components/Toast.svelte";
  import { addToast } from "$lib/store/stores";
  import { z } from "zod";
  import Seo from "$lib/components/Seo.svelte";
  import { CircleCheckBig } from "lucide-svelte";

  export let data;
  let isEditable = false;
  let isLoading = false;
  let submitError = "";
  let submitSuccess = "";
  let userData = {};
  let widgetData: any = null;

  // --- OTP Functions ---
  let lastOtpSent = 0;
  const OTP_COOLDOWN = 30000;
  let isWaiting = false;
  let requestId = "";
  let isOtpSent = false;

  // --------counter ---------------
  let isResendDisabled = true;
  let countdown = 30;
  let countdownTimer: ReturnType<typeof setInterval> | null = null;

  // ---------OTP------------------
  let otp = ["", "", "", ""];
  $: otpCode = otp.join("");
  $: otpError =
    otpCode.length === 4 && !/^\d{4}$/.test(otpCode)
      ? "Please enter a valid 4-digit OTP"
      : "";

  interface FormData {
    name: string;
    email: string;
    mobileNumber: string;
    address: string;
    city: string;
    country: string;
    state: string;
    zipcode: string;
    gender: string;
    occupation: string;
    isWhatsappSame: boolean;
    whatsappNumber: string;
  }

  let formData: FormData = {
    name: "",
    email: "",
    mobileNumber: "",
    address: "",
    city: "",
    country: "",
    state: "",
    zipcode: "",
    gender: "",
    occupation: "",
    isWhatsappSame: true,
    whatsappNumber: "",
  };

  let errorObject = {
    name: "",
    email: "",
    mobileNumber: "",
    address: "",
    city: "",
    country: "",
    state: "",
    zipcode: "",
    gender: "",
    occupation: "",
    whatsappNumber: "",
  };

  const formSchema = z
    .object({
      name: z.string().min(2, "Name must be at least 2 characters"),
      email: z.string().email("Invalid email address"),
      mobileNumber: z
        .string()
        .regex(/^\d{10,15}$/, "Mobile number must be 10-15 digits"),
      address: z.string().min(5, "Address must be at least 5 characters"),
      city: z.string().min(2, "City is required"),
      country: z.string().min(2, "Country is required"),
      state: z.string().min(2, "State is required"),
      zipcode: z.string().regex(/^\d{6}$/, "Zipcode must be 6 digits"),
      gender: z.enum(["Male", "Female", "Other"], {
        message: "Gender is required",
      }),
      occupation: z.enum(
        ["Government Job", "Private Job", "Business", "Other"],
        {
          message: "Occupation is required",
        }
      ),
      isWhatsappSame: z.boolean(),
      whatsappNumber: z
        .string()
        .regex(/^\d{10,15}$/, "Invalid WhatsApp number")
        .optional(),
    })
    .refine(
      (data) =>
        data.isWhatsappSame || (!data.isWhatsappSame && data.whatsappNumber),
      {
        message: "WhatsApp number is required if different from mobile",
        path: ["whatsappNumber"],
      }
    );

  onMount(async () => {
    if (data?.Applications) {
      userData = JSON.parse(data.Applications);

      formData = {
        ...formData,
        ...userData,
        isWhatsappSame: userData?.isWhatsappSame ?? true,
      };
    }
  });

  $: if (submitError || submitSuccess) {
    setTimeout(() => {
      submitError = "";
      submitSuccess = "";
    }, 5000);
  }

  function enableEdit() {
    isEditable = true;
    submitError = "";
    submitSuccess = "";
  }

  function cancelEdit() {
    isEditable = false;
    submitError = "";
    submitSuccess = "";
    if (data?.Applications) {
      formData = {
        ...formData,
        ...userData,
        isWhatsappSame: userData?.isWhatsappSame ?? true,
      };
    }
  }

  $: parsedFormData = {
    ...formData,
    mobileNumber: String(formData.mobileNumber),
    whatsappNumber: String(formData.whatsappNumber),
  };

  function validateForm(): boolean {
    errorObject = {
      name: "",
      email: "",
      mobileNumber: "",
      address: "",
      city: "",
      country: "",
      state: "",
      zipcode: "",
      gender: "",
      occupation: "",
      whatsappNumber: "",
    };

    const result = formSchema.safeParse(parsedFormData);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        errorObject[issue.path[0]] = issue.message;
      });
      return false;
    }
    return true;
  }

  async function handleSubmit() {
    if (!validateForm()) {
      return;
    }
    isLoading = true;
    try {
      const response = await fetch(`/api/my-profile/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedFormData),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(
          result.error || response.statusText || "Failed to update profile"
        );
      }
      submitSuccess = "Profile updated successfully";
      isEditable = false;
      addToast(
        "Profile updated successfully",
        "bg-green-500",
        "fa-solid fa-check"
      );
    } catch (error: any) {
      submitError = error.message || "Failed to update profile";
      addToast(
        error.message || "Failed to update profile",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isLoading = false;
    }
  }

  $: if (formData.isWhatsappSame == true) {
    formData.whatsappNumber = formData.mobileNumber;
    errorObject.whatsappNumber = "";
  }

  async function initializeComponent() {
    isLoading = true;
    try {
      const widgetResponse = await fetch(`/api/Auth/init-widget`);
      if (!widgetResponse.ok) {
        if (widgetResponse.status === 429) {
          throw new Error("Too many requests. Try again later.");
        }
        throw new Error(
          widgetResponse.statusText || "Failed to initialize widget"
        );
      }
      const widgetResult = await widgetResponse.json();
      if (!widgetResult.success) {
        throw new Error(widgetResult.error || "Widget init failed");
      }
      widgetData = widgetResult.widgetData;
      if (!widgetData) throw new Error("Invalid widget data");
    } catch (error: any) {
      console.error("Initialization error:", error);
      addToast(
        error.message.includes("Too many requests")
          ? "IP blocked. Try again in 24 hours or contact us."
          : error.message || "Initialization failed",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isLoading = false;
    }
  }

  async function sendOTP() {
    if (Date.now() - lastOtpSent < OTP_COOLDOWN) {
      addToast(
        "Please wait before requesting another OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }
    const sanitizedMobile = String(formData.mobileNumber).replace(/\D/g, "");
    if (!/^\d{10,15}$/.test(sanitizedMobile)) {
      addToast(
        "Invalid mobile number",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    if (!widgetData) {
      await initializeComponent();
      if (!widgetData) {
        submitError = "IP blocked. Try again in 24 hours or contact us.";
        return;
      }
    }

    try {
      isLoading = true;
      isWaiting = true;
      const userCheckResponse = await fetch(`/api/my-profile/isMobileExist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobileNumber: formData.mobileNumber,
        }),
      });
      const userCheckResult = await userCheckResponse.json();
      if (userCheckResult.userExists) {
        submitError = "Mobile number already exists";
        return;
      }

      const response = await fetch(`/api/Auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobileNumber: formData.mobileNumber }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || response.statusText || "Failed to send OTP"
        );
      }

      requestId = result.requestId || "";
      startCountdown();
      lastOtpSent = Date.now();
      isOtpSent = true;
      addToast("OTP sent successfully", "bg-green-500", "fa-solid fa-check");
      document.getElementById("otp-input-0")?.focus();
    } catch (error: any) {
      isOtpSent = false;
      addToast(
        error.message.includes("network")
          ? "Network error. Please check your connection."
          : error.message || "Failed to send OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isLoading = false;
      isWaiting = false;
    }
  }

  function startCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }

    isResendDisabled = true;
    countdown = 30;
    countdownTimer = setInterval(() => {
      if (countdown > 0) countdown--;
      else {
        if (countdownTimer) {
          clearInterval(countdownTimer);
          countdownTimer = null;
        }
        isResendDisabled = false;
      }
    }, 1000);
  }

  onMount(() => {
    return () => {
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
    };
  });

  function handleBackspace(index: number, event: KeyboardEvent) {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-input-${index - 1}`)?.focus();
      otp[index - 1] = "";
    }
  }

  function handleEnter(event: KeyboardEvent, action: () => void) {
    if (event.key === "Enter") action();
  }

  function handlePaste(event: ClipboardEvent) {
    const pasted = event.clipboardData
      ?.getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);
    if (pasted && pasted.length === 4) {
      otp = pasted.split("");
      document.getElementById("otp-input-3")?.focus();
      setTimeout(verifyOTP, 300);
    }
  }

  function updateDigit(index: number, event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, "").slice(0, 1);
    otp[index] = value;
    if (value && index < otp.length - 1) {
      document.getElementById(`otp-input-${index + 1}`)?.focus();
    }
    if (value && index === otp.length - 1 && otp.every((digit) => digit)) {
      setTimeout(verifyOTP, 300);
    }
  }

  async function verifyOTP() {
    if (otpCode.length !== 4 || !/^\d{4}$/.test(otpCode)) {
      addToast(
        "Please enter a valid 4-digit OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    if (!requestId) {
      addToast(
        "Session expired. Please request a new OTP.",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    isLoading = true;
    isWaiting = true;
    try {
      const response = await fetch(`/api/my-profile/verifyOtp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpCode, reqId: requestId }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || response.statusText || "Invalid OTP");
      }

      otp = ["", "", "", ""];
      isOtpSent = false;
      requestId = "";
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      isResendDisabled = false;

      addToast(
        "Mobile number verified successfully",
        "bg-green-500",
        "fa-solid fa-check"
      );
    } catch (error: any) {
      addToast(
        error.message === "Invalid OTP"
          ? "Invalid OTP. Please try again."
          : error.message || "Verification failed",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isLoading = false;
      isWaiting = false;
    }
  }

  async function retryOTP() {
    if (Date.now() - lastOtpSent < OTP_COOLDOWN || !requestId) {
      addToast(
        "Please wait before requesting another OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
      return;
    }

    isLoading = true;
    isWaiting = true;
    try {
      const response = await fetch(`/api/Auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reqId: requestId,
          mobileNumber: formData.mobileNumber,
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || response.statusText || "Failed to resend OTP"
        );
      }

      otp = ["", "", "", ""];
      requestId = result.requestId || requestId;
      lastOtpSent = Date.now();
      startCountdown();
      addToast("OTP resent successfully", "bg-green-500", "fa-solid fa-check");
      document.getElementById("otp-input-0")?.focus();
    } catch (error: any) {
      addToast(
        error.message || "Failed to resend OTP",
        "bg-red-400",
        "fa-solid fa-circle-exclamation"
      );
    } finally {
      isLoading = false;
      isWaiting = false;
    }
  }
</script>

<Seo
  title="My Profile - Digital DSA"
  description="Update your profile details and preferences on your personalized dashboard."
  keywords="profile, preferences, digital dsa, user dashboard"
  author="Digital DSA Team"
  image="/images/profile.png"
  url="https://digitaldsa.com/my-profile"
  type="website"
  twitterHandle="@DigitalDSA001"
/>

<ToastStack />
<div class="max-w-7xl mx-auto">
  <div class="mb-6">
    <h1 class="text-title font-FourthHead text-gray-800">My Profile</h1>
    <p class="text-gray-600 text-leastPara md:text-subPara">
      Update your profile details and preferences
    </p>
  </div>
  {#if submitError}
    <div
      transition:fade
      class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{submitError}</span>
    </div>
  {/if}

  {#if submitSuccess}
    <div
      transition:fade
      class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4"
      role="alert"
    >
      <span class="block sm:inline">{submitSuccess}</span>
    </div>
  {/if}

  <div class="bg-white shadow-lg rounded-lg overflow-hidden">
    <div class="flex justify-between items-center bg-darkColor text-white p-4">
      <h2 class="text-navFont font-semibold">User Details</h2>
      {#if !isEditable}
        <button
          type="button"
          on:click={enableEdit}
          class="text-navFont hover:text-btnBg transition-colors duration-200 flex items-center gap-2"
          aria-label="Edit profile"
        >
          <i class="fa-solid fa-pen-to-square"></i>
          Edit
        </button>
      {:else}
        <div class="flex gap-2">
          <button
            type="button"
            on:click={cancelEdit}
            class="text-navFont hover:text-dangerColor transition-colors duration-200 flex items-center gap-2"
            aria-label="Cancel edit"
          >
            <i class="fa-solid fa-times"></i>
            Cancel
          </button>
        </div>
      {/if}
    </div>

    <form
      method="post"
      on:submit|preventDefault={handleSubmit}
      class="p-6 flex flex-col gap-6"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField
          name="name"
          inputType="text"
          bind:bindValue={formData.name}
          label="Full Name"
          disabled={!isEditable}
          iconSrc="/icons/userBg.svg"
          altIcon="User Icon"
          error={errorObject.name}
        />

        <InputField
          name="email"
          inputType="email"
          bind:bindValue={formData.email}
          label="Email Address"
          disabled={!isEditable}
          iconSrc="/icons/mailBg.svg"
          altIcon="Email Icon"
          error={errorObject.email}
        />

        <div class="flex flex-col gap-1">
          <div class="relative flex items-center">
            <div
              class="absolute left-0 flex h-full w-11 items-center justify-center px-2 font-FifthHead"
            >
              <img src="/icons/contact.svg" class="h-6" alt="Mobile Icon" />
            </div>
            <input
              bind:value={formData.mobileNumber}
              type="tel"
              id="mobile"
              disabled={!isEditable}
              name="mobile"
              inputmode="numeric"
              pattern="[0-9]*"
              class="border-1 peer block w-full appearance-none border border-[#0000003A] py-[0.6rem] pl-[3rem] pr-4 font-Paragraph text-para text-black outline-none focus:border-btnBg focus:ring-0 {!isEditable
                ? 'cursor-not-allowed bg-gray-100'
                : 'cursor-pointer bg-white'}"
              aria-invalid={!!errorObject.mobileNumber}
              aria-describedby={errorObject.mobileNumber
                ? "mobile-error"
                : undefined}
            />
            <label
              for="mobile"
              class="absolute left-11 top-1 z-10 origin-[0] -translate-y-4 scale-75 transform cursor-text select-none px-2 font-Paragraph text-paraFont {!isEditable
                ? 'bg-gradient-to-t from-gray-100 via-gray-100 to-white text-black'
                : 'bg-white text-gray-500'} duration-300 peer-placeholder-shown:top-1 peer-focus:text-btnBg"
            >
              Mobile
            </label>

            {#if formData.mobileNumber != (data?.user?.mobileNumber || "")}
              <button
                disabled={!isEditable || isWaiting}
                class="absolute rounded bg-btnBg right-1 flex items-center justify-center p-2 px-3 border border-transparent text-center text-sm transition-all shadow-sm hover:shadow disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none font-Paragraph text-leastPara"
                type="button"
                on:click={sendOTP}
                aria-label="Verify mobile number"
                title="Verify mobile number"
              >
                {isWaiting ? "Sending..." : "Verify"}
              </button>
            {:else}
              <button
                disabled
                class="absolute rounded right-1 flex items-center justify-center p-2 border border-transparent text-center text-sm transition-all shadow-sm disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none font-Paragraph text-leastPara"
                type="button"
                aria-label="Mobile number verified"
                title="verified"
              >
                <CircleCheckBig size={18} color="#22c55e" strokeWidth={3} />
              </button>
            {/if}
          </div>
          {#if errorObject.mobileNumber}
            <span id="mobile-error" class="error-message"
              >{errorObject.mobileNumber}</span
            >
          {/if}
        </div>

        {#if formData.mobileNumber !== (data?.user?.mobileNumber || "") && isOtpSent}
          <div class="flex gap-2">
            {#each otp as digit, index}
              <input
                id={`otp-input-${index}`}
                class="flex w-[35px] rounded items-center justify-center border border-stroke bg-white text-center text-xl font-medium text-gray-5 outline-none sm:text-2xl"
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
                on:paste={handlePaste}
                autocomplete="one-time-code"
                aria-label={`OTP digit ${index + 1}`}
                aria-invalid={!!otpError}
                aria-describedby={otpError ? "otp-error" : undefined}
              />
            {/each}
            <button
              on:click={verifyOTP}
              aria-label="Verify OTP"
              class="rounded bg-green-400 py-2 px-6 border border-transparent text-center text-sm transition-all shadow-sm hover:shadow disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
              type="button"
              disabled={isWaiting}
            >
              {isWaiting ? "Verifying..." : "Verify"}
            </button>
            <button
              on:click={retryOTP}
              aria-label="Resend OTP"
              class="rounded bg-blue-400 py-2 px-6 border border-transparent text-center text-sm transition-all shadow-sm hover:shadow disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
              type="button"
              disabled={isResendDisabled || isWaiting}
            >
              Resend ({countdown}s)
            </button>
          </div>
          {#if otpError}
            <span id="otp-error" class="error-message">{otpError}</span>
          {/if}
        {/if}

        <div class="flex flex-col md:gap-2">
          <label
            for="whatsappSame"
            class="font-Paragraph text-para whitespace-nowrap"
          >
            Is this your WhatsApp number?
          </label>
          <div class="flex gap-4 items-center">
            <label
              class="flex gap-2 items-center cursor-pointer font-Paragraph text-para"
            >
              <input
                type="radio"
                name="whatsappSame"
                checked={formData.isWhatsappSame === true}
                on:change={() => (formData.isWhatsappSame = true)}
                disabled={!isEditable}
              />
              Yes
            </label>

            <label
              class="flex gap-2 items-center cursor-pointer font-Paragraph text-para"
            >
              <input
                type="radio"
                name="whatsappSame"
                checked={formData.isWhatsappSame === false}
                on:change={() => (formData.isWhatsappSame = false)}
                disabled={!isEditable}
              />
              No
            </label>
          </div>
        </div>

        {#if formData.isWhatsappSame == false}
          <InputField
            inputType="text"
            name="whatsapp"
            bind:bindValue={formData.whatsappNumber}
            label="WhatsApp Number"
            disabled={!isEditable}
            iconSrc="/icons/msg.svg"
            altIcon="Chat Icon"
            error={errorObject.whatsappNumber}
          />
        {/if}

        <NewSelect
          name="gender"
          placeholder="Select Gender"
          selectId="gender"
          bind:selectedValue={formData.gender}
          options={["Male", "Female", "Other"]}
          disabled={!isEditable}
          icon="/icons/gender.svg"
          iconBg="bg-transparent"
          optionListClass="hover:bg-darkColor hover:text-white font-Paragraph text-para"
          error={errorObject.gender}
        />
        <NewSelect
          name="occupation"
          placeholder="Select occupation"
          selectId="occupation"
          bind:selectedValue={formData.occupation}
          options={["Government Job", "Private Job", "Business", "Other"]}
          disabled={!isEditable}
          icon="/icons/btIcon.svg"
          iconBg="bg-transparent"
          optionListClass="hover:bg-darkColor hover:text-white font-Paragraph text-para"
          error={errorObject.occupation}
        />
      </div>

      <h2 class="font-FourthHead text-para">Address Details</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField
          inputType="text"
          name="address"
          bind:bindValue={formData.address}
          label="Address / Street"
          disabled={!isEditable}
          iconSrc="/icons/home.svg"
          altIcon="Location Icon"
          error={errorObject.address}
        />
        <InputField
          inputType="text"
          name="city"
          bind:bindValue={formData.city}
          label="City"
          disabled={!isEditable}
          iconSrc="/icons/enquiry-icon.png"
          altIcon="Location Icon"
          error={errorObject.city}
        />
        <InputField
          inputType="text"
          name="country"
          bind:bindValue={formData.country}
          label="Country"
          disabled={!isEditable}
          iconSrc="/icons/enquiry-icon.png"
          altIcon="Country Icon"
          error={errorObject.country}
        />
        <InputField
          inputType="text"
          name="state"
          bind:bindValue={formData.state}
          label="State / Province"
          disabled={!isEditable}
          iconSrc="/icons/enquiry-icon.png"
          altIcon="State Icon"
          error={errorObject.state}
        />
        <InputField
          inputType="text"
          name="zipcode"
          bind:bindValue={formData.zipcode}
          label="Zipcode"
          disabled={!isEditable}
          iconSrc="/icons/enquiry-icon.png"
          altIcon="Zipcode Icon"
          error={errorObject.zipcode}
        />
      </div>

      {#if isEditable}
        <div class="flex justify-center mt-6 gap-4 w-full">
          <button
            type="button"
            on:click={cancelEdit}
            class="w-full lg:w-1/4 px-6 py-3 text-darkColor bg-gray-200 hover:bg-gray-300 rounded-lg font-Paragraph text-subParaFont transition-all duration-200 flex items-center justify-center gap-2"
            aria-label="Cancel profile edit"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            class="w-full lg:w-1/4 px-6 py-3 text-black bg-btnBg hover:bg-opacity-90 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-lg font-Paragraph text-subParaFont transition-all duration-200 flex items-center justify-center gap-2"
            aria-label="Update profile"
          >
            {#if isLoading}
              <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            {/if}
            {isLoading ? "Updating..." : "Update Profile"}
          </button>
        </div>
      {/if}
    </form>
  </div>
</div>

<!-- <DashboardProfile {data} /> -->

<style>
  .error-message {
    color: #dc2626;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }

  .shadow-lg {
    box-shadow:
      0 4px 6px -1px rgb(0 0 0 / 0.1),
      0 2px 4px -2px rgb(0 0 0 / 0.1);
  }

  button:focus {
    outline: none;
    box-shadow:
      0 0 0 2px var(--darkColor),
      0 0 0 4px white;
  }

  @media (max-width: 768px) {
    .grid-cols-1 {
      grid-template-columns: 1fr;
    }
  }
</style>
