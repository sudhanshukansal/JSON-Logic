<script lang="ts">
  import { assessPropertyRisk } from "$lib/data/propertyScenarios";
  import { generatePDFReport } from "$lib/utils/pdfGenerator";
  import {
    AlertTriangle,
    CheckCircle,
    Clock,
    DollarSign,
    FileText,
    FileUser,
    FileCheck,
    Home,
    Scale,
    Users,
    LandPlot,
    ScrollText,
    Download,
    ArrowLeft,
    Lock,
    FileStack,
    UserRoundCheck,
    UsersRound,
    ContactRound,
    Gem,
    BookmarkCheck,
    CheckCheck,
    ShieldCheck,
    MapPinHouse,
    ArrowRightLeft,
    Podcast,
  } from "lucide-svelte";
  import { goto } from "$app/navigation";
  import { createEventDispatcher } from "svelte";
  import PaymentButton from "$lib/components/RazorpayCheckout.svelte";
  import FormLogo from "$lib/components/FormLogo.svelte";
  import { boolean } from "zod";

  interface FormData {
    hasProperty: boolean;
    documentType: string;
    legalOwner: string;
    hasPossession: boolean;
    hasDispute: boolean;
    intent: string;
  }

  interface AssessmentResult {
    id: string;
    conditions: FormData;
    riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    urgency: "LOW" | "MEDIUM" | "HIGH" | "IMMEDIATE";
    legalStanding?: string;
    timeframe?: string;
    estimatedCost?: string;
    keyRisks?: string[];
    solutions?: string[];
    nextSteps?: string[];
    supremeCourtReference?: string;
    supremeCourtImpact?: string;
    courtRulingReference?: string;
    courtRulingImpact?: string;
    scenarioCode?: string;
  }

  let formData: FormData = {
    hasProperty: null,
    documentType: "",
    legalOwner: "",
    hasPossession: null,
    hasDispute: null,
    intent: "",
  };

  let assessment: AssessmentResult | null = null;
  let isLoading = false;
  let isGeneratingPDF = false;
  let errors: Record<string, string> = {};
  let paymentSuccessful = true;

  const dispatch = createEventDispatcher<{
    success: { orderId: string; paymentId: string; receiptData?: any };
    error: { message: string; originalError?: any };
  }>();

  function navigateToHome() {
    window.history.back();
  }

  function validateForm(): boolean {
    const newErrors: Record<string, string> = {};

    if (formData.hasProperty && !formData.documentType) {
      newErrors.documentType = "Please select the type of document you have";
    }

    if (formData.hasProperty && !formData.legalOwner) {
      newErrors.legalOwner = "Please specify who is the legal owner";
    }

    if (!formData.intent) {
      newErrors.intent = "Please select your primary intent";
    }

    errors = newErrors;
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    isLoading = true;

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const result = assessPropertyRisk(formData);

      let supremeCourtReference = null;
      let supremeCourtImpact = null;

      if (result.id.startsWith("SC_")) {
        const { getSupremeCourtReference } = await import("$lib/data/supremeCourtScenarios");
        const scReference = getSupremeCourtReference(result.id.replace("SC_", "SC-"));
        if (scReference) {
          supremeCourtReference = scReference.reference;
          supremeCourtImpact = scReference.impact;
        }
      }

      let courtRulingReference = result.courtRulingReference || null;
      let courtRulingImpact = result.courtRulingImpact || null;
      let scenarioCode = result.scenarioCode || null;

      assessment = {
        id: result.id,
        conditions: result.conditions,
        riskLevel: result.riskLevel,
        urgency: result.urgency,
        legalStanding: result.legalStanding,
        timeframe: result.timeframe,
        estimatedCost: result.estimatedCost,
        keyRisks: result.keyRisks,
        solutions: result.solutions,
        nextSteps: result.nextSteps,
        supremeCourtReference,
        supremeCourtImpact,
        courtRulingReference,
        courtRulingImpact,
        scenarioCode,
      };

      setTimeout(() => {
        document.getElementById("assessment-results")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } catch (error) {
      console.error("Assessment failed:", error);
      errors = { general: "Assessment failed. Please try again." };
    } finally {
      isLoading = false;
    }
  }

  async function handleGeneratePDF() {
    if (!assessment || !paymentSuccessful) return;

    isGeneratingPDF = true;

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      generatePDFReport(assessment);
    } catch (error) {
      console.error("PDF generation failed:", error);
      errors = {
        ...errors,
        pdf: "Failed to generate PDF. Please try again.",
      };
      dispatch("error", { message: errors.pdf });
    } finally {
      isGeneratingPDF = false;
    }
  }

  function handlePaymentSuccess(event: CustomEvent) {
    const { orderId, paymentId, receiptData } = event.detail;
    if (assessment) {
      const fullResult = assessPropertyRisk(formData);
      assessment = {
        ...assessment,
        legalStanding: fullResult.legalStanding,
        timeframe: fullResult.timeframe,
        estimatedCost: fullResult.estimatedCost,
        keyRisks: fullResult.keyRisks,
        solutions: fullResult.solutions,
        nextSteps: fullResult.nextSteps,
      };
      paymentSuccessful = true;
      dispatch("success", { orderId, paymentId, receiptData });
    }
  }

  function handlePaymentError(event: CustomEvent) {
    const { message } = event.detail;
    errors = { ...errors, pdf: message };
  }

  function handleInputChange(field: keyof FormData, value: any) {
    formData = { ...formData, [field]: value };
    if (errors[field]) {
      const { [field]: removed, ...rest } = errors;
      errors = rest;
    }

    // Scroll to the next question section
    setTimeout(() => {
      let nextSectionId: string | null = null;
      if (field === "hasProperty" && value !== null) {
        nextSectionId = "document-type";
      } else if (field === "documentType" && value) {
        nextSectionId = "legal-owner";
      } else if (field === "legalOwner" && value) {
        nextSectionId = "has-possession";
      } else if (field === "hasPossession" && value !== null) {
        nextSectionId = "has-dispute";
      } else if (field === "hasDispute" && value !== null) {
        nextSectionId = "intent";
      } else if( field === "intent" && value !== null){
        nextSectionId = "submit";
      }

      if (nextSectionId) {
        const nextSection = document.getElementById(nextSectionId);
        if (nextSection) {
          nextSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    }, 100);
  }

  function getRiskColor(level: string) {
    switch (level) {
      case "LOW":
        return "text-green-600 bg-green-50 border-green-200";
      case "MEDIUM":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "HIGH":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "CRITICAL":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  }

  function getUrgencyIcon(urgency: string) {
    switch (urgency) {
      case "LOW":
        return Clock;
      case "MEDIUM":
        return Clock;
      case "HIGH":
        return AlertTriangle;
      case "IMMEDIATE":
        return AlertTriangle;
      default:
        return Clock;
    }
  }

  function getUrgencyColor(urgency: string) {
    switch (urgency) {
      case "LOW":
        return "text-green-500";
      case "MEDIUM":
        return "text-yellow-500";
      case "HIGH":
        return "text-orange-500";
      case "IMMEDIATE":
        return "text-dangerColor";
      default:
        return "text-gray-500";
    }
  }
</script>

<style>
  html {
    scroll-behavior: smooth;
  }
  .min-h-screen {
    min-height: 100vh;
    overflow-y: auto;
  }
  button {
    white-space: normal;
    word-wrap: break-word;
  }
</style>

<div class="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-gray-50">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden relative">
      <div class="flex flex-col px-4 gap-2 justify-center mx-auto py-[1rem] bg-gray-200">
        <div class="absolute right-[2rem] top-4 w-full">
          <FormLogo />
        </div>
        <div class="flex flex-col gap-2">
          <h1 class="font-FirstHead text-minSubHead md:text-headFont">
            Property Risk Assessment
          </h1>
          <p class="font-Paragraph text-minParaFont italic">
            Based on Supreme Court guidelines and legal precedents.
          </p>
        </div>
      </div>

      <form on:submit={handleSubmit} class="p-4 sm:p-6">
        {#if errors.general}
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertTriangle class="w-5 h-5 text-dangerColor flex-shrink-0" />
            <p class="text-red-700">{errors.general}</p>
          </div>
        {/if}

        <div id="has-property" class="mt-[1rem] sm:mt-[2rem] flex flex-col gap-4 px-2 sm:px-0">
          <label class="font-FourthHead text-subParaFont sm:text-paraFont">
            Do you currently own/possess a property?
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {#each [{ value: "true", label: "I own and also possess property", icon: Home }, { value: "false", label: "I own but do not possess property", icon: Users }] as { value, label, icon }}
              <button
                type="button"
                on:click={() => handleInputChange("hasProperty", value)}
                class="px-3 py-2 rounded-xl border-2 transition-all font-Paragraph text-sm sm:text-base duration-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto {formData.hasProperty == value ? (value == 'true' ? 'border-green-500 bg-green-50 text-green-700' : 'border-yellow-500 bg-yellow-50 text-yellow-700') : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
              >
                <svelte:component this={icon} class="w-4 h-4 sm:w-5 sm:h-5" />
                <span class="font-medium text-left">{label}</span>
              </button>
            {/each}
          </div>
        </div>

       
          <div id="document-type" class="mt-[1rem] sm:mt-[2rem] flex flex-col gap-4 px-2 sm:px-0">
            <label class="font-FourthHead text-subParaFont sm:text-paraFont">
              What type of document do you have? *
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each [{ value: "registered_sale_deed", label: "Registered Sale Deed", icon: FileText }, { value: "gpa_agreement", label: "GPA/Agreement to Sell", icon: FileUser }, { value: "builder_buyer_agreement", label: "Builder-Buyer Agreement", icon: FileCheck }, { value: "inherited", label: "Inherited Property", icon: LandPlot }, { value: "mutation_only", label: "Only Mutation/Patta", icon: ScrollText }, { value: "other", label: "Other Documents", icon: FileStack }] as { value, label, icon }}
                <button
                  type="button"
                  on:click={() => handleInputChange("documentType", value)}
                  class="px-3 py-2 rounded-xl border-2 transition-all font-Paragraph text-sm sm:text-base duration-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto {formData.documentType === value ? (value === 'registered_sale_deed' ? 'border-green-500 bg-green-50 text-green-700' : (value === 'inherited' || value === 'builder_buyer_agreement' ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-red-500 bg-red-50 text-red-700')) : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
                >
                  <svelte:component this={icon} class="w-4 h-4 sm:w-5 sm:h-5" />
                  <span class="font-medium text-left">{label}</span>
                </button>
              {/each}
            </div>
            {#if errors.documentType}
              <p class="text-red-600 text-sm flex items-center gap-2">
                <AlertTriangle class="w-4 h-4" />
                {errors.documentType}
              </p>
            {/if}
          </div>
       

        
          <div id="legal-owner" class="mt-[1rem] sm:mt-[2rem] flex flex-col gap-4 px-2 sm:px-0">
            <label class="font-FourthHead text-subParaFont sm:text-paraFont">
              Who is the legal owner as per documents? *
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each [{ value: "self", label: "Myself", icon: UserRoundCheck }, { value: "parent_spouse", label: "Parent/Spouse", icon: UsersRound }, { value: "seller_name", label: "Seller's Name", icon: ContactRound }, { value: "other_family", label: "Other Family Member", icon: Gem }] as { value, label, icon }}
                <button
                  type="button"
                  on:click={() => handleInputChange("legalOwner", value)}
                  class="px-3 py-2 rounded-xl border-2 transition-all font-Paragraph text-sm sm:text-base duration-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto {formData.legalOwner === value ? (value === 'self' ? 'border-green-500 bg-green-50 text-green-700' : (value === 'parent_spouse' ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-red-500 bg-red-50 text-red-700')) : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
                >
                  <svelte:component this={icon} class="w-4 h-4 sm:w-5 sm:h-5" />
                  <span class="font-medium text-left">{label}</span>
                </button>
              {/each}
            </div>
            {#if errors.legalOwner}
              <p class="text-red-600 text-sm flex items-center gap-2">
                <AlertTriangle class="w-4 h-4 text-red-600" />
                {errors.legalOwner}
              </p>
            {/if}
          </div>
       

        {#if formData.hasProperty && formData.documentType && formData.legalOwner}
          <div id="has-possession" class="mt-[1rem] sm:mt-[2rem] flex flex-col gap-4 px-2 sm:px-0">
            <label class="font-FourthHead text-subParaFont sm:text-paraFont">
              Do you have physical possession of the property?
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each [{ value: true, label: "Yes, I have possession", icon: CheckCircle }, { value: false, label: "No, awaiting possession", icon: Clock }] as { value, label, icon }}
                <button
                  type="button"
                  on:click={() => handleInputChange("hasPossession", value)}
                  class="px-3 py-2 rounded-xl border-2 transition-all font-Paragraph text-sm sm:text-base duration-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto {formData.hasPossession === value ? (value === true ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700') : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
                >
                  <svelte:component this={icon} class="w-4 h-4 sm:w-5 sm:h-5 {formData.hasPossession === value ? (value === true ? 'text-green-700' : 'text-red-700') : 'text-gray-500'}" />
                  <span class="font-medium text-left">{label}</span>
                </button>
              {/each}
            </div>
          </div>
        {/if}

        {#if formData.hasProperty && formData.documentType && formData.legalOwner && (formData.hasPossession || formData.hasPossession === false)}
          <div id="has-dispute" class="mt-[1rem] sm:mt-[2rem] flex flex-col gap-4 px-2 sm:px-0">
            <label class="font-FourthHead text-subParaFont sm:text-paraFont">
              Is there any ongoing legal dispute regarding this property?
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each [{ value: false, label: "No disputes", icon: CheckCircle }, { value: true, label: "Yes, there are disputes", icon: AlertTriangle }] as { value, label, icon }}
                <button
                  type="button"
                  on:click={() => handleInputChange("hasDispute", value)}
                  class="px-3 py-2 rounded-xl border-2 transition-all font-Paragraph text-sm sm:text-base duration-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto {formData.hasDispute === value ? (value ? 'border-red-500 bg-red-50 text-red-700' : 'border-green-500 bg-green-50 text-green-700') : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
                >
                  <svelte:component this={icon} class="w-4 h-4 sm:w-5 sm:h-5" />
                  <span class="font-medium text-left">{label}</span>
                </button>
              {/each}
            </div>
          </div>
        {/if}

        {#if formData.hasProperty && formData.documentType && formData.legalOwner && (formData.hasPossession || formData.hasPossession === false) && (formData.hasDispute || formData.hasDispute === false)}
          <div id="intent" class="mt-[1rem] sm:mt-[2rem] flex flex-col gap-4 px-2 sm:px-0">
            <label class="font-FourthHead text-subParaFont sm:text-paraFont">
              What is your primary intent? *
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {#each [{ value: "check_status", label: "Check ownership status", icon: BookmarkCheck }, { value: "regularize", label: "Regularize ownership", icon: ShieldCheck }, { value: "sell", label: "Sell the property", icon: MapPinHouse }, { value: "transfer", label: "Transfer to family", icon: ArrowRightLeft }, { value: "get_advice", label: "Get legal advice", icon: Podcast }] as { value, label, icon }}
                <button
                  type="button"
                  on:click={() => handleInputChange("intent", value)}
                  class="px-3 py-2 rounded-xl border-2 transition-all font-Paragraph text-sm sm:text-base duration-200 flex items-center gap-2 sm:gap-3 w-full sm:w-auto {formData.intent === value ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-gray-200 hover:border-gray-300 text-gray-700'}"
                >
                  <svelte:component this={icon} class="w-4 h-4 sm:w-5 sm:h-5" />
                  <span class="font-medium text-left">{label}</span>
                </button>
              {/each}
            </div>
            {#if errors.intent}
              <p class="text-red-600 text-sm flex items-center gap-2">
                <AlertTriangle class="w-4 h-4" />
                {errors.intent}
              </p>
            {/if}
          </div>
        {/if}

        {#if formData.hasProperty && formData.documentType && formData.legalOwner && formData.intent}
          <div class="pt-4 sm:pt-6">
            <button
            id="submit"
              type="submit"
              disabled={isLoading}
              class="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 py-2 px-6 rounded-xl font-FourthHead text-sm sm:text-base transition-all duration-200 hover:from-yellow-500 hover:to-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg"
            >
              {#if isLoading}
                <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div>
                Analyzing...
              {:else}
                <Scale class="w-4 h-4 sm:w-5 sm:h-5" />
                Get Risk Assessment
              {/if}
            </button>
          </div>
        {/if}
      </form>
    </div>

    {#if assessment}
      <div id="assessment-results" class="mt-8 sm:mt-12 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div class="bg-gradient-to-r from-yellow-400 to-yellow-500 px-4 sm:px-6 py-4 flex items-center justify-between">
          <h2 class="font-FirstHead text-title flex items-center gap-2">
            <FileText size={20} />
            Your Property Risk Assessment
          </h2>
        </div>

        <div class="p-4 sm:p-6 space-y-8">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div class="p-4 sm:p-6 rounded-xl border-2 {getRiskColor(assessment.riskLevel)}">
              <div class="flex items-center gap-3 mb-3">
                <AlertTriangle size={20} />
                <h3 class="font-FourthHead text-sm sm:text-base">Risk Level</h3>
              </div>
              <p class="font-FourthHead text-base sm:text-subTitle mb-2">{assessment.riskLevel}</p>
              <p class="text-sm opacity-80">
                {#if assessment.riskLevel === "LOW"}Minimal legal risks identified{/if}
                {#if assessment.riskLevel === "MEDIUM"}Some attention required{/if}
                {#if assessment.riskLevel === "HIGH"}Significant risks present{/if}
                {#if assessment.riskLevel === "CRITICAL"}Immediate action required{/if}
              </p>
            </div>
            <div class="p-4 sm:p-6 rounded-xl border-2 border-gray-200 bg-gray-50">
              <div class="flex items-center gap-3 mb-3">
                <Scale class="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                <h3 class="text-sm sm:text-lg font-semibold text-gray-900">Legal Standing</h3>
              </div>
              <p class="text-gray-700 font-medium text-sm sm:text-base">{assessment.legalStanding}</p>
              {#if assessment.supremeCourtReference}
                <div class="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 class="text-sm font-semibold text-yellow-800 mb-1">Supreme Court Reference</h4>
                  <p class="text-sm text-yellow-700">{assessment.supremeCourtReference}</p>
                </div>
              {/if}
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div class="p-4 sm:p-6 rounded-xl border-2 border-gray-200 bg-gray-50">
              <div class="flex items-center gap-3 mb-3">
                <svelte:component this={getUrgencyIcon(assessment.urgency)} class="w-5 h-5 sm:w-6 sm:h-6 {getUrgencyColor(assessment.urgency)}" />
                <h3 class="text-sm sm:text-lg font-semibold text-gray-900">Urgency Level</h3>
              </div>
              <p class="text-base sm:text-xl font-bold text-gray-900 mb-2">{assessment.urgency}</p>
              <p class="text-sm text-gray-600">Act promptly to secure your property.</p>
            </div>
            <div class="p-4 sm:p-6 rounded-xl border-2 border-gray-200 bg-gray-50">
              <div class="flex items-center gap-3 mb-3">
                <DollarSign class="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                <h3 class="text-sm sm:text-lg font-semibold text-gray-900">Estimated Cost</h3>
              </div>
              <p class="text-base sm:text-xl font-bold text-gray-900">{assessment.estimatedCost}</p>
              <p class="text-sm text-gray-600">Including legal fees and documentation</p>
            </div>
          </div>

          <div class="p-4 sm:p-6 rounded-xl border-2 border-red-200 bg-red-50">
            <h3 class="text-sm sm:text-lg font-semibold text-red-800 mb-4 flex items-center gap-2">
              <AlertTriangle class="w-5 h-5" />
              Key Risks Identified
            </h3>
            <ul class="space-y-2">
              {#each assessment.keyRisks as risk}
                <li class="flex items-start gap-3 text-red-700">
                  <div class="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span class="text-sm sm:text-base">{risk}</span>
                </li>
              {/each}
            </ul>
          </div>

          <div class="p-4 sm:p-6 rounded-xl border-2 border-yellow-200 bg-yellow-50">
            <h3 class="text-sm sm:text-lg font-semibold text-yellow-800 mb-4 flex items-center gap-2">
              <CheckCircle class="w-5 h-5" />
              Recommended Solutions
            </h3>
            <ul class="space-y-3">
              {#each assessment.solutions as solution}
                <li class="flex items-start gap-3 text-yellow-700">
                  <CheckCircle class="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <span class="font-medium text-sm sm:text-base">{solution}</span>
                </li>
              {/each}
            </ul>
          </div>

          <div class="p-4 sm:p-6 rounded-xl border-2 border-green-200 bg-green-50">
            <h3 class="text-sm sm:text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
              <FileText class="w-5 h-5" />
              Immediate Next Steps
            </h3>
            <ol class="space-y-3">
              {#each assessment.nextSteps as step, index}
                <li class="flex items-start gap-3 text-green-700">
                  <div class="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">{index + 1}</div>
                  <span class="font-medium text-sm sm:text-base">{step}</span>
                </li>
              {/each}
            </ol>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>