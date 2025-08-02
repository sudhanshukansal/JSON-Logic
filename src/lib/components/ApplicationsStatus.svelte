<script>
  export let data;

  $: Applications = data?.Application || [];
  // let applicationLength = 0;
  // let assessmentLength = 0;
  // $: {
  //   applicationLength = 0;
  //   assessmentLength = 0;

  //   Applications.forEach((app) => {
  //     if (Array.isArray(app.bankAddedCart) && app.bankAddedCart.length > 0) {
  //       assessmentLength += app.bankAddedCart.length;
  //     }

  //     if (
  //       Array.isArray(app.appliedThroughDigitalDSA) &&
  //       app.appliedThroughDigitalDSA.length > 0
  //     ) {
  //       applicationLength += app.appliedThroughDigitalDSA.length;
  //     }
  //   });
  // }

  $: appliedCount = Applications.reduce((count, item) => {
    return (
      count +
      item.appliedThroughDigitalDSA.reduce((innerCount, under) => {
        return (
          innerCount + Array(under).filter((bank) => bank.isApplied).length
        );
      }, 0)
    );
  }, 0);
  $: reportCount = Applications.reduce((count, item) => {
    return (
      count +
      item.appliedThroughDigitalDSA.reduce((innerCount, under) => {
        return (
          innerCount + Array(under).filter((bank) => bank.isPurchased).length
        );
      }, 0)
    );
  }, 0);

  $: pendingLength = Applications.filter(
    (app) => app?.status === "Pending"
  ).length;
  $: approvedLength = Applications.filter(
    (app) => app?.status === "Approved"
  ).length;
  $: rejectedLength = Applications.filter(
    (app) => app?.status === "Rejected"
  ).length;

  $: statuses = [
    {
      name: "Assessments",
      value: reportCount || 0,
      color: `bg-purple-500`,
    },
    { name: "Applied", value: appliedCount || 0, color: "bg-blue-500" },
    { name: "Pending", value: pendingLength || 0, color: "bg-amber-500" },
    { name: "Approved", value: approvedLength || 0, color: "bg-green-500" },
    { name: "Rejected", value: rejectedLength || 0, color: "bg-red-500" },
    { name: "Disbursal", value: 55, color: "bg-purple-500" },
  ];

  $: max = Math.max(...statuses.map((s) => s.value || 0), 1); // Avoid division by 0
</script>

<div>
  <div class="space-y-4">
    {#each statuses as status (status.name)}
      <div class="space-y-2">
        <div class="flex justify-between text-sm">
          <span class="font-medium">{status.name}</span>
          <span>{status.value || 0}</span>
        </div>
        <div class="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
          <div
            class={`${status.color} h-full`}
            style:width={((status.value || 0) / max) * 100 + "%"}
          ></div>
        </div>
      </div>
    {/each}
  </div>
</div>
