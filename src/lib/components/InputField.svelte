<script>
  export let inputType = "text";
  export let name = "";
  export let bindValue = "";
  export let label = "Enter name";
  export let iconSrc = "";
  export let altIcon = "";
  export let disabled = false;
  export let imgClass = "";
  export let imageSize = "h-5";
  export let error = "";
  export let numIcon = "";
  export let onInputHandler = (event = null) => {};
  export let onChangeHandler = (event = null) => {};
</script>

<div class="flex flex-col">
  <div class="relative flex items-center">
    <input
      {name}
      bind:value={bindValue}
      on:input={(event) => onInputHandler(event)}
      on:change={(event) => onChangeHandler(event)}
      {disabled}
      class="border-1 peer block w-full appearance-none border border-[#0000003A] py-[0.6rem] pl-[3rem] pr-4 font-Paragraph text-para text-black outline-none focus:border-btnBg focus:ring-0 {disabled
        ? 'cursor-not-allowed bg-gray-100'
        : 'cursor-pointer  bg-white'}"
      {...inputType === "password"
        ? { type: "password" }
        : inputType === "email"
          ? { type: "email" }
          : { type: "text" }}
    />
    <label
      for={name}
      class="absolute left-11 top-1 z-10 origin-[0] -translate-y-4 scale-75 transform cursor-text select-none px-2 font-Paragraph text-paraFont {disabled
        ? 'bg-gradient-to-t from-gray-100 via-gray-100 to-white text-black'
        : 'bg-white text-gray-500'} duration-300 peer-placeholder-shown:top-1 peer-focus:text-btnBg"
    >
      {label}
    </label>
    {#if iconSrc}
      <div
        class="absolute left-0 flex h-full w-11 items-center justify-center px-2 font-FifthHead {imgClass}"
      >
        <img src={iconSrc} alt={altIcon} class={imageSize} />
      </div>
    {/if}
    {#if numIcon}
      <div
        class="absolute left-0 flex h-full w-11 items-center justify-center px-2 font-Paragraph text-para {imgClass}"
      >
        <span> {numIcon} </span>
      </div>
    {/if}
  </div>
  <!-- text-minParaFont md:text-paraFont -->
  {#if error}
    <p class="font-Paragraph text-leastMiniFont text-dangerColor">{error}</p>
  {/if}
</div>
