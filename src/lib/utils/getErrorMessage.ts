import jsonLogic from 'json-logic-js';

interface ValidationRule {
	required?: boolean;
	pattern?: string;
	minLength?: string | number;
	maxLength?: string | number;
	minItems?: string | number;
	errorMessage?: string;
	custom?: any;
}

interface Question {
	id: string;
	bindsTo?: string;
	validation?: ValidationRule;
}

type FormData = Record<string, any>;

export function getErrorMessage(question: Question, formData: FormData): string | null {
	const validation = question.validation;
	if (!validation) return null;

	const idKey = question.id;
	const bindsToKey = question.bindsTo?.replace(/[{}]/g, '');
	const value = formData[bindsToKey] ?? formData[idKey];

	// Required check
	if (validation.required && (value === '' || value === null || value === undefined)) {
		return 'This field is required';
	}

	// Pattern check
	if (validation.pattern && typeof value === 'string') {
		const regex = new RegExp(validation.pattern);
		if (!regex.test(value)) {
			return validation.errorMessage || 'Invalid format';
		}
	}

	// Length check
	if (typeof value === 'string') {
		if (validation.minLength && value.length < Number(validation.minLength)) {
			return `Minimum length should be ${validation.minLength}`;
		}
		if (validation.maxLength && value.length > Number(validation.maxLength)) {
			return `Maximum length should be ${validation.maxLength}`;
		}
	}

	// Multi-select
	if (validation.minItems && Array.isArray(value) && value.length < Number(validation.minItems)) {
		return `Please select at least ${validation.minItems} item(s)`;
	}

	// Custom validation
	if (validation.custom) {
		const logicContext = {
			...formData,
			[idKey]: value,
			[bindsToKey]: value
		};
		const isValid = jsonLogic.apply(validation.custom, logicContext);
		if (!isValid) {
			return validation.errorMessage || 'This field is invalid';
		}
	}

	return null;
}
