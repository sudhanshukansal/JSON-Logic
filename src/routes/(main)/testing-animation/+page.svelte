<script>
  import { gsap } from "gsap";
  import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

  gsap.registerPlugin(ScrollTrigger);

  // Animate numeric values
  gsap.from("#emi", {
    textContent: 0,
    duration: 2,
    ease: "power2.out",
    snap: { textContent: 1 },
    onUpdate() {
      document.getElementById("emi").textContent =
        `₹${Math.round(this.targets()[0].textContent)}`;
    },
  });

  gsap.from("#cibil", {
    textContent: 0,
    duration: 2.5,
    ease: "power2.out",
    snap: { textContent: 1 },
    onUpdate() {
      document.getElementById("cibil").textContent = Math.round(
        this.targets()[0].textContent
      );
    },
  });

  // Animate callout labels on scroll
  const labels = [
    { trigger: "#callout-applicant", label: "#label-applicant" },
    { trigger: "#callout-emi", label: "#label-emi" },
    { trigger: "#callout-approval", label: "#label-approval" },
    { trigger: "#callout-banks", label: "#label-banks" },
    { trigger: "#callout-tips", label: "#label-tips" },
  ];

  labels.forEach(({ trigger, label }) => {
    gsap.to(label, {
      opacity: 1,
      x: 40,
      duration: 0.8,
      scrollTrigger: {
        trigger,
        start: "top center+=50",
        toggleActions: "play none none reverse",
      },
    });
  });
</script>

<section class="bg-gray-100 py-16 px-4 sm:px-8 lg:px-20">
  <div class="max-w-6xl mx-auto relative">
    <!-- Simulated PDF Container -->
    <div
      class="relative bg-white border border-gray-200 rounded-2xl shadow-xl p-8 text-sm font-sans"
      id="report"
    >
      <!-- Header -->
      <div class="text-center mb-6">
        <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">
          DIGITAL DSA PREMIUM REPORT
        </h2>
        <p class="text-gray-500 mt-1">Generated: 19th June 2025</p>
      </div>

      <!-- Applicant Info -->
      <div class="grid grid-cols-2 gap-4 text-gray-700 mb-6 relative">
        <div id="callout-applicant">
          <strong>Applicant:</strong> Rishabh Mehta
        </div>
        <div><strong>Type:</strong> Salaried</div>
        <div>
          <strong>CIBIL Score:</strong>
          <span id="cibil" class="font-semibold text-yellow-600">745</span>
        </div>
        <div><strong>Bank Match:</strong> HDFC Bank (92%)</div>
      </div>

      <!-- EMI Summary -->
      <div class="mb-6 relative" id="callout-emi">
        <h3 class="text-lg font-semibold text-indigo-700 mb-2">
          💰 EMI Summary
        </h3>
        <ul class="list-disc list-inside space-y-1 text-gray-700">
          <li>
            <strong>EMI:</strong>
            <span id="emi" class="font-semibold text-indigo-600">₹15,425</span>
          </li>
          <li><strong>Interest Rate:</strong> 8.5%</li>
          <li><strong>Tenure:</strong> 15 Years</li>
          <li><strong>Total Payable:</strong> ₹27.76 Lakhs</li>
        </ul>
      </div>

      <!-- Approval Score -->
      <div class="mb-6 relative" id="callout-approval">
        <h3 class="text-lg font-semibold text-green-700 mb-2">
          🟢 Approval Score
        </h3>
        <p>✅ High Approval Probability</p>
        <p>⏱ Estimated Processing Time: 2.4 Days</p>
      </div>

      <!-- Banks -->
      <div class="mb-6" id="callout-banks">
        <h3 class="text-lg font-semibold text-blue-700 mb-2">
          🏦 Recommended Banks
        </h3>
        <ul class="list-disc list-inside text-gray-700 space-y-1">
          <li>HDFC Bank – 92% Match</li>
          <li>ICICI Bank – 88% Match</li>
        </ul>
      </div>

      <!-- Tips -->
      <div class="mb-6" id="callout-tips">
        <h3 class="text-lg font-semibold text-orange-700 mb-2">
          💡 Actionable Tips
        </h3>
        <ul class="list-disc list-inside space-y-1 text-gray-700">
          <li>Reduce credit card utilization</li>
          <li>Keep EMI under 50% of income</li>
        </ul>
      </div>

      <!-- CTA -->
      <div class="mt-8 text-center">
        <button
          class="bg-indigo-600 text-white text-lg font-semibold px-6 py-3 rounded-full shadow-md hover:bg-indigo-700 transition"
        >
          🔓 Unlock Full Report @ ₹199
        </button>
      </div>
    </div>

    <!-- Bullet-style Callouts (floating divs) -->
    <div
      class="absolute top-20 -left-44 w-40 bg-white rounded-xl shadow-md p-3 opacity-0"
      id="label-applicant"
    >
      👤 Applicant Details
    </div>
    <div
      class="absolute top-[250px] -left-44 w-40 bg-white rounded-xl shadow-md p-3 opacity-0"
      id="label-emi"
    >
      📊 EMI & Interest
    </div>
    <div
      class="absolute top-[430px] -left-44 w-40 bg-white rounded-xl shadow-md p-3 opacity-0"
      id="label-approval"
    >
      🟢 Approval Score
    </div>
    <div
      class="absolute top-[580px] -left-44 w-40 bg-white rounded-xl shadow-md p-3 opacity-0"
      id="label-banks"
    >
      🏦 Bank Matches
    </div>
    <div
      class="absolute top-[740px] -left-44 w-40 bg-white rounded-xl shadow-md p-3 opacity-0"
      id="label-tips"
    >
      💡 Improvement Tips
    </div>
  </div>
</section>
