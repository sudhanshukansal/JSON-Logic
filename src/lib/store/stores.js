import { writable } from "svelte/store";
export let selectedCheckList = writable([]);
export const alertNotification = writable(null);
export let blogForm = writable([]);
export let allTags = writable({});
export let allMedia = writable({});
export let blogData = writable([]);
export const loan_start_year = writable(0);
export const loan_start_month = writable(0);
export const loan_tenure_months = writable(0);
export const loan_start_value = writable(0);
export const loan_end_year = writable(0);
export const loan_end_month = writable(0);
export const loan_tenure_end_months = writable(0);
export const loan_end_value = writable(0);
export let applicationData = writable({
  allApplicantDetails: [],
  allExistingApplicantDetails: [{}],
  approvedBankForSelectedByUser: [],
});
// export let applicationData = writable({
//   ...filledData,
// });
export let appointmentData = writable([]);
export let followRoutes = writable([]);
export let backURL = writable("");
export let nextURL = writable("");
export let hostName = writable("Digital DSA");
export let RMData = writable([]);
export let showDrawer = writable(false);
export let UserApplicationData = writable({});
export let referData = writable({});
export let selectedID = writable({});
export let careerLearnMore = writable([]);
export let financialWellbeingValue = writable(0);
export let financialWellbeingArray = writable([]);
export let feedbackYes = writable(0);
export let ddsaRatingDetailsId = writable(null);
export let showDDSARating = writable(false);
export let toasts = writable([]);
export let isMobile = writable(false);
export let documents = writable([{}]);

// Export function to add a toast
export function addToast(message, color, icon) {
  const id = Date.now();
  toasts.update((current) => [...current, { id, message, color, icon }]);

  // Remove toast after 5 seconds
  setTimeout(() => {
    toasts.update((current) => current.filter((toast) => toast.id !== id));
  }, 5000);
}
export let budgetData = writable({
  incomeDataArray: [],
  lifeStyleDataArray: [],
  homeExpensesData: [],
});

// check mobile screen
// if (typeof window !== "undefined") {
//   const updateSize = () => {
//     isMobile.set(window.innerWidth <= 700);
//   };

//   updateSize(); // Set initial value
//   window.addEventListener("resize", updateSize);

//   // Optional: Cleanup on hot module replacement (HMR)
//   if (import.meta.hot) {
//     import.meta.hot.dispose(() => {
//       window.removeEventListener("resize", updateSize);
//     });
//   }
// }

export let basicDemographics = writable([]);
export let incomeBudgeting = writable([]);
export let savingsEmergency = writable([]);
export let investmentsWealth = writable([]);
export let debtManagement = writable([]);
export let insuranceRetirement = writable([]);
export let printElem = writable("");
