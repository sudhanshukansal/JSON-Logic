<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import Loader from "$lib/components/Loader.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { goto } from "$app/navigation";
  import Radio from "$lib/components/Radio.svelte";

  // Define the Question interface for type safety
  interface Question {
    _id?: string;
    text: string;
    choices: string[];
    correctAnswer: number;
    explanation: string;
    difficulty: string;
    categories: string[];
    category?: string; // For backward compatibility
  }

  // Quiz state
  let loading = true;
  let welcomeScreen = true;
  let quizStarted = false;
  let quizCompleted = false;
  let questions: Question[] = [];
  let currentQuestionIndex = 0;
  let selectedAnswers: number[] = [];
  let answeredQuestions: boolean[] = [];
  let questionTimeSpent: number[] = [];
  let questionStartTimes: Date[] = [];
  let timeStarted: Date | null = null;
  let timeEnded: Date | null = null;
  let results = {
    totalScore: 0,
    beginnerScore: 0,
    intermediateScore: 0,
    advancedScore: 0,
    totalPossible: 0,
    percentage: 0,
  };

  // Reload popup state
  let showReloadPopup = false;

  // Category selection
  let selectedCategory = "Home Loans";
  let categories: string[] = ["Home Loans"];

  onMount(async () => {
    await fetchCategories();
    loading = false;
    window.addEventListener("beforeunload", handleBeforeUnload);
  });

  onDestroy(() => {
    window.removeEventListener("beforeunload", handleBeforeUnload);
  });

  function handleBeforeUnload(event: BeforeUnloadEvent) {
    if (quizStarted && !quizCompleted) {
      // This is the standard way to show a confirmation dialog
      event.preventDefault();
      event.returnValue =
        "Are you sure you want to leave? Your progress will be lost.";
      return event.returnValue; // Return the same message
    }
    return undefined;
  }
  // Add this function to manually show our popup
  function showReloadWarning() {
    if (quizStarted && !quizCompleted) {
      showReloadPopup = true;
    }
  }

  function confirmReload() {
    window.removeEventListener("beforeunload", handleBeforeUnload);
    window.location.reload();
  }

  function cancelReload() {
    showReloadPopup = false;
  }

  async function fetchCategories() {
    try {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      categories = await response.json();
      if (categories?.length > 0) {
        selectedCategory = categories[0];
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      alert("Failed to fetch categories. Using default category.");
    }
  }

  async function startQuiz() {
    try {
      if (!selectedCategory) {
        alert("Please select a category first");
        return;
      }

      loading = true;
      quizStarted = true;
      welcomeScreen = false;

      const response = await fetch(
        `/api/quiz/generate?category=${encodeURIComponent(selectedCategory)}`
      );
      if (!response.ok) throw new Error("Failed to fetch quiz questions");

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      questions = data.questions || data;
      if (!questions?.length) {
        throw new Error("No questions available for this category");
      }

      selectedAnswers = new Array(questions.length).fill(-1);
      answeredQuestions = new Array(questions.length).fill(false);
      questionTimeSpent = new Array(questions.length).fill(0);
      questionStartTimes = new Array(questions.length).fill(null);

      timeStarted = new Date();
      questionStartTimes[0] = new Date();
    } catch (error) {
      console.error("Error starting quiz:", error);
      alert(error.message || "Failed to start quiz. Please try again.");
      quizStarted = false;
      welcomeScreen = true;
    } finally {
      loading = false;
    }
  }

  function selectCategory(category: string) {
    selectedCategory = category;
  }

  function selectAnswer(answerIndex: number) {
    if (
      !questions[currentQuestionIndex] ||
      answeredQuestions[currentQuestionIndex]
    ) {
      return;
    }

    selectedAnswers[currentQuestionIndex] = answerIndex;
    answeredQuestions[currentQuestionIndex] = true;
  }

  function isCorrectAnswer(
    questionIndex: number,
    answerIndex: number
  ): boolean {
    return (
      questions[questionIndex] &&
      questions[questionIndex].correctAnswer === answerIndex
    );
  }

  function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1) {
      if (questionStartTimes[currentQuestionIndex]) {
        const now = new Date();
        questionTimeSpent[currentQuestionIndex] =
          (now.getTime() - questionStartTimes[currentQuestionIndex].getTime()) /
          1000;
      }
      currentQuestionIndex++;
      questionStartTimes[currentQuestionIndex] = new Date();
    }
  }

  function previousQuestion() {
    if (currentQuestionIndex > 0) {
      if (questionStartTimes[currentQuestionIndex]) {
        const now = new Date();
        questionTimeSpent[currentQuestionIndex] =
          (now.getTime() - questionStartTimes[currentQuestionIndex].getTime()) /
          1000;
      }
      currentQuestionIndex--;
      questionStartTimes[currentQuestionIndex] = new Date();
    } else {
      quizStarted = false;
      welcomeScreen = false;
    }
  }

  function calculateScore() {
    let totalScore = 0;
    let beginnerScore = 0;
    let intermediateScore = 0;
    let advancedScore = 0;
    let totalPossible = 0;

    if (questionStartTimes[currentQuestionIndex]) {
      const now = new Date();
      questionTimeSpent[currentQuestionIndex] =
        (now.getTime() - questionStartTimes[currentQuestionIndex].getTime()) /
        1000;
    }
    timeEnded = new Date();

    questions.forEach((question, index) => {
      if (!question) return;

      const isCorrect = selectedAnswers[index] === question.correctAnswer;
      let points = 0;

      switch (question.difficulty) {
        case "Beginner":
          points = 1;
          if (isCorrect) beginnerScore += points;
          break;
        case "Intermediate":
          points = 2;
          if (isCorrect) intermediateScore += points;
          break;
        case "Advanced":
          points = 3;
          if (isCorrect) advancedScore += points;
          break;
      }

      totalPossible += points;
      if (isCorrect) totalScore += points;
    });

    const percentage =
      totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 0;

    return {
      totalScore,
      beginnerScore,
      intermediateScore,
      advancedScore,
      totalPossible,
      percentage,
    };
  }

  function submitQuiz() {
    results = calculateScore();
    quizCompleted = true;
  }

  function restartQuiz() {
    quizStarted = false;
    quizCompleted = false;
    welcomeScreen = false;
    currentQuestionIndex = 0;
    selectedAnswers = [];
    answeredQuestions = [];
    questionTimeSpent = [];
    questionStartTimes = [];
    questions = [];
    timeStarted = null;
    timeEnded = null;
    results = {
      totalScore: 0,
      beginnerScore: 0,
      intermediateScore: 0,
      advancedScore: 0,
      totalPossible: 0,
      percentage: 0,
    };
  }

  function getQuestionProgressColor(index: number) {
    if (index === currentQuestionIndex) return "bg-btnBg";
    if (selectedAnswers[index] >= 0) return "bg-green-500";
    return "bg-gray-300";
  }

  function getTotalTimeSpent() {
    if (!timeStarted || !timeEnded) return "0:00";
    const totalSeconds = Math.floor(
      (timeEnded.getTime() - timeStarted.getTime()) / 1000
    );
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? "0" + seconds : seconds}`;
  }
</script>

<svelte:head>
  <title>
    Digital DSA: Let's Discover Your Ideal Lender with the Best Rates Tailored
    to Your Profile!
  </title>
</svelte:head>

{#if loading}
  <div class="flex justify-center items-center h-64">
    <Loader />
  </div>
{:else if welcomeScreen}
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
    id="formData"
  >
    <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
      <div class="absolute right-[2rem] top-4 w-full">
        <FormLogo />
      </div>
      <h2 class="font-FirstHead text-minSubHead md:text-headFont">
        Test Your Knowledge Now!
      </h2>
      <p class="font-Paragraph text-minParaFont italic">
        Take our 5-minute adaptive quiz to discover your expertise level!
      </p>
      <div class="bg-gray-50 p-6 rounded-lg">
        <h3 class="font-FourthHead text-subParaFont lg:text-paraFont">
          Why Take the Quiz?
        </h3>
        <ul class="flex flex-col text-leastPara pt-2">
          <li class="flex items-center">
            <svg
              class="h-5 w-5 text-btnBg mr-2 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span><strong>Quick:</strong> Just 10 questions (~5 minutes)</span>
          </li>
          <li class="flex items-start">
            <svg
              class="h-5 w-5 text-btnBg mr-2 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span
              ><strong>Adaptive:</strong> Questions for all skill levels</span
            >
          </li>
          <li class="flex items-start">
            <svg
              class="h-5 w-5 text-btnBg mr-2 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span
              ><strong>Insightful:</strong> Detailed answer explanations</span
            >
          </li>
          <li class="flex items-start">
            <svg
              class="h-5 w-5 text-btnBg mr-2 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span
              ><strong>Rewarding:</strong> Compare your score with others</span
            >
          </li>
        </ul>
      </div>
      <div class="flex justify-around gap-6 mb-6 border py-4 rounded-md">
        <div class="text-center">
          <div class="font-FourthHead text-subTitle text-btnBg">93%</div>
          <div class="font-Paragraph text-leastPara text-gray-500">
            Completion Rate
          </div>
        </div>
        <div class="text-center">
          <div class="font-FourthHead text-subTitle text-btnBg">4.8/5</div>
          <div class="font-Paragraph text-leastPara text-gray-500">
            User Rating
          </div>
        </div>
        <div class="text-center">
          <div class="font-FourthHead text-subTitle text-btnBg">
            5 <span class="text-leastPara">min</span>
          </div>
          <div class="font-Paragraph text-leastPara text-gray-500">
            Avg. Time
          </div>
        </div>
      </div>
      <p class="text-center font-Paragraph text-leastPara text-gray-500">
        Join <strong class="font-FourthHead">10,000+</strong> users who’ve tested
        their knowledge!
      </p>
      <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
        <div
          class="flex flex-row mx-auto pt-[2rem] justify-between gap-4 w-full"
        >
          <button
            type="button"
            on:click={() => history.back()}
            class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
          >
            Back
          </button>
          <button
            type="button"
            on:click={() => (welcomeScreen = false)}
            class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect"
          >
            Start Quiz Now
          </button>
        </div>
      </div>
    </div>
  </section>
{:else if !quizStarted}
  <section
    class="w-[320px] xs:w-10/12 xl:w-8/12 2xl:w-6/12 flex-col mx-auto items-center justify-center h-full relative rounded-3xl shadow-md shadow-firstBg/50 border bg-white"
    id="formData"
  >
    <div class="flex flex-col w-11/12 gap-2 justify-center mx-auto pt-[2rem]">
      <div class="absolute right-[2rem] top-4 w-full">
        <FormLogo />
      </div>

      <div class="flex flex-col gap-2 flex-start w-full">
        <h2 class="font-FirstHead text-minSubHead md:text-headFont">
          Knowledge Assessment Quiz
        </h2>
      </div>

      <div class="flex flex-col gap-4 mt-[2rem]">
        <h3 class="font-FourthHead text-subParaFont lg:text-paraFont">
          Select a Category
        </h3>
      </div>

      <div class="grid md:grid-cols-2 md:gap-2 gap-1 cursor-pointer">
        <Radio
          groupName="category"
          groupValue="Home Loan"
          bind:groupVal={selectedCategory}
          groupId="HomeLoan"
        />
        <Radio
          groupName="category"
          groupValue="Plot & Construction Loan"
          bind:groupVal={selectedCategory}
          groupId="Plot & Construction Loan"
        />
        <Radio
          groupName="category"
          groupValue="Personal Loan"
          bind:groupVal={selectedCategory}
          groupId="Personal Loan"
        />
        <Radio
          groupName="category"
          groupValue="Business Loan"
          bind:groupVal={selectedCategory}
          groupId="Business Loan"
        />

        <Radio
          groupName="category"
          groupValue="Loan Against Property (LAP)"
          bind:groupVal={selectedCategory}
          groupId="Loan Against Property (LAP)"
        />

        <Radio
          groupName="category"
          groupValue="OverDraft/ Dropline OverDraft"
          bind:groupVal={selectedCategory}
          groupId="OverDraft/ Dropline OverDraft"
        />
      </div>

      <div>
        <p
          class="mb-6 border rounded-md p-2 text-gray-600 font-Paragraph text-minParaFont italic"
        >
          You will be tested on your knowledge of <span class="font-FourthHead"
            >{selectedCategory}</span
          >. The quiz contains multiple-choice questions of varying difficulty
          levels.
        </p>

        <div class="flex flex-row w-full py-[1.5rem] justify-between gap-4">
          <button
            type="button"
            on:click={() => (welcomeScreen = true)}
            class="md:w-2/12 w-4/12 py-3 font-Paragraph text-subParaFont rounded-md back-button test"
          >
            Back
          </button>
          <button
            type="button"
            on:click={startQuiz}
            class="md:w-4/12 font-Paragraph text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect"
          >
            Start
          </button>
        </div>
      </div>
    </div>
  </section>
{:else if quizCompleted}
  <div class="bg-white p-8 rounded-xl shadow-lg max-w-3xl mx-auto">
    <div class="text-center mb-8">
      <div class="inline-block p-2 rounded-full bg-btnBg text-white mb-4">
        <svg
          class="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h1 class="text-3xl font-bold mb-2">Quiz Completed!</h1>
      <p class="text-gray-600">
        You completed the quiz in {getTotalTimeSpent()}
      </p>
    </div>

    <div class="mb-8">
      <div class="flex justify-center items-center mb-6">
        <div class="relative w-48 h-48">
          <svg class="w-full h-full" viewBox="0 0 100 100">
            <circle
              class="text-gray-200"
              stroke-width="10"
              stroke="currentColor"
              fill="transparent"
              r="40"
              cx="50"
              cy="50"
            />
            <circle
              class="text-btnBg"
              stroke-width="10"
              stroke-dasharray={251.2}
              stroke-dashoffset={251.2 - (251.2 * results.percentage) / 100}
              stroke-linecap="round"
              stroke="currentColor"
              fill="transparent"
              r="40"
              cx="50"
              cy="50"
            />
          </svg>
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="text-center">
              <span class="text-4xl font-bold text-btnBg"
                >{results.percentage}%</span
              >
              <span class="block text-sm text-gray-500">Score</span>
            </div>
          </div>
        </div>
      </div>

      <div class="text-center mb-6">
        <div class="text-xl mb-2">
          <span class="font-bold text-btnBg">{results.totalScore}</span> out of
          <span class="font-bold">{results.totalPossible}</span> points
        </div>
        <div class="text-lg font-medium text-gray-700">
          {#if results.percentage >= 90}
            Excellent! You're an expert!
          {:else if results.percentage >= 75}
            Great job! You have strong knowledge.
          {:else if results.percentage >= 60}
            Good work! You have a solid understanding.
          {:else if results.percentage >= 40}
            Not bad! Keep learning to improve.
          {:else}
            You're just getting started. Keep practicing!
          {/if}
        </div>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row justify-center gap-4 mb-8">
      <button
        on:click={restartQuiz}
        class="px-6 py-3 bg-gradient-to-r from-btnBg to-btnBg text-white rounded-lg hover:shadow-lg transition-all"
      >
        Take Another Quiz
      </button>
      <button
        on:click={() => goto("/get-started/how-can-we-help")}
        class="px-6 py-3 border border-btnBg text-btnBg rounded-lg hover:bg-btnBg/50 transition-all"
      >
        Continue to Form
      </button>
    </div>
  </div>
{:else if quizStarted && !quizCompleted}
  <section
    class="max-w-md xs:max-w-full w-full bg-white text-black rounded-3xl shadow-lg border relative mx-auto z-10"
    id="formData"
  >
    <div
      class="flex flex-col gap-6 px-4 py-8 md:px-8 md:py-12 lg:max-w-3xl lg:mx-auto"
    >
      <FormLogo />
      <div>
        <div class="flex justify-between items-center mb-2">
          <div class="text-sm font-medium text-gray-500">
            Question {currentQuestionIndex + 1} of {questions.length}
          </div>
          <div class="text-sm font-medium text-btnBg">
            {Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%
            Complete
          </div>
        </div>
        <div class="w-full bg-gray-200 h-2 rounded-full mb-6">
          <div
            class="bg-btnBg h-full rounded-full"
            style="width: {Math.round(
              ((currentQuestionIndex + 1) / questions.length) * 100
            )}%"
          />
        </div>
        <h2 class="text-xl font-semibold mb-6">
          {questions[currentQuestionIndex]?.text || "Loading..."}
        </h2>
        <div class="space-y-3 mb-4">
          {#each questions[currentQuestionIndex]?.choices || [] as choice, i}
            <div class="flex w-full items-center">
              <label
                for={`question-${currentQuestionIndex}-choice-${i}`}
                class={`relative font-Paragraph text-para flex border px-4 w-full py-[0.8rem] rounded-md border-iconColor items-center transition-all duration-200 ${
                  answeredQuestions[currentQuestionIndex]
                    ? i === questions[currentQuestionIndex].correctAnswer
                      ? "bg-green-50 border-green-200"
                      : i === selectedAnswers[currentQuestionIndex]
                        ? "bg-red-50 border-red-200"
                        : "bg-gray-50 border-gray-200"
                    : selectedAnswers[currentQuestionIndex] === i
                      ? "bg-btnBg border-btnBg text-white"
                      : "bg-white hover:bg-gray-50 border-gray-200"
                } ${answeredQuestions[currentQuestionIndex] ? "pointer-events-none opacity-70" : "cursor-pointer"}`}
              >
                <input
                  type="radio"
                  id={`question-${currentQuestionIndex}-choice-${i}`}
                  name={`question-${currentQuestionIndex}`}
                  class="sr-only"
                  bind:group={selectedAnswers[currentQuestionIndex]}
                  value={i}
                  on:change={() => selectAnswer(i)}
                  disabled={answeredQuestions[currentQuestionIndex]}
                />
                {#if answeredQuestions[currentQuestionIndex]}
                  {#if i === questions[currentQuestionIndex].correctAnswer}
                    <div class="flex items-center">
                      <i class="fa-solid fa-circle-check text-green-500 mr-2" />
                      <span>{choice}</span>
                    </div>
                  {:else if i === selectedAnswers[currentQuestionIndex] && i !== questions[currentQuestionIndex].correctAnswer}
                    <div class="flex items-center">
                      <i class="fa-solid fa-circle-xmark text-dangerColor mr-2" />
                      <span>{choice}</span>
                    </div>
                  {:else}
                    <div class="flex items-center">
                      <i class="fa-regular fa-circle text-gray-400 mr-2" />
                      <span>{choice}</span>
                    </div>
                  {/if}
                {:else}
                  <div class="flex items-center">
                    {#if selectedAnswers[currentQuestionIndex] === i}
                      <i class="fa-solid fa-circle-check text-btnBg mr-2" />
                    {:else}
                      <i class="fa-regular fa-circle border-iconColor mr-2" />
                    {/if}
                    <span>{choice}</span>
                  </div>
                {/if}
              </label>
            </div>
          {/each}
        </div>
        {#if answeredQuestions[currentQuestionIndex] && questions[currentQuestionIndex]?.explanation}
          <div
            class="mt-4 p-4 bg-gray-50 rounded-lg border-l-4 border-btnBg mb-6"
          >
            <h3 class="font-semibold text-gray-800 mb-2">Explanation:</h3>
            <div class="rich-text-content text-gray-700">
              {@html questions[currentQuestionIndex].explanation}
            </div>
          </div>
        {/if}
        <div class="flex justify-between">
          <button
            type="button"
            on:click={previousQuestion}
            class="md:w-2/12 w-4/12 py-3 font-Paragraph text-[3vw] xs:text-para rounded-md test"
          >
            Previous
          </button>
          {#if currentQuestionIndex === questions.length - 1}
            <button
              type="button"
              on:click={submitQuiz}
              disabled={!answeredQuestions[currentQuestionIndex]}
              class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit
            </button>
          {:else}
            <button
              type="button"
              on:click={nextQuestion}
              disabled={!answeredQuestions[currentQuestionIndex]}
              class="md:w-4/12 font-Paragraph text-minParaFont lg:text-subParaFont bg-btnBg w-full py-3 rounded-md next-button glowEffect"
            >
              Next
            </button>
          {/if}
        </div>
      </div>
    </div>
  </section>
{/if}

{#if showReloadPopup}
  <div
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div class="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
      <div class="flex items-center mb-4 text-red-600">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-6 w-6 mr-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <h3 class="text-lg font-bold">Warning: Quiz in Progress</h3>
      </div>
      <p class="mb-6 text-gray-700">
        Reloading the page will cause you to lose your current quiz progress.
        All your answers will be lost.
      </p>
      <div class="flex justify-end space-x-3">
        <button
          on:click={cancelReload}
          class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          on:click={confirmReload}
          class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Reload Anyway
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .test {
    box-shadow: rgba(145, 114, 114, 0.56) 0px 2px 2px;
  }

  @keyframes radiation {
    0% {
      border-color: rgb(182, 10, 1);
      box-shadow: 0 0 5px rgba(191, 7, 182, 0.852);
    }
    50% {
      border-color: rgba(255, 255, 0, 1);
      box-shadow: 0 0 15px rgba(255, 255, 0, 0.8);
    }
    100% {
      border-color: rgba(234, 154, 25, 0.963);
      box-shadow: 0 0 5px rgba(169, 79, 27, 0.337);
    }
  }

  .glowEffect {
    width: 220px;
    height: 50px;
    border: none;
    outline: none;
    color: #fff;
    background: #111;
    cursor: pointer;
    position: relative;
    z-index: 0;
    border-radius: 10px;
  }

  .glowEffect:before {
    content: "";
    background: linear-gradient(
      45deg,
      #ff0000,
      #ff7300,
      #fffb00,
      #48ff00,
      #00ffd5,
      #002bff,
      #7a00ff,
      #ff00c8,
      #ff0000
    );
    position: absolute;
    top: -2px;
    left: -2px;
    background-size: 400%;
    z-index: -1;
    filter: blur(5px);
    width: calc(100% + 4px);
    height: calc(100% + 4px);
    animation: glowing 20s linear infinite;
    opacity: 1;
    transition: opacity 0.3s ease-in-out;
    border-radius: 10px;
  }

  .glowEffect:active:after {
    background: transparent;
  }

  .glowEffect:after {
    z-index: -1;
    content: "";
    position: absolute;
    width: 100%;
    height: 100%;
    background: #111;
    border: 2px solid #fcb650;
    left: 0;
    top: 0;
    border-radius: 10px;
  }

  @keyframes glowing {
    0% {
      background-position: 0 0;
    }
    50% {
      background-position: 400% 0;
    }
    100% {
      background-position: 0 0;
    }
  }

  label:has(input:checked) {
    background-color: black;
    color: white;
    border: 2px solid #fcb650;
  }

  :global(.rich-text-content) {
    line-height: 1.5;
  }

  :global(.rich-text-content a) {
    color: #4f46e5;
    text-decoration: underline;
  }

  :global(.rich-text-content ul) {
    list-style-type: disc;
    padding-left: 1.5rem;
  }

  :global(.rich-text-content ol) {
    list-style-type: decimal;
    padding-left: 1.5rem;
  }

  :global(.rich-text-content p) {
    margin-bottom: 0.5rem;
  }

  :global(.rich-text-content strong) {
    font-weight: 600;
  }

  :global(.rich-text-content em) {
    font-style: italic;
  }

  :global(.rich-text-content mark) {
    background-color: #fef3c7;
    padding: 0.1em 0.2em;
    border-radius: 0.2em;
  }
</style>
