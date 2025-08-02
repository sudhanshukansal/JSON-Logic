// Helper function to subtract applicant age from maximum age
export function subtractAge(banksMaxAge, applicantAge) {
	const bankTotalMonths = banksMaxAge * 12;
	const applicantTotalMonths = applicantAge.Years * 12 + Number(applicantAge.Month);
	let resultTotalMonths = bankTotalMonths - applicantTotalMonths;

	if (resultTotalMonths < 0) {
		return { years: 0, months: 0 };
	}

	const resultYears = Math.floor(resultTotalMonths / 12);
	const resultMonths = resultTotalMonths % 12;

	return { years: resultYears, months: resultMonths };
}

// Helper function to check tenure
export function tenureCheck(maxTenureByAge, tenureByBank) {
	const totalTenure = maxTenureByAge.years + maxTenureByAge.months / 12;
	return Math.min(tenureByBank, totalTenure);
}

// Function to extract minimum credit score range
export function extractMinCreditScoreRange(applicationData) {
	// Check if applicationData.allApplicantDetails is defined and is an array
	
	if (
		!applicationData ||
		!Array.isArray(applicationData.allApplicantDetails) ||
		applicationData.allApplicantDetails.length === 0
	) {
		return ''; // Return empty string if data is missing or not in expected format
	}

	let data = applicationData.allApplicantDetails;

	// Extract credit scores and filter out undefined values
	const creditScores = data
		.map((applicant) => applicant.creditScore) // Assuming each applicant has a creditScore property
		.filter((score) => score !== undefined && score !== null && !isNaN(score));

	// Ensure creditScores array is not empty before finding the minimum
	if (creditScores.length === 0) {
		return ''; // Handle case where no valid credit scores are found
	}

	// Find the lowest credit score
	const lowestValue = Math.min(...creditScores);
	switch (lowestValue) {
		case 0:
			return `${applicationData.typeOfROI} ROI as per CIBIL / No CIBIL or -1`;
		case 1:
			return `${applicationData.typeOfROI} ROI as per CIBIL / 650-699`;
		case 2:
			return `${applicationData.typeOfROI} ROI as per CIBIL / 700-729`;
		case 3:
			return `${applicationData.typeOfROI} ROI as per CIBIL / 730-749`;
		case 4:
			return `${applicationData.typeOfROI} ROI as per CIBIL / 750-779`;
		case 5:
			return `${applicationData.typeOfROI} ROI as per CIBIL / 780-799`;
		case 6:
			return `${applicationData.typeOfROI} ROI as per CIBIL / 800+`;
		default:
			return ''; // Handle unexpected values if necessary
	}
}

// Function to perform FOIR check
export function FoirCheck(applicationData) {
	FOIR = [];
	banksMaxAge;
	MaxTenureByBanks;

	applicationData.allApplicantDetails.forEach((applicant) => {
		const income = applicant.monthlyIncome;
		const employmentType = applicant.EmploymentType;
		const isCompany = applicationData.tellUsApplying === 'Company (Non-individual entity)';
		const isLoanRepayment = applicant.existingRoleOfPerson?.includes('loan repayment');

		if (isCompany) {
			FOIR.push(
				`FOIR as per Self-employed(Businessman)/${
					income <= 50000
						? '/<=50K'
						: income <= 75000
							? '/50K>=75K'
							: income <= 100000
								? '/75K>=100K'
								: income <= 125000
									? '/100K>=125K'
									: income <= 150000
										? '/125K>=150K'
										: '/>150K'
				}`
			);
			banksMaxAge = 500;
			MaxTenureByBanks = 20;
		} else if (isLoanRepayment) {
			FOIR.push(
				`FOIR as per ${employmentType}/${
					income <= 50000
						? '/<=50K'
						: income <= 75000
							? '/50K>=75K'
							: income <= 100000
								? '/75K>=100K'
								: income <= 125000
									? '/100K>=125K'
									: income <= 150000
										? '/125K>=150K'
										: '/>150K'
				}`
			);
			banksMaxAge = `Max Age for ${employmentType}`;
			MaxTenureByBanks = employmentType.includes('Self')
				? `Max Tenure-Self-employed-${LoanName}`
				: `Max Tenure-Employed-${LoanName}`;
		}
	});

	return { FOIR, banksMaxAge, MaxTenureByBanks };
}
