import {getStateOptions, bankNameWithOutNBFC} from "./formFunction";

let questions = [{
    "id": "page_professionalLoan_collateral",
    "nextButtonVisibility": {
        "mode": [
            "allRequiredAnswered"
        ]
    },
    "items": [
        {
          
            "id": "q1_ITRAvailable",
            "bindsTo": "ITRAvailable",
            "type": "radio",
            "question": "Have you filed Income Tax Returns (ITRs) for the last 3 financial years ?",
            "options": [
                {
                    "label": "Yes",
                    "value": "Yes",
                    "flagKey": {
                        "isITRAvailable": true
                    }
                },
                {
                    "label": "No",
                    "value": "No",
                    "flagKey": {
                        "isITRAvailable": false
                    }
                }
            ],
            "validation": {
                "required": true,
                "errorMessage": "ITR for last 3 years not available."
            },
            "showWhen": {
                "or": [
                    {
                        "==": [
                            {
                                "var": "LoanName"
                            },
                            "Professional Loan"
                        ]
                    },
                    {
                        "==": [
                            {
                                "var": "LoanName"
                            },
                            "Business Loan"
                        ]
                    }
                ]
            },
            "uiGroup": "radioButton"
        },
        {
           
            "id": "q2_currentAccount",
            "bindsTo": "currentAccount",
            "type": "radio",
            "question": "Do you have Current, OD, or CC accounts in any bank with a total active history of 3 years or more?",
            "options": [
                {
                    "label": "Yes",
                    "value": "Yes",
                    "flagKey": {
                        "isCurrentAccount": true
                    }
                },
                {
                    "label": "No",
                    "value": "No",
                    "flagKey": {
                        "isCurrentAccount": false
                    }
                }
            ],
             "validation": {
                "required": true,
                "errorMessage": "ITR for last 3 years not available."
            },
            "showWhen": {
                "and": [
                    {
                        "in": [
                            "Professional Loan",
                            {
                                "var": "LoanName"
                            }
                        ]
                    },
                    {
                        "==": [
                            {
                                "var": "ITRAvailable"
                            },
                            "Yes"
                        ]
                    }
                ]
            },
            "uiGroup": "radioButton"
        },
        {
            
            "id": "q3_applicant_is_nri",
            "bindsTo": "applicantIsNRI",
            "type": "radio",
            "question": "If applicant or any of the co-applicants is NRI?",
            "options": [
                {
                    "label": "Yes",
                    "value": "Yes",
                    "flagKey": {
                        "isApplicantIsNRI": true
                    }
                },
                {
                    "label": "No",
                    "value": "No",
                    "flagKey": {
                        "isApplicantIsNRI": false
                    }
                }
            ],
            "validation": {
                "required": false,
                "errorMessage": "Applicant is NRI."
            },
            "showWhen": {
              
                        "and": [
                            {
                                "==": [
                                    {
                                        "var": "ITRAvailable"
                                    },
                                    "Yes"
                                ]
                            },
                            {
                                "==": [
                                    {
                                        "var": "currentAccount"
                                    },
                                    "Yes"
                                ]
                            },
                            {
                                "==": [
                                    {
                                        "var": "LoanName"
                                    },
                                    "Professional Loan"
                                ]
                            }
                        ]
              
            },
            "uiGroup": "radioButton"
        }
    ]
},
{
    "id": "page_professionalLoan_location_details",
    "nextButtonVisibility": {
        "mode": [
            "allRequiredAnswered"
        ]
    },
    "items": [
        {
           
            "id": "q1_professional_residence_state",
            "bindsTo": "residenceStateName",
            "type": "select",
            "question": "State Name",
            "options": getStateOptions(),
            "validation": {
                "required": true
            },
            "showWhen": {
                "==": [
                    {
                        "var": "LoanName"
                    },
                    "Professional Loan"
                ]
            },
            "uiGroup": "location"
        },
        {
           
            "id": "q2_professional_residence_city",
            "bindsTo": "residenceCityName",
            "type": "select",
            "question": "City Name",
            "options": [],
            "validation": {
                "required": true
            },
            "showWhen": {
                "==": [
                    {
                        "var": "LoanName"
                    },
                    "Professional Loan"
                ]
            },
            "uiGroup": "location"
        },
        {
            "schemaVersion": "1.0",
            "id": "q3_current_account_bank",
            "bindsTo": "banksOfCurrentAccount",
            "type": "multiSelect",
            "options": bankNameWithOutNBFC(),
            "whyAsked": "Select the banks which you use to receive the payments from your customers. Bank statements of these will verify your business income and cash flow.",            "question": "Which of these banks have you used for a Current Account, Overdraft (OD), or Cash Credit (CC) ?",
            "validation": {
                "minItems": 1
            },
            "showWhen": {
                "and": [
                    {
                        "==": [
                            {
                                "var": "LoanName"
                            },
                            "Professional Loan"
                        ]
                    },
                    {
                        "!=": [
                            {
                                "var": "residenceCityName"
                            },
                            "Select a City"
                        ]
                    }
                ]
            },
            "uiGroup": "bankSelection"
        }
    ]
},

]
