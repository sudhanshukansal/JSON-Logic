<script>
    import { page } from "$app/stores";
    import { onMount } from "svelte";
    import { fade, fly } from "svelte/transition";
    let url = page.url.href;

    let analyzing = false;
    let results = null;
    let error = null;
    let ShowSEO = false;
    const scoreCategories = {
        critical: { min: 90, color: "bg-green-100 border-green-500" },
        important: { min: 70, color: "bg-yellow-100 border-yellow-500" },
        minor: { min: 50, color: "bg-red-100 border-red-500" },
    };
    function getScoreColor(score) {
        if (score >= 90) return "text-green-600";
        if (score >= 70) return "text-yellow-600";
        return "text-red-600";
    }

    async function analyzeURL() {
        if (!url) return;

        analyzing = true;
        error = null;
        try {
            const response = await fetch("/api/SeoAnalyzer", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ url }),
            });

            results = await response.json();
        } catch (err) {
            error = "Failed to analyze URL. Please try again.";
        } finally {
            analyzing = false;
        }
    }

    onMount(() => {
        page.subscribe((value) => {
            url = value.url.href;
        });
        analyzeURL();
        window.openModal = function (modalId) {
            document.getElementById(modalId).style.display = "block";
            document
                .getElementsByTagName("body")[0]
                .classList.add("overflow-y-hidden");
        };

        window.closeModal = function (modalId) {
            document.getElementById(modalId).style.display = "none";
            document
                .getElementsByTagName("body")[0]
                .classList.remove("overflow-y-hidden");
        };

        // Close all modals when press ESC
        document.onkeydown = function (event) {
            event = event || window.event;
            if (event.keyCode === 27) {
                document
                    .getElementsByTagName("body")[0]
                    .classList.remove("overflow-y-hidden");
                let modals = document.getElementsByClassName("modal");
                Array.prototype.slice.call(modals).forEach((i) => {
                    i.style.display = "none";
                });
            }
        };
    });
</script>

<div class="fixed bottom-4 right-4 z-50">
    <button
        class="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-full shadow-lg"
        onclick="openModal('modelConfirm')"
    >
        Show SEO
    </button>
</div>

