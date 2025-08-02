<script>
  import { onMount } from "svelte";
  import userAddressData from "$lib/pincode_IN_Selected.json";

  export let open;
  export let calculatorName = "";
  let bankName = "";
  export let userData;
  export let bankData;

  $: {
    if (bankData.length > 0) {
      bankName = bankData[0].BankName;
      
    }
  }
  const creditScoreRanges = [
    { min: 0, max: 600, value: 0 },
    { min: 650, max: 699, value: 1 },
    { min: 700, max: 729, value: 2 },
    { min: 730, max: 749, value: 3 },
    { min: 750, max: 779, value: 4 },
    { min: 780, max: 799, value: 5 },
    { min: 800, max: 900, value: 6 },
  ];
  function findMinMaxByValue(targetValue) {
    const range = creditScoreRanges.find(
      (range) => range.value === targetValue
    );
    return range ? ` ${range.min}-${range.max}` : null;
  }

  let body;
  onMount(() => {
    body = document.body;
  });

  // Disable background scrolling when the modal is open
  // $: if (open && body) {
  //     body.style.overflow = "hidden";
  // } else if (!open) {
  //     body.style.overflow = "auto";
  // }

  function closeModal() {
    open = false;
  }
  let userName = "",
    userNameError = "";
  let email = "",
    emailError = "";
  let phone = "",
    phoneError = "";

  let stateName = "",
    stateError = "";
  let cityName = "",
    cityError = "";
  let cities = [];
  let userState = [];
  for (const key in userAddressData) {
    userState.push(key);
  }
  let sortedState = userState.sort();

  function getCityName() {
    if (stateName != "") {
      cities = Object.keys(userAddressData[stateName]);
      cities.unshift("Select a City");
      cities = [...cities];

      cityName = "Select a City";
    }
  }
  let loaderValue = false;
  async function submitApplication() {
    if (userName == "") {
      userNameError = "Please enter your name";
    } else if (!/^[a-zA-Z\s]{3,}$/.test(userName)) {
      userNameError = "Please enter Valid name";
    }
    if (email == "") {
      emailError = "Please enter your email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailError = "Please enter valid email";
    }
    if (phone == "") {
      phoneError = "Please enter your phone number";
    } else if (!/^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/.test(phone)) {
      phoneError = "Please enter valid phone number";
    }
    if (stateName == "") {
      stateError = "Please select a state";
    }
    if (cityName == "") {
      cityError = "Please select a city";
    }
    if (
      cityError == "" &&
      stateError == "" &&
      phoneError == "" &&
      emailError == "" &&
      userNameError == ""
    ) {
      loaderValue = true;
      const htmlContent = `
                <h2>Hello ${userName}</h2>
                <h2>Contact Details</h2>
                <table border="1" cellpadding="5" cellspacing="0">
                <thead>
                    <tr>
                    <th>Mobile No.</th>
                    <th>Email</th>
                    <th>State</th>
                    <th>City</th>
                    
                    </tr>
                </thead>

                <tbody>
                   
                    <tr>
                        <td>${phone}</td>
                        <td>${email}</td>
                        <td>${stateName}</td>
                        <td>${cityName}</td>
                       
                    </tr>
                </tbody>
                </table>

                <h2>Loan Details</h2>
                <table border="1" cellpadding="5" cellspacing="0">
                    <thead>
                        <tr>
                            ${Object.keys(bankData[0])
                              .map((key) => `<th>${key}</th>`)
                              .join("")}
                        </tr>
                    </thead>
                    <tbody>
                        ${bankData
                          .map(
                            (loan) => `
                            <tr>
                                ${Object.values(loan)
                                  .map((value) => `<td>${value}</td>`)
                                  .join("")}
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>

                <h2>User Details</h2>
                <table border="1" cellpadding="5" cellspacing="0">
                <thead>
                    <tr>
                    <th>Occupation</th>
                    <th>Age</th>
                    <th>Monthly Income</th>
                    <th>Other EMI</th>
                    <th>Credit Score</th>
                    <th>Relationship</th>
                    </tr>
                </thead>
                <tbody>
                    ${userData
                      .map(
                        (user) => `
                    <tr>
                        <td>${user.occupation}</td>
                        <td>${user.age}</td>
                        <td>₹${user.monthlyIncome}</td>
                        <td>₹${user.otherEmi}</td>
                        <td>${findMinMaxByValue(user.creditScore)} </td>

                        <td>${user.relationShip == "Primary" ? "" : user.relationShip}</td>
                    </tr>`
                      )
                      .join("")}
                </tbody>
                </table>
            `;

      try {
        const response = await fetch("/api/sendMailWithCalculator", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subject: `🌟 Digital DSA-${calculatorName}🌟`,
            html: htmlContent,
            userEmail:email
          }),
        });

        if (response.ok) {
          alert("Email sent successfully!");
          loaderValue = false;
          open = false;
        } else {
          alert("Failed to send email.");
        }
      } catch (error) {
        console.error("Error sending email:", error);
        alert("Error sending email.");
      }
    }
  }
</script>

{#if open}
  <div
    class="modal-content bg-white border rounded-md relative z-50"
  >
    <div class="">
      <div class="p-4 flex flex-col gap-4">
        <h2 class=" font-FifthHead text-paraFont text-center">
          We’ll Get in Touch!
        </h2>

        <div class="grid md:grid-cols-2 gap-2 md:gap-4">
          <div class="flex flex-col gap-2">
            <p class="font-FifthHead text-paraFont">Name</p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-paraFont"
            >
              <input
                type="text"
                bind:value={userName}
                on:input={() => {
                  userNameError = "";
                }}
                placeholder="Enter Name"
                class="w-full p-2 outline-none"
              />
            </div>
            {#if userNameError}
              <p class="text-xs text-dangerColor">
                {userNameError}
              </p>
            {/if}
          </div>
          <div class="flex flex-col gap-2">
            <p class="font-FifthHead text-paraFont">Email</p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-paraFont"
            >
              <input
                type="text"
                bind:value={email}
                on:input={() => {
                  emailError = "";
                }}
                placeholder="abc@gmail.com"
                class="w-full p-2 outline-none"
              />
            </div>
            {#if emailError}
              <p class="text-xs text-dangerColor">
                {emailError}
              </p>
            {/if}
          </div>
          <div class="flex flex-col gap-2">
            <p class="font-FifthHead text-paraFont">Phone</p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-paraFont"
            >
              <input
                type="text"
                bind:value={phone}
                on:input={() => {
                  phoneError = "";
                }}
                placeholder="Enter your number"
                class="w-full p-2 outline-none"
              />
            </div>
            {#if phoneError}
              <p class="text-xs text-dangerColor">
                {phoneError}
              </p>
            {/if}
          </div>
          <div class="flex flex-col gap-2">
            <p class="font-FifthHead text-paraFont">Bank Name</p>
            <div
              class="flex items-center border border-black bg-white font-Paragraph text-paraFont"
            >
              <input
                type="text"
                readonly
                bind:value={bankName}
                placeholder="Enter bank name"
                class="w-full p-2 outline-none"
              />
            </div>
          </div>
          <div>
            <div class="flex flex-col gap-2">
              <p class="font-FifthHead text-paraFont">State</p>
              <select
                bind:value={stateName}
                on:change={getCityName}
                on:change={() => {
                  stateError = "";
                }}
                class="w-full border border-black p-2 font-Paragraph text-paraFont outline-none"
              >
                <option value="">Select Residence State</option>
                {#each sortedState as state}
                  <option value={state}>{state}</option>
                {/each}
              </select>
            </div>
            {#if stateError}
              <p class="text-xs text-dangerColor">
                {stateError}
              </p>
            {/if}
          </div>
          {#if cities}
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FifthHead text-paraFont">City</p>
                <select
                  bind:value={cityName}
                  on:change={() => {
                    cityError = "";
                  }}
                  class="w-full border border-black p-2 font-Paragraph text-paraFont outline-none"
                >
                  {#each cities as city}
                    <option value={city}>{city}</option>
                  {/each}
                </select>
              </div>
              {#if stateError}
                <p class="text-xs text-dangerColor">
                  {stateError}
                </p>
              {/if}
            </div>
          {/if}
        </div>

        <div class="flex justify-center mx-auto mt-4">
          <div class=" flex justify-center">
            {#if loaderValue}
              <div class="flex text-center">
                <div class="loader"></div>
              </div>
            {:else}
              <button
                on:click={submitApplication}
                class=" w-36 rounded-full bg-btnBg p-3 text-center font-Paragraph text-paraFont md:text-subParaFont"
                >Submit</button
              >
            {/if}
          </div>
        </div>
      </div>
      <button
        on:click={closeModal}
        class="absolute top-2 right-4 hover:text-btnBg"
        ><i class="fa-solid fa-xmark text-subHeadingForm-md md:text-titleForm"
        ></i></button
      >
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 50;
  }

  .modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    /* background: red; */
    background: white;
    /* padding: 1.5rem; */
    /* border-radius: 8px; */
    z-index: 60;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    width: 90%;
    max-width: 60rem;
  }
  .loader {
    width: 20px;
    aspect-ratio: 1;
    display: grid;
    border-radius: 50%;
    background:
      linear-gradient(0deg, rgb(0 0 0/50%) 30%, #0000 0 70%, rgb(0 0 0/100%) 0)
        50%/8% 100%,
      linear-gradient(90deg, rgb(0 0 0/25%) 30%, #0000 0 70%, rgb(0 0 0/75%) 0)
        50%/100% 8%;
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
