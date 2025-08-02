<script lang="ts">
  import {
    FileText,
    AlertCircle,
    Check,
    Clock,
    CircleDollarSign,
  } from "lucide-svelte";

  export let type:
    | "application"
    | "document"
    | "approval"
    | "rejection"
    | "disbursement";
  export let title: string;
  export let description: string;
  export let time: string;

  function getIcon() {
    switch (type) {
      case "application":
        return { component: FileText, color: "text-blue-500" };
      case "document":
        return { component: AlertCircle, color: "text-amber-500" };
      case "approval":
        return { component: Check, color: "text-green-500" };
      case "rejection":
        return { component: Clock, color: "text-dangerColor" };
      case "disbursement":
        return { component: CircleDollarSign, color: "text-purple-500" };
    }
  }

  const icon = getIcon();
</script>

<div class="flex items-start space-x-3">
  <div class="p-2 rounded-full bg-gray-100 mt-1">
    <svelte:component this={icon.component} size={18} class={icon.color} />
  </div>
  <div>
    <h4 class="font-medium text-gray-900 text-sm">{title}</h4>
    <p class="text-gray-500 text-xs">{description}</p>
    <p class="text-gray-400 text-xs mt-1">{time}</p>
  </div>
</div>
