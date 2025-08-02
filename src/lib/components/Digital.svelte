<!-- main -->
<script>
	import { onMount } from 'svelte';
	import gsap from 'gsap';
	import { goto } from '$app/navigation';

	let leftDiv, rightDiv;

	onMount(() => {
		gsap.from(leftDiv, {
			x: -100, // Translate from the left
			opacity: 0,
			duration: 1,
			ease: 'power2.out',
			scrollTrigger: {
				trigger: leftDiv,
				start: 'top 80%'
			}
		});

		gsap.from(rightDiv, {
			x: 100, // Translate from the right
			opacity: 0,
			duration: 1,
			ease: 'power2.out',
			scrollTrigger: {
				trigger: rightDiv,
				start: 'top 80%'
			}
		});
	});
</script>

<section
	class="  bg-white text-black w-full "
>
	<div
		class="hidden lg:block bg-gradient-to-r from-transparent via-black  to-transparent h-px w-full"
	></div>

	<div class="w-11/12 lg:w-10/12 mx-auto flex flex-col gap-4 md:gap-[3rem] justify-between items-center py-[2rem] xl:py-[6rem] relative z-10 overflow-hidden">
		<div class="flex flex-col sm:flex-row items-center justify-between gap-5">
			<!-- Left Div -->
			<div class="flex items-center justify-center sm:justify-end" bind:this={leftDiv}>
				<img
					src="svgs/digitalSvg.svg"
					alt="Digital Illustration"
					loading="lazy"
					class="w-2/3 sm:w-full md:h-[70vh] max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl"
				/>
			</div>

			<!-- Right Div -->
			<div
				class="flex flex-col justify-center items-start gap-2 w-full sm:w-1/2"
				bind:this={rightDiv}
			>
				<h2 class="text-titleForm md:text-sectionHeading lg:text-titleForm-md font-HeadingBold">
					Go Digital, Get Ahead!
				</h2>

				<p class="relative font-HeadingRegular text-subHeadingForm-md md:text-headingForm-md">
					Check loan offers anytime, anywhere – <span class=" text-btnBg"
						>No need to visit banks</span
					>.
				</p>
				<div class="flex flex-col justify-center items-start gap-2 sm:gap-4 w-full">
					<p class="font-HeadingRegular text-subHeadingForm-md md:text-headingForm-md">
						Find the best deals in minutes, with your data secure and no hidden surprises.
						<!-- <br>
						— Quick, Safe,Clear! — -->
					</p>
					<button
						on:click={() => goto('/get-started/how-can-we-help')}
						class=" bg-btnBg cursor-pointer font-Paragraph text-minParaFont md:text-subParaFont text-subHeadingForm-md rounded-md px-3 py-2 hover:opacity-90"
					>
						Secure the Best Deal
					</button>
				</div>
			</div>
		</div>
	</div>
</section>
