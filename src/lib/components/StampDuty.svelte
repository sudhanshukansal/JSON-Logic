<script>
  import stampDutyData from "$lib/stampDuty.json";
  import Data1 from "$lib/pincode_IN_Selected.json";
  import { onMount } from "svelte";
  import Select from "./Select.svelte";
  import { ToWords } from "to-words";
  const toWords = new ToWords();
  let selectedValue = "Uttar Pradesh";
  let registryValue = 200000;
  let maxregistryValue = 10000000000;
  let propertyValue = 200000;

  let state = [];
  for (const key in Data1) {
    state.push(key);
  }
  let newState = state.sort();
  let domicileArea = "";
  let resident = "";

  const formatIndianNumber = (value) => {
    if (!value || isNaN(value)) return value;
    return new Intl.NumberFormat("en-IN").format(value);
  };
  const handleInputPropertyValue = (event) => {
    registryValueError = "";
    const rawValue = event.target.value.replace(/[^0-9]/g, "");
    registryValue = parseFloat(rawValue) || 0;
    if (registryValue > maxregistryValue) {
      registryValue = maxregistryValue;
    }

    event.target.value = formatIndianNumber(registryValue);
  };
  const handleInputLoanValue = (event) => {
    propertyValueError = "";
    const rawValue = event.target.value.replace(/[^0-9]/g, "");
    propertyValue = parseFloat(rawValue) || 0;
    if (propertyValue > maxregistryValue) {
      propertyValue = maxregistryValue;
    }

    event.target.value = formatIndianNumber(propertyValue);
  };
  let allCity = [];
  let selectedCity = "";
  function propertyCityName() {
    let selectedState = selectedValue;

    if (selectedState != "") {
      allCity = [];
      allCity = Object.keys(Data1[selectedState]);

      allCity = [...allCity];
      selectedCity = "";
    }
  }

  let genderValue = [
    { value: "male", title: "Male" },
    { value: "female", title: "Female" },
    { value: "jointOwnership", title: "Joint Ownership (Male & Female)" },
  ];
  let ownershipGender = "male";

  let propertyStateError = "";
  let propertyCityError = "";
  let residentError = "";
  let registryValueError = "";
  let propertyValueError = "";

  let stampDutyCharges = 0;

  let totalRegistrationCharges = 0;
  let totalCharges = 0;
  function scrollFunction() {
    let index = "resultView";

    const element = document.getElementById(index);
    const isMobile = window.innerWidth <= 768;
    if (element && isMobile) {
      const offset = 55; // Offset in pixels
      const elementPosition =
        element.getBoundingClientRect().top + window.scrollY;

      window.scrollTo({
        top: elementPosition - offset,
        behavior: "smooth",
      });
    }
  }
  function calculate() {
    if (selectedValue == "") {
      propertyStateError = "Enter  the state name";
    }
    if (resident == "") {
      residentError = "Select the value";
    }
    if (selectedCity == "" || selectedCity == "Select a City") {
      propertyCityError = "Enter the  city name";
    }
    if (propertyValue < 200000) {
      propertyValueError = "Enter an amount of at least 2 Lakh";
    }
    if (registryValue < 200000) {
      registryValueError = "Enter an amount of at least 2 Lakh";
    }
    if (
      propertyStateError == "" &&
      propertyCityError == "" &&
      residentError == "" &&
      registryValueError == "" &&
      propertyValueError == ""
    ) {
      let amount = 0;
      let selectionProperty = "";

      if (resident == "Yes") {
        selectionProperty = "sameDomicile";
      } else {
        selectionProperty = "differentDomicile";
      }
      if (registryValue > propertyValue) {
        amount = registryValue;
      } else {
        amount = propertyValue;
      }

      let dataObject = stampDutyData[selectedValue];
      let val = dataObject[selectionProperty];
      let registrationCharges = dataObject.registrationCharges;
      let registryCharges = registrationCharges[ownershipGender];
      let percentageOfStampDuty = val[ownershipGender];
      stampDutyCharges = Math.round(
        (amount * Number(percentageOfStampDuty)) / 100
      );

      totalRegistrationCharges =
        Number(registryCharges.base) +
        Math.round((amount * Number(registryCharges.additionalCharges)) / 100);
      totalCharges = stampDutyCharges + totalRegistrationCharges;
      scrollFunction();
    } else {
      return;
    }
  }

  onMount(() => {
    propertyCityName();
    selectedCity = "Gautam Buddha Nagar";
    resident = "Yes";
    calculate();
  });
