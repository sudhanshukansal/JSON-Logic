import { z } from 'zod';

export let feedbackSchema = z.object({
	userName: z.string()
		.min(3, { message: "Name must be at least 3 letters long" })
		.regex(/^[A-Za-z]+( [A-Za-z]+)*$/, { message: "Name must contain only alphabets and a single space between words" }),

	userEmail: z.string()
		.regex(/^[^\s@]+@[^\s@]+(?:\.[^\s@]+)+$/, {
			message: "Email must contain at least one dot (.) but not consecutively"
		}),


	feedbackMsg: z.string()
		.min(10, { message: "Message must be at least 10 characters long" }) // Ensures minimum length
		.refine(value => value.trim().split(/\s+/).length >= 5, {
			message: "Message must have at least 5 words"
		})

});

export let communicationSchema = z.object({
	userMobile: z
		.string()
		.regex(/^\d+$/, { message: "Mobile number must contain only numbers" }) // Only numbers
		.superRefine((value, ctx) => {
			if (value.length !== 10) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Mobile number must be exactly 10 digits",
				});
			}
		}),
	userEmail: z.string()
		.regex(/^[^\s@]+@[^\s@]+(?:\.[^\s@]+)+$/, {
			message: "Email must contain at least one dot (.) but not consecutively"
		}),
})

export let signupSchema = z.object({

	userMobile: z
		.string()
		.regex(/^\d+$/, { message: "Mobile number must contain only numbers" }) // Only numbers
		.superRefine((value, ctx) => {
			if (value.length !== 10) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Mobile number must be exactly 10 digits",
				});
			}
		}),

	userName: z.string()
		.min(3, { message: "Name must be at least 3 letters long" })
		.regex(/^[A-Za-z]+( [A-Za-z]+)*$/, { message: "Name must contain only alphabets and a single space between words" }),

	userEmail: z.string()
		.regex(/^[^\s@]+@[^\s@]+(?:\.[^\s@]+)+$/, {
			message: "Email must contain at least one dot (.) but not consecutively"
		}),

	userGender: z.enum(["Male", "Female", "Other"], {
		message: "Please select a valid gender option"
	}),

	userOccupation: z.enum(["Government Job", "Private Job", "Self-employed"], {
		message: "Please select a valid occupation type"
	}),
});



export let agentSchema = z.object({
	// Mobile Number Validation
	agentMobile: z
		.string()
		.length(10, { message: "Mobile number must be exactly 10 digits" })
		.regex(/^\d{10}$/, { message: "Mobile number must contain only numbers" }),

		

	// Name Validation (Allows alphabets, single spaces, hyphens, and apostrophes)
	agentName: z
		.string()
		.min(3, { message: "Name must be at least 3 letters long" })
		.regex(/^[A-Za-z][A-Za-z' -]*[A-Za-z]$/, { 
			message: "Name can only contain alphabets, hyphens, apostrophes, and single spaces"
		}),

	// Business Name Validation (Allows letters, numbers, and multiple spaces)
	agentBusinessName: z
		.string()
		.min(3, { message: "Business name must be at least 3 letters long" })
		.regex(/^[A-Za-z0-9][A-Za-z0-9 '&-]*[A-Za-z0-9]$/, { 
			message: "Business name can contain letters, numbers, spaces, hyphens, and ampersands"
		}),

	// Email Validation (Improved regex for proper format)
	agentEmail: z
		.string()
		.email({ message: "Invalid email format" }),

	// Gender Validation (Enum)
	agentGender: z.enum(["Male", "Female", "Other"], {
		message: "Please select a valid gender option"
	}),

	// Business Type Validation (Enum)
	agentBusinessType: z.enum(["Individual", "Sole Proprietor", "Partnership Firm", "Private Limited Company"], {
		message: "Please select a valid business type"
	}),

	// Bank List Validation (At least 1 bank required)
	agentBankList: z.array(z.string()).min(1, {
		message: "Please select at least one bank"
	}),

	// Tasks Validation (At least 1 task required)
	agentTasks: z.array(z.string()).min(1, {
		message: "Please select at least one task"
	}),
});


export let contactSchema = z.object({

	userSubject: z.string().min(1, "Subject cannot be empty"),

	userName: z.string()
		.min(3, { message: "Name must be at least 3 letters long" })
		.regex(/^[A-Za-z]+( [A-Za-z]+)*$/, { message: "Name must contain only alphabets and a single space between words" }),

	userMobile: z
		.string()
		.regex(/^\d+$/, { message: "Mobile number must contain only numbers" }) // Only numbers
		.superRefine((value, ctx) => {
			if (value.length !== 10) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Mobile number must be exactly 10 digits",
				});
			}
		}),

	feedbackMsg: z.string()
		.min(10, { message: "Message must be at least 10 characters long" }) // Ensures minimum length
		.refine(value => value.trim().split(/\s+/).length >= 5, {
			message: "Message must have at least 5 words"
		})
})

export let reviseLoanStructure = z.object({
	fullNameOfApplicant: z.string(),

	dateOfBirth: z.string().refine((val) => val.length >= 8),
	EmploymentType: z.string().refine((val) => val !== "Select Employment Type")

});

