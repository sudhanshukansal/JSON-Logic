<script>
  import { onMount, onDestroy } from "svelte";

  const carouselItems = [
    {
      id: 1,
      icon: "/images/coupleWithSister.jpg",
      title: "Premium Quality",
      description: "Top-tier products that exceed expectations",
      color: "from-yellow-400 to-orange-500",
      review:
        "DigitalDSA made my home loan journey smooth. The platform compares offers seamlessly and highlights the best deals. It's premium not just in design, but in performance too. Highly recommend for anyone looking for clarity in financial decisions.",
      name: "Sanjay Singh",
      job: "Senior Financial Advisor",
    },
    {
      id: 2,
      icon: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=300&fit=crop",
      title: "Community Driven",
      description: "Built by developers, for developers",
      color: "from-blue-400 to-purple-500",
      review:
        "What sets DigitalDSA apart is its commitment to user feedback. Features improve rapidly and the support team listens actively. It's a community-powered platform that keeps borrowers and agents at the center of every innovation.",
      name: "Rakesh Gupta",
      job: "Digital Loan Agent",
    },
    {
      id: 3,
      icon: "/images/blogImage2.jpg",
      title: "Lightning Fast",
      description: "Optimized for speed and performance",
      color: "from-green-400 to-btnBg",
      review:
        "I compared loan offers from 6 banks in less than 2 minutes. DigitalDSA's interface is lightning-fast and super responsive, even on mobile. Saved me hours of paperwork and follow-ups. Truly a time-saver for busy professionals.",
      name: "Priya Sharma",
      job: "Self-Employed – Architect",
    },
    {
      id: 4,
      icon: "/images/police-officer-loan.png",
      title: "Loved by Users",
      description: "Thousands of satisfied customers worldwide",
      color: "from-pink-400 to-red-500",
      review:
        "I love how DigitalDSA puts everything in one place—interest rates, eligibility, processing time. No pushy agents, just transparent choices. It felt empowering to make an informed decision. Truly built for user trust and ease.",
      name: "Saurabh Jain",
      job: "Assistant Sub-Inspector",
    },
    {
      id: 5,
      icon: "images/personal-loan-1.jpg",
      title: "Award Winning",
      description: "Recognized excellence in design and innovation",
      color: "from-amber-400 to-yellow-500",
      review:
        "DigitalDSA deserves all the accolades. Their design is clean, their process is intuitive, and results are instant. I found the best personal loan within minutes. A benchmark for how digital finance tools should work.",
      name: "Shashank Kapoor",
      job: "Product Manager – FinTech",
    },
    {
      id: 6,
      icon: "/images/manishPatel.jpg",
      title: "Secure & Reliable",
      description: "Enterprise-grade security and reliability",
      color: "from-indigo-400 to-purple-500",
      review:
        "As a banker, data privacy is everything. DigitalDSA clearly prioritizes user safety—bank-grade security, encrypted transactions, and zero spam. It's reliable, fast, and trustworthy. An ideal platform for clients and partners alike.",
      name: "Amit Khanna",
      job: "Loan Relationship Manager",
    },
  ];

   function preloadImage(url) {
    const img = new Image();
    img.src = url;
  }

  function handleHover() {
    const nextIndex = (currentIndex + 1) % carouselItems.length;
    const nextImage = carouselItems[nextIndex]?.icon;
    if (nextImage) preloadImage(nextImage);
  }



  let currentIndex = 0;
  let interval;
  let progress = 0;
  let animating = false;
  let isPaused = false;
  const delay = 4000;
  const progressStep = 100 / (delay / 100); // 100ms steps

  function next() {
    animating = true;
    currentIndex = (currentIndex + 1) % carouselItems.length;
    resetProgress();
  }

  function prev() {
    animating = true;
    currentIndex =
      (currentIndex - 1 + carouselItems.length) % carouselItems.length;
    resetProgress();
  }

  function startCarousel() {
    stopCarousel();
    interval = setInterval(() => {
      if (!isPaused) {
        progress += progressStep;
        if (progress >= 100) {
          progress = 0;
          next();
        }
      }
    }, 100);
  }

  function stopCarousel() {
    clearInterval(interval);
  }

  function resetProgress() {
    progress = 0;
    setTimeout(() => {
      animating = false;
    }, 300);
  }

  function handleMouseEnter() {
    isPaused = true;
    handleHover();
  }

  function handleMouseLeave() {
    isPaused = false;
  }

  onMount(() => {
    startCarousel();
  });

  onDestroy(() => {
    stopCarousel();
  });
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div
  class="relative overflow-hidden mx-auto"
  on:mouseenter={handleMouseEnter}
  on:mouseleave={handleMouseLeave}
  on:touchstart={handleMouseEnter}
>
  <div
    class="carousel-track flex transition-transform duration-300 ease-in-out "
  >
    {#key currentIndex}
      <div class="grid md:grid-cols-2 gap-6 items-center pb-6 md:p-6 min-h-[250px]">
        <!-- svelte-ignore a11y-img-redundant-alt -->
        <div class="lg:max-h-[80vh] h-[30vh] md:h-full">
          <img
            src={carouselItems[currentIndex].icon}
            alt="Reviewer photo"
            class="rounded-xl aspect-[4/3] object-cover object-top w-full h-full"
          />
        </div>

        <div class="flex flex-col gap-4 md:gap-8">
          <div>
            <svg
              class="h-6 md:h-8 w-6 md:w-8 text-btnBg"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"
              />
            </svg>
          </div>

          <blockquote
            class="font-FourthHead text-para text-gray-700 leading-relaxed"
          >
            "{carouselItems[currentIndex].review}"
          </blockquote>
          <div class="flex flex-col justify-start">
            <p class="font-FourthHead text-gray-900">
              — {carouselItems[currentIndex].name}
            </p>
            <p class="text-sm text-gray-500">
              {carouselItems[currentIndex].job}
            </p>
          </div>
        </div>
      </div>
    {/key}
  </div>

  <!-- Controls -->
  <div class="absolute bottom-4 right-4 flex gap-2">
    <button
      on:click={prev}
      class="px-4 py-2 border rounded font-medium text-sm transition-colors {animating
        ? 'border-gray-300 opacity-50 cursor-not-allowed'
        : 'border-btnBg text-btnBg hover:bg-btnBg hover:text-white'}"
      aria-label="Previous"
    >
      <i class="fa-solid fa-angle-left"></i>
    </button>
    <button
      on:click={next}
      class="px-4 py-2 border rounded font-medium text-sm transition-colors {animating
        ? 'border-gray-300 opacity-50 cursor-not-allowed'
        : 'border-btnBg text-btnBg hover:bg-btnBg hover:text-white'}"
      aria-label="Next"
    >
      <i class="fa-solid fa-angle-right"></i>
    </button>
  </div>

  <!-- Progress Bar -->
  <div class="absolute bottom-0 left-0 w-full h-1 bg-gray-200">
    <div
      class="h-full bg-btnBg transition-all duration-100 ease-linear"
      style="width: {progress}%"
    />
  </div>
</div>

<style>
  .carousel-track {
    will-change: transform;
  }
  button:focus-visible {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }
</style>