</script>

<section class="">
  <div class="flex flex-col justify-center items-center gap-[3rem] bg-white">
    <div class="">
      <div class="relative grid gap-[1rem] pb-[2rem]  shadow-md md:col-span-7">
        <div class=" grid md:grid-cols-2 gap-6 bg-white">
          <div
            class=" flex flex-col gap-4 md:gap-8 bg-[#f4f4f4] px-3 py-6 w-full"
          >
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Select the property's state.
                </p>

                <!-- <select
									bind:value={selectedValue}
									on:change={() => {
										propertyCityName();
										propertyStateError = "";
									}}
									class="flex items-center border border-black bg-white px-3 py-2 font-Paragraph text-minParaFont md:text-paraFont outline-none"
								>
									<option
										value=""
										class="font-Paragraph text-paraFont"
										>Select Property State</option
									>
									{#each newState as item}
										<option value={item}>{item}</option>
									{/each}
								</select> -->

                <Select
                  selectId="selectState"
                  classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={state}
                  onChange={() => {
                    propertyCityName();
                    propertyStateError = "";
                  }}
                  bind:selectedValue={selectedValue}
                />
              </div>
              {#if propertyStateError}
                <p class=" text-xs text-dangerColor">
                  {propertyStateError}
                </p>
              {/if}
            </div>
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Select the property's city.
                </p>

                <!-- <select
                  bind:value={selectedCity}
                  on:change={() => {
                    propertyCityError = "";
                  }}
                  class="flex items-center border border-black bg-white px-3 py-2 font-Paragraph text-minParaFont md:text-paraFont outline-none"
                >
                  <option value="">City Name</option>
                  {#if allCity.length > 0}
                    {#each allCity as item}
                      <option value={item}>{item}</option>
                    {/each}
                  {/if}
                </select> -->
                <Select
                  selectId="selectCity"
                  classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={allCity}
                  onChange={() => {
                    propertyCityError = "";
                  }}
                  bind:selectedValue={selectedCity}
                />
              </div>
              {#if propertyCityError}
                <p class=" text-xs text-dangerColor">
                  {propertyCityError}
                </p>
              {/if}
            </div>
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Are you a resident of the state where the property is located?
                </p>

                <!-- <select
                  bind:value={resident}
                  on:change={() => {
                    residentError = "";
                  }}
                  class="flex items-center border border-black bg-white px-3 py-2 font-Paragraph text-minParaFont md:text-paraFont outline-none"
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select> -->
                <Select
                  selectId="resident"
                  classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  options={["Yes", "No"]}
                  onChange={() => {
                    residentError = "";
                  }}
                  bind:selectedValue={resident}
                />
              </div>
              {#if residentError}
                <p class=" text-xs text-dangerColor">
                  {residentError}
                </p>
              {/if}
            </div>
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Enter the registry value of the property. 
                </p>
                <div
                  class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
                >
                  <input
                    value={formatIndianNumber(registryValue)}
                    on:input={handleInputPropertyValue}
                    type="text"
                    placeholder="Property value"
                    class="w-full p-2 outline-none"
                  />
                </div>
              </div>
              {#if registryValueError}
                <p class=" text-xs text-dangerColor">
                  {registryValueError}
                </p>
              {:else if registryValue > 0} 
                <p class=" text-xs text-black px-2">
                  {toWords.convert(registryValue)}
                </p>
              {/if}
            </div>
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Enter the property value as per the circle rate.
                </p>
                <div
                  class="flex items-center border border-black bg-white font-Paragraph text-minParaFont md:text-paraFont"
                >
                  <input
                    value={formatIndianNumber(propertyValue)}
                    on:input={handleInputLoanValue}
                    type="text"
                    placeholder="Property value"
                    class="w-full p-2 outline-none"
                  />
                </div>
              </div>
              {#if propertyValueError}
                <p class=" text-xs text-dangerColor">
                  {propertyValueError}
                </p>
              {:else if propertyValue > 0}
                <p class=" text-xs text-black px-2">
                  {toWords.convert(propertyValue)}
                </p>
              {/if}
            </div>
            <div>
              <div class="flex flex-col gap-2">
                <p class="font-FourthHead text-minParaFont lg:text-paraFont">
                  Who will own the property?
                </p>
                <!-- <select
                  bind:value={ownershipGender}
                  class="flex items-center border border-black bg-white px-3 py-2 font-Paragraph text-minParaFont md:text-paraFont outline-none"
                >
                  {#each genderValue as item, i}
                    <option value={item.value}>{item.title}</option>
                  {/each}
                </select> -->
                <Select
                  selectId="gender"
                  classFont="border border-black font-Paragraph text-minParaFont md:text-paraFont pl-2 bg-white text-black rounded-none py-2"
                  optionClass="font-Paragraph text-minParaFont md:text-paraFont  bg-black text-white"
                  chevronColor="text-black"
                  nestedOptions={genderValue}
                  bind:selectedValue={ownershipGender}
                />
              </div>
            </div>
            <div class=" flex justify-center pt-4">
              <button
                on:click={calculate}
                class=" bg-btnBg font-Paragraph text-subParaFont px-8 py-2 rounded-full"
              >
                Calculate
              </button>
            </div>
          </div>
          <div
            id="resultView"
            class=" bg-darkColor shadow-lg overflow-hidden"
          >
            <div class=" md:p-8">
              <h2
                class="text-white text-center font-ThirdHead text-minSubHead md:text-miniHeadFont py-3"
              >
                Stamp Duty Charges
              </h2>

              <div class="bg-mainBg p-6  mt-4 border-x border-darkColor border-dotted lg:border-none">
                <div class="flex justify-between py-4 border-b border-gray-700">
                  <p class="text-black font-Paragraph text-minParaFont md:text-paraFont">
                    Stamp-Duty Charge
                  </p>
                  <p class="text-black font-Paragraph text-minParaFont md:text-paraFont">
                    {stampDutyCharges.toLocaleString("en-IN")}
                  </p>
                </div>

                <div class="flex justify-between py-4 border-b border-gray-700">
                  <p class="text-black font-Paragraph text-minParaFont md:text-paraFont">
                    Registration Charges
                  </p>
                  <p class="text-black font-Paragraph text-minParaFont md:text-paraFont">
                    {totalRegistrationCharges.toLocaleString("en-IN")}
                  </p>
                </div>

                <div class="flex justify-between py-4">
                  <p class="text-black font-Paragraph text-minParaFont md:text-paraFont">
                    Total Charges
                  </p>
                  <p
                    class="text-black font-FourthHead text-minParaFont md:text-paraFont "
                  >
                    {totalCharges.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div class="my-10 px-[1rem] ">
                <p
                  class="text-white font-ThirdHead text-minSubHead md:text-minSubHead mb-6"
                >
                  Things you should know
                </p>
                <ul
                  class="ml-4 font-Paragraph text-subParaFont flex flex-col  gap-2 text-white list-disc"
                >
                  <li>
                    In India, stamp duty varies between urban and rural areas.
                    Urban areas typically have higher stamp duty due to higher
                    land value and infrastructure, while rural areas offer lower
                    rates.
                  </li>

                  <li>
                    Many states offer discounts for women buyers to promote
                    property ownership.
                  </li>

                  <li>
                    Stamp duty is calculated based on the higher value between
                    the actual transaction price and circle rate, which is often
                    lower in rural areas.
                  </li>

                  <li>
                    Additionally, concessions may apply for agricultural land or
                    family transfers. Always check state-specific rates and
                    circle rates to optimize costs and make informed property
                    decisions.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