<div class="container mx-auto max-w-6xl">
    <div
        id="modelConfirm"
        class="fixed hidden z-50 inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full px-4"
    >
        <div class="relative top-20 shadow-xl rounded-md bg-white max-w-lg">
            <div class="flex justify-end p-2">
                <button
                    onclick="closeModal('modelConfirm')"
                    type="button"
                    class="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center"
                >
                    <svg
                        class="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            fill-rule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clip-rule="evenodd"
                        ></path>
                    </svg>
                </button>
            </div>

            <div class="p-6 pt-0">
                {#if results}
                    Current URL:- {url}
                    <div
                        class="mb-8 text-center"
                        transition:fly={{ y: 200, duration: 2000 }}
                    >
                        <div
                            class="text-6xl font-bold {getScoreColor(
                                results.overallScore,
                            )}"
                        >
                            {results.overallScore}
                        </div>
                        <div class="text-gray-600 mt-2">Overall SEO Score</div>
                    </div>
                    <div class="space-y-6">
                        <!-- Critical Issues -->
                        <div
                            class="border rounded p-4 {scoreCategories.critical
                                .color}"
                        >
                            <h2 class="text-xl font-semibold mb-4">
                                Critical Issues
                            </h2>
                            <ul class="space-y-2">
                                {#each results.criticalIssues as issue}
                                    <li class="flex items-start">
                                        <span class="text-dangerColor mr-2">⚠️</span
                                        >
                                        <div>
                                            <p class="font-medium">
                                                {issue.title}
                                            </p>
                                            <p class="text-gray-600">
                                                {issue.description}
                                            </p>
                                        </div>
                                    </li>
                                {/each}
                            </ul>
                        </div>

                        <!-- Important Improvements -->
                        <div
                            class="border rounded p-4 {scoreCategories.important
                                .color}"
                        >
                            <h2 class="text-xl font-semibold mb-4">
                                Important Improvements
                            </h2>
                            <ul class="space-y-2">
                                {#each results.importantIssues as issue}
                                    <li class="flex items-start">
                                        <span class="text-yellow-500 mr-2"
                                            >⚠️</span
                                        >
                                        <div>
                                            <p class="font-medium">
                                                {issue.title}
                                            </p>
                                            <p class="text-gray-600">
                                                {issue.description}
                                            </p>
                                        </div>
                                    </li>
                                {/each}
                            </ul>
                        </div>

                        <!-- Minor Suggestions -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Minor Suggestions
                            </h2>
                            <ul class="space-y-2">
                                {#each results.minorIssues as issue}
                                    <li class="flex items-start">
                                        <span class="text-blue-500 mr-2"
                                            >ℹ️</span
                                        >
                                        <div>
                                            <p class="font-medium">
                                                {issue.title}
                                            </p>
                                            <p class="text-gray-600">
                                                {issue.description}
                                            </p>
                                        </div>
                                    </li>
                                {/each}
                            </ul>
                        </div>
                    </div>

                    <div class="space-y-6">
                        <!-- Meta Tags -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Meta Tags
                            </h2>
                            <div class="space-y-4">
                                <div>
                                    <h3 class="font-medium">
                                        Title Tag ({results.meta.title.length} characters)
                                    </h3>
                                    <p class="text-gray-600">
                                        {results.meta.title.text}
                                    </p>
                                    <div
                                        class="mt-1 text-sm {results.meta.title
                                            .score >= 90
                                            ? 'text-green-600'
                                            : 'text-yellow-600'}"
                                    >
                                        {results.meta.title.feedback}
                                    </div>
                                </div>
                                <div>
                                    <h3 class="font-medium">
                                        Meta Description ({results.meta
                                            .description.length} characters)
                                    </h3>
                                    <p class="text-gray-600">
                                        {results.meta.description.text}
                                    </p>
                                    <div
                                        class="mt-1 text-sm {results.meta
                                            .description.score >= 90
                                            ? 'text-green-600'
                                            : 'text-yellow-600'}"
                                    >
                                        {results.meta.description.feedback}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- URL Structure -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                URL Structure
                            </h2>
                            <div class="space-y-2">
                                <p>Length: {results.url.length} characters</p>
                                <p>
                                    Keywords in URL: {results.url.keywords.join(
                                        ", ",
                                    )}
                                </p>
                                <p
                                    class="text-sm {results.url.score >= 90
                                        ? 'text-green-600'
                                        : 'text-yellow-600'}"
                                >
                                    {results.url.feedback}
                                </p>
                            </div>
                        </div>

                        <!-- Robots & Canonical -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Indexing & Canonicalization
                            </h2>
                            <div class="space-y-2">
                                <p>
                                    Robots Meta: {results.robots.directive ||
                                        "Not specified"}
                                </p>
                                <p>
                                    Canonical URL: {results.canonical.url ||
                                        "Not specified"}
                                </p>
                                <p
                                    class="text-sm {results.robots.score >= 90
                                        ? 'text-green-600'
                                        : 'text-yellow-600'}"
                                >
                                    {results.robots.feedback}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-6">
                        <!-- Content Structure -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Content Structure
                            </h2>
                            <div class="space-y-4">
                                <div>
                                    <h3 class="font-medium">Headings</h3>
                                    <ul class="mt-2 space-y-1">
                                        {#each Object.entries(results.headings) as [tag, data]}
                                            <li>
                                                {tag}: {data.count} headings
                                                {#if data.missing}
                                                    <span
                                                        class="text-dangerColor text-sm ml-2"
                                                        >Missing {tag}</span
                                                    >
                                                {/if}
                                            </li>
                                        {/each}
                                    </ul>
                                </div>
                                <div>
                                    <h3 class="font-medium">
                                        Content Analysis
                                    </h3>
                                    <ul class="mt-2 space-y-1">
                                        <li>
                                            Word count: {results.content
                                                .wordCount}
                                        </li>
                                        <li>
                                            Paragraphs: {results.content
                                                .paragraphCount}
                                        </li>
                                        <li>
                                            Average sentence length: {results
                                                .content.avgSentenceLength}
                                            words
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <!-- Keywords -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Keyword Analysis
                            </h2>
                            <div class="space-y-4">
                                <div>
                                    <h3 class="font-medium">Main Keywords</h3>
                                    <ul class="mt-2 space-y-1">
                                        {#each results.keywords.main as keyword}
                                            <li>
                                                {keyword.term} - {keyword.density}%
                                                density
                                            </li>
                                        {/each}
                                    </ul>
                                </div>
                                <div>
                                    <h3 class="font-medium">LSI Keywords</h3>
                                    <ul class="mt-2 space-y-1">
                                        {#each results.keywords.lsi as keyword}
                                            <li>{keyword}</li>
                                        {/each}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <!-- Images -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Image Optimization
                            </h2>
                            <div class="space-y-2">
                                <p>Total images: {results.images.total}</p>
                                <p>
                                    Missing alt text: {results.images
                                        .missingAlt}
                                </p>
                                <p>
                                    Missing dimensions: {results.images
                                        .missingDimensions}
                                </p>
                                <p>
                                    Oversized images: {results.images.oversized}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-6">
                        <!-- Page Speed -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Page Speed Metrics
                            </h2>
                            <div class="space-y-2">
                                <p>
                                    Total page size: {results.performance
                                        .pageSize}
                                </p>
                                <p>HTML size: {results.performance.htmlSize}</p>
                                <p>CSS size: {results.performance.cssSize}</p>
                                <p>
                                    JavaScript size: {results.performance
                                        .jsSize}
                                </p>
                                <p>
                                    Image size: {results.performance.imageSize}
                                </p>
                            </div>
                        </div>

                        <!-- Load Times -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Load Time Analysis
                            </h2>
                            <div class="space-y-2">
                                <p>
                                    First Contentful Paint: {results.performance
                                        .fcp}s
                                </p>
                                <p>
                                    Time to Interactive: {results.performance
                                        .tti}s
                                </p>
                                <p>
                                    Loading Speed Score: {results.performance
                                        .score}/100
                                </p>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-6">
                        <!-- Mobile Optimization -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Mobile Optimization
                            </h2>
                            <div class="space-y-2">
                                <p>
                                    Viewport Meta: {results.mobile.viewport
                                        ? "✅ Present"
                                        : "❌ Missing"}
                                </p>
                                <p>
                                    Mobile Friendly: {results.mobile.friendly
                                        ? "✅ Yes"
                                        : "❌ No"}
                                </p>
                                <p>
                                    Touch Elements: {results.mobile
                                        .touchElements
                                        ? "✅ Properly Sized"
                                        : "❌ Too Small"}
                                </p>
                                <p>
                                    Font Size: {results.mobile.fontSize
                                        ? "✅ Readable"
                                        : "❌ Too Small"}
                                </p>
                            </div>
                        </div>

                        <!-- Mobile Performance -->
                        <div class="border rounded p-4">
                            <h2 class="text-xl font-semibold mb-4">
                                Mobile Performance
                            </h2>
                            <div class="space-y-2">
                                <p>
                                    Mobile Speed Score: {results.mobile
                                        .speedScore}/100
                                </p>
                                <p>
                                    Mobile Load Time: {results.mobile.loadTime}s
                                </p>
                            </div>
                        </div>
                    </div>
                {/if}

                <a
                    href="#"
                    onclick="closeModal('modelConfirm')"
                    class="text-gray-900 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-cyan-200 border border-gray-200 font-medium inline-flex items-center rounded-lg text-base px-3 py-2.5 text-center"
                    data-modal-toggle="delete-user-modal"
                >
                    Close
                </a>
            </div>
        </div>
    </div>
</div>
