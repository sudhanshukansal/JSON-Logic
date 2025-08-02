// import { writable } from 'svelte/store';

// export const selectedBanks = writable<object[]>([]);
// export const selectedBankNumbers = writable<number>(0);
// export const selectedBankTotal = writable<number>(0);
// export const notifications = writable({ message: "", color: "" });

import { writable } from 'svelte/store';

export const appliedThroughDigitalDSA = writable<object[]>([]);
export const purchasedReport = writable<object[]>([]);
export const selectedBanks = writable<object[]>([]);
export const selectedBankNumbers = writable<number>(0);
export const selectedBankTotal = writable<number>(0);
export const notifications = writable({ message: "", color: "" });