export let schemaOfBasicInformationofapplicant = z.object({
	dateOfBirth: z.string().min(8),
	EmploymentType: z.enum([
		'Self-employed(Businessman)',
		'Self-employed(Professional)',
		'Self-employed(Others)',
		'Employed(Government)',
		'Employed(Private)',
		'Pensioner',
		'Unemployed',
		'Home-maker'
	]),
	totalEMIs: z.number(),
	creditScore: z.string(),
	RelationWithPrimary: z.string().optional(),
	monthlyIncome: z.number().optional()
}).refine((data) => {
	if (['Unemployed', 'Home-maker'].includes(data.EmploymentType)) {
		return true;


	} else {
		return data.monthlyIncome !== undefined && data.monthlyIncome >= 25000;

	}
});
export let schemaOfBasicInformationOfUnsecureLoan = z.object({
	dateOfBirth: z.string().min(8),
	EmploymentType: z.enum([
		'Self-employed(Businessman)',
		'Self-employed(Professional)',
		'Self-employed(Others)',
		'Employed(Government)',
		'Employed(Private)',
		
	]),
	creditScore: z.string(),
	monthlyIncome: z.number().optional()
}).refine((data) => {
	if (['Unemployed', 'Home-maker'].includes(data.EmploymentType)) {
		return true;


	} else {
		return data.monthlyIncome !== undefined && data.monthlyIncome >= 25000;

	}
});
export const schemaOfBasicInformationOfCompanyOfUnsecure = z.object({
	dateOfIncorporation: z.string(),
	annualTurnOverOfCompany: z.array(z.number()),
	annualNetProfit: z.array(z.number()),
	creditScore: z.string(),

	monthlyIncome: z.number().min(25000)


});

export const schemaOfBasicInformationOfCompany = z.object({
	dateOfIncorporation: z.string(),
	annualTurnOverOfCompany: z.array(z.number()),
	annualNetProfit: z.array(z.number()),
	creditScore: z.string(),
	totalEMIs: z.number(),
	monthlyIncome: z.number().min(25000)


});

export const schemaOfBasicInformationOfdirector = z.object({
	dateOfBirth: z.string(),
	monthlyIncome: z.number().min(35000),
	totalEMIs: z.number(),
	creditScore: z.string()

})

export const schemaOfMortgageProfileOfDirectSale = z.object({
	propCost: z.number(),

	deposit: z.number(),
	mortgageYear: z.number()

})

export const schemaOfMortgageProfileOfSale = z.object({
	dealValue: z.number(),
	agreementSellValue: z.number(),
	deposit: z.number(),
	depositAsPerATS: z.number(),
	mortgageYear: z.number()
})

export const schemaOfExistingLoanStructure = z.object({

	principalOutstanding: z.number(),
	existingInterestRate: z.number(),
	remainingTenure: z.number()

})

export const schemaOfExistingLoanStructureInsurenceLoanAmount = z.object({

	insurenceLoanAmount: z.number()
})

export const schemaOfPersonalDetails = z.object({

	indMob: z.number(),
	personalEmail: z.string().email(),

	maritalStatus: z.string(),
	// IsAddressSame: z.string(),

})

export const schemaOfPersonalDetailsOfParents = z.object({

	applicantFatherName: z.string(),
	applicantMotherName: z.string()

})

export const schemaOfPersonalDetailsOfSpouse = z.object({
	applicantSpouseName: z.string()

})


export const schemaOfPersonalDetailsOfCurrentAddress = z.object({

	currentAddressLineOne: z.string().min(1),
	currentAddressLineTwo: z.string().min(1),

	currentCityName: z.string().min(1),
	currentPinCode: z.string().min(1),
	currentStateName: z.string().min(1),
	currentSelectedCountryName: z.string().min(1)
})

export const schemaOfPersonalDetailsOfPermanentAddress = z.object({

	permanentAddressLineOne: z.string().min(1),
	permanentAddressLineTwo: z.string().min(1),

	permanentCityName: z.string().min(1),
	permanentPinCode: z.string().min(1),
	permanentStateName: z.string().min(1),
	permanentSelectedCountryName: z.string().min(1)
})

export const schemaOfPersonalDetailsCountdepends = z.object({
	dependsNum: z.number(),
	childCount: z.number()

})

export const schemaOfPersonalDetailsNRI = z.object({
	NRIPresence: z.string(),
	GPA: z.string(),
	foreignNum: z.number()

})

////////////////////////// schema of second last page / financial details//////////////////


export const schemaOfFinancialDetailGov = z.object({
	Education: z.string().refine((value) => value !== 'Select Your Education'),
	classificationService: z.string().min(1),
	employerName: z.string().min(1),
	Department: z.string().min(1),
	Designation: z.string().min(1),
	DOJoin: z.string().min(1)


}).refine((data) => {

	if (data.RentalIncomeGet === "Yes" && !data.RentalAmt) {
		return false; // Commission amount is required if CommissionGet is Yes
	}
	return true;

});


