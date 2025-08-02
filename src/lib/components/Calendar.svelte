<script>
	export let schedule;
	const date = new Date();

	const today = {
		dayNumber: date.getDate(),
		month: date.getMonth(),
		year: date.getFullYear(),
	};
	const monthNames = [
		"January",
		"February",
		"March",
		"April",
		"May",
		"June",
		"July",
		"August",
		"September",
		"October",
		"November",
		"December",
	];
	let monthIndex = date.getMonth();
	$: month = monthNames[monthIndex];
	let year = date.getFullYear();
	$: firstDayIndex = new Date(year, monthIndex, 1).getDay();
	$: numberOfDays = new Date(year, monthIndex + 1, 0).getDate();
	$: calendarCellsQty = firstDayIndex <= 4 ? 35 : 42;

	const goToNextMonth = () => {
		if (monthIndex >= 11) {
			year += 1;
			monthIndex = 0;
		} else {
			monthIndex += 1;
		}
	};

	const goToPrevMonth = () => {
		if (monthIndex <= 0) {
			year -= 1;
			monthIndex = 11;
		} else {
			monthIndex -= 1;
		}
	};
</script>

<div class="calendar-container">
	<div
		class="month-header  text-gray-800 text-xl py-4 px-3 text-center"
	>
		<ul class="month-nav">
			<li class="prev" on:click={goToPrevMonth}>&#10094;</li>
			<li class="next" on:click={goToNextMonth}>&#10095;</li>
			<li>
				{month}<br />
				<span class="year-text">{year}</span>
			</li>
		</ul>
	</div>

	<ul
		class="weekdays bg-gray-200 flex py-2 px-3 overflow-x-auto text-xs md:text-base"
	>
		{#each ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as day}
			<li class="weekday">{day}</li>
		{/each}
	</ul>

	<ul class="days">
		{#each Array(calendarCellsQty) as _, i}
			{#if i < firstDayIndex || i >= numberOfDays + firstDayIndex}
				<li class="empty-day">&nbsp;</li>
			{:else}
				<li
					class:active={i === today.dayNumber + (firstDayIndex - 1) &&
						monthIndex === today.month &&
						year === today.year}
					class:past={year < today.year ||
						(year === today.year && monthIndex < today.month) ||
						(year === today.year &&
							monthIndex === today.month &&
							i - firstDayIndex + 1 < today.dayNumber)}
					data-dateID={`${month}_${i - firstDayIndex + 1}_${year}`}
					class:has-appts={`${month}_${i - firstDayIndex + 1}_${year}` in
						schedule}
					on:click
				>
					{i - firstDayIndex + 1}
				</li>
			{/if}
		{/each}	
	</ul>
</div>

<style>
	.calendar-container {
		font-family: "Arial", sans-serif;
		margin: auto;
		max-width: 600px;
	}

	.month-header {
		background-color: #f0f0f0;
		position: relative;
	}

	.month-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 15px;
	}

	.month-nav li {
		cursor: pointer;
		font-size: 24px;
		color: #333;
	}

	.month-nav li:hover {
		color: #555;
	}

	.year-text {
		font-size: 18px;
		color: #666;
	}

	.weekdays {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 1px;
		text-align: center;
		font-weight: bold;
	}

	.weekday {
		color: #333;
		padding: 10px 0;
	}

	.days {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 1px;
		padding: 10px 0;
	}

	.days li {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 50px;
		background-color: #fff;
		border: 1px solid #ddd;
		cursor: pointer;
	}

	.days li:hover {
		background-color: #f0f0f0;
	}

	.active {
		background-color: #fcb650;
		color: gray;
		font-weight: bold;
	}

	.past {
		background-color: black;
		color: pink;
		cursor: not-allowed;
	}

	.has-appts {
		color: #f2480a;

		font-weight: bold;
	}

	.empty-day {
		background-color: transparent;
		cursor: default;
	}

	@media (max-width: 768px) {
		.month-header {
			font-size: 16px;
		}

		.days li {
			height: 40px;
		}
	}
</style>
