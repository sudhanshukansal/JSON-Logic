<script lang="ts">
	import jsonLogic from 'json-logic-js';
	import schema from '$lib/config/collateral-free-loans-schema.json';
	import { writable, derived } from 'svelte/store';
	import { getErrorMessage } from '$lib/utils/getErrorMessage';

	const applicationData = writable<Record<string, any>>({});
	const currentPageIndex = writable(0);
	const pages = Object.values(schema);

	$: currentPage = pages[$currentPageIndex];

	const getBindKey = (q) => q.bindsTo?.replace(/{{|}}/g, '');

	// Add regex_match support
	jsonLogic.add_operation('regex_match', (input, pattern) => {
		if (typeof input !== 'string' || typeof pattern !== 'string') return false;
		try {
			const re = new RegExp(pattern);
			return re.test(input);
		} catch {
			return false;
		}
	});

	const logicData = derived(applicationData, ($app) => {
		const map: Record<string, any> = {};

		for (const page of pages) {
			for (const question of page.questions) {
				const bindKey = getBindKey(question);
				const id = question.id;

				const value = bindKey ? $app[bindKey] : undefined;

				if (value !== undefined) {
					// Store by bindsTo key
					map[bindKey] = value;

					// Store by question.id
					map[id] = value;

					// Add `.length` for both keys (as string length)
					const stringVal = String(value);
					map[`${bindKey}.length`] = stringVal.length;
					map[`${id}.length`] = stringVal.length;
				}
			}
		}

		return map;
	});

	function isQuestionVisible(question, logic) {
		if (!question?.showWhen) return true;
		return jsonLogic.apply(question.showWhen, logic);
	}

	function isOptionVisible(option, logic) {
		if (!option?.showWhen) return true;
		return jsonLogic.apply(option.showWhen, logic);
	}

	function handleChange(question, value) {
		applicationData.update((data: Record<string, any>) => {
			const bindKey = getBindKey(question);
			return {
				...data,
				[bindKey]: value
			};
		});
	}

	const isPageComplete = derived(
		[applicationData, currentPageIndex, logicData],
		([$app, $pageIdx, $logic]) => {
			const page = pages[$pageIdx];
			for (const q of page.questions) {
				const bindKey = getBindKey(q);
				const visible = isQuestionVisible(q, $logic);
				if (q.required && visible && !$app[bindKey]) {
					return false;
				}
			}
			return true;
		}
	);

	const goToNextPage = () => {
		if ($currentPageIndex < pages.length - 1) currentPageIndex.update((n) => n + 1);
	};

	const goToPrevPage = () => {
		if ($currentPageIndex > 0) currentPageIndex.update((n) => n - 1);
	};

	function handleSubmit() {
		alert('Form submitted!');
		console.log('Submitted Data:', $applicationData);
	}
</script>

<div class="mx-auto max-w-4xl space-y-6 p-6">
	<h1 class="text-2xl font-bold">{currentPage.title}</h1>

	{#each currentPage.questions as question (question.id)}
		{#if isQuestionVisible(question, $logicData)}
			<div class="space-y-2 rounded border p-4">
				<p class="font-medium">{question.question}</p>

				{#if question.type === 'radio'}
					{#each question.options as option}
						{#if isOptionVisible(option, $logicData)}
							<label class="block">
								<input
									type="radio"
									name={question.id}
									value={option.value}
									checked={$applicationData[getBindKey(question)] === option.value}
									on:change={() => handleChange(question, option.value)}
								/>
								{option.label}
							</label>
						{/if}
					{/each}
				{:else if question.type === 'select'}
					<select
						bind:value={$applicationData[getBindKey(question)]}
						on:change={(e) => handleChange(question, e.target.value)}
						class="rounded border px-2 py-1"
					>
						<option value="" disabled selected
							>{question.uiMeta?.placeholder || 'Select option'}</option
						>
						{#each question.options as option}
							<option value={option.value}>{option.label || option.value}</option>
						{/each}
					</select>
				{:else if question.type === 'text'}
					<div class="flex items-center rounded border">
						{#if question.uiMeta?.icon}
							<div class="flex-shrink-0 pl-2">
								<img src={question.uiMeta?.icon} alt="icon" class="h-6 w-6 object-contain" />
							</div>
						{/if}
						<input
							class="w-full border-none bg-transparent px-2 py-2 pr-4 placeholder-gray-400 outline-none"
							type="text"
							bind:value={$applicationData[getBindKey(question)]}
							on:input={(e) => handleChange(question, e.target.value)}
							placeholder={question.uiMeta?.placeholder || ''}
						/>
					</div>
				{:else if question.type === 'multi-select'}
					{#each question.options as option}
						{#if isOptionVisible(option, $logicData)}
							<label class="block">
								<input
									type="checkbox"
									value={option.value}
									checked={$applicationData[getBindKey(question)]?.includes(option.value)}
									on:change={(e) => {
										const value = option.value;
										const current = $applicationData[getBindKey(question)] || [];
										const updated = e.target.checked
											? [...current, value]
											: current.filter((v) => v !== value);
										handleChange(question, updated);
									}}
								/>
								{option.label}
							</label>
						{/if}
					{/each}
				{/if}
				{#if getErrorMessage(question, $applicationData)}
					<p class="mt-1 text-sm text-red-500">
						{getErrorMessage(question, $applicationData)}
					</p>
				{/if}
			</div>
		{/if}
	{/each}

	<div class="flex justify-between pt-4">
		{#if $currentPageIndex > 0}
			<button on:click={goToPrevPage} class="rounded bg-gray-500 px-4 py-2 text-white">Back</button>
		{/if}

		{#if $currentPageIndex < pages.length - 1}
			{#if $isPageComplete}
				<button on:click={goToNextPage} class="rounded bg-blue-600 px-4 py-2 text-white"
					>Next</button
				>
			{/if}
		{:else if $isPageComplete}
			<button on:click={handleSubmit} class="rounded bg-green-600 px-4 py-2 text-white"
				>Submit</button
			>
		{/if}
	</div>

	<div class="mt-10 rounded bg-gray-100 p-4">
		<h2 class="mb-2 text-lg font-semibold">applicationData</h2>
		<pre class="overflow-x-auto rounded bg-white p-4 text-sm">{JSON.stringify(
				$applicationData,
				null,
				2
			)}</pre>
	</div>
</div>

<style>
	label {
		margin-bottom: 0.5rem;
	}
</style>