export const schemaOfFinancialDetailPvt = z.object({
	Education: z.string().refine((value) => value !== 'Select Your Education'),
	CompanyName: z.string().min(1),
	Department: z.string(),
	Designation: z.string(),
	DOJoin: z.string().min(1),
	KindOfEmp: z.string(),
	FirstCompany: z.string(),
	PreviousCompanyName: z.string().optional(),
	PreviousDesignation: z.string().optional(),
	PreviousDepartment: z.string().optional(),
	BonusGet: z.string(),
	BonusAmt: z.number().optional(),
	CommissionGet: z.string(),
	CommissionAmt: z.number().optional()

}).refine((data) => {
	if (data.BonusGet === "Yes" && !data.BonusAmt) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.CommissionGet === "Yes" && !data.CommissionAmt) {
		return false; // Commission amount is required if CommissionGet is Yes
	}
	if (data.RentalIncomeGet === "Yes" && !data.RentalAmt) {
		return false; // Commission amount is required if CommissionGet is Yes
	}

	if (data.FirstCompany === "No" && (!data.PreviousCompanyName || !data.PreviousDepartment || !data.PreviousDesignation)) {
		return false; // Previous company details are required if FirstCompany is No
	}
	return true; // All conditions met
});

export const schemaOfFinancialDetailSelfEmpProfession = z.object({
	ProfType: z.string().min(1).refine((value) => value !== 'Select Your Profession'),
	practicesArea: z.string().optional().refine((value) => value !== 'Select Practices area'),
	BusinessStartDate: z.string().min(1),
	allocateChamber: z.string().optional(),
	allocateChamberAddressOne: z.string().min(1).optional(),
	allocateChamberAddressTwo: z.string().min(1).optional(),
	allocateChamberAddressThree: z.string().min(1).optional(),
	GstUser: z.string(),
	GST: z.string().optional(),
	gstRegisterdtDate: z.string().optional(),
	gstAddressSameAsOfficeAddress: z.string().optional(),
	currentAccountAvailable: z.string(),
	currentAccountOpeningDate: z.string().optional()



}).refine((data) => {
	if (data.ProfType === 'Lawyer' && !data.practicesArea) {
		return false; // Bonus amount is required if BonusGet is Yes
	}

	if (data.allocateChamber === 'Yes' && (!data.allocateChamberAddressOne || !data.allocateChamberAddressTwo || !data.allocateChamberAddressThree)) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.GstUser === "Yes" && (!data.GST || !data.gstRegisterdtDate)) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.currentAccountAvailable === "Yes" && !data.currentAccountOpeningDate) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.RentalIncomeGet === "Yes" && !data.RentalAmt) {
		return false; // Commission amount is required if CommissionGet is Yes
	}
	return true;
})

export const schemaOfFinancialDetailSelfEmpBusiness = z.object({
	ProfType: z.string().min(1).refine((value) => value !== 'Select Your Profession'),
	BusinessStartDate: z.string().min(1),
	MSMERegister: z.string().min(1),
	MSMERegisterDate: z.string().optional(),

	GstUser: z.string(),
	GST: z.string().optional(),
	gstRegisterdtDate: z.string().optional(),
	gstAddressSameAsOfficeAddress: z.string().optional(),
	currentAccountAvailable: z.string(),
	currentAccountOpeningDate: z.string().optional()



}).refine((data) => {
	if (data.MSMERegister === "Yes" && !data.MSMERegisterDate) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.GstUser === "Yes" && (!data.GST || !data.gstRegisterdtDate)) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.currentAccountAvailable === "Yes" && !data.currentAccountOpeningDate) {
		return false; // Bonus amount is required if BonusGet is Yes
	}
	if (data.RentalIncomeGet === "Yes" && !data.RentalAmt) {
		return false; // Commission amount is required if CommissionGet is Yes
	}
	return true;
})

export const schemaOfFinancialDetailSelfEmpOther = z.object({
	ProfType: z.string().min(1).refine((value) => value !== 'Select Your Profession'),
	BusinessStartDate: z.string().min(1),
	serviceName: z.string().optional(),
	MSMERegister: z.string().min(1),
	MSMERegisterDate: z.string().optional(),



}).refine((data) => {
	if ((data.ProfType === "Freelancing" || data.ProfType === 'Consultant') && !data.serviceName) {
		return false; // Bonus amount is required if BonusGet is Yes
	}

	if (data.MSMERegister === "Yes" && !data.MSMERegisterDate) {
		return false; // Bonus amount is required if BonusGet is Yes
	}

	if (data.RentalIncomeGet === "Yes" && !data.RentalAmt) {
		return false; // Commission amount is required if CommissionGet is Yes
	}
	return true;
})

export const schemaOfCreditScore = z.object({
	IsLoan: z.string().min(1),
})


export const schemaOfPersonalDetailsOfOfficeAddress = z.object({

	OfficeAddressLineOne: z.string().min(1),
	OfficeAddressLineTwo: z.string().min(1),

	OfficeCityName: z.string().min(1),
	OfficePinCode: z.string().min(1),
	OfficeStateName: z.string().min(1),
	OfficeSelectedCountryName: z.string().min(1)
})
