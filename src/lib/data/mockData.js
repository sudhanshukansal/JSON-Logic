export const mockLoanOffers = [
    {
        lender: 'HDFC Bank',
        lenderLogo: 'https://images.pexels.com/photos/4482900/pexels-photo-4482900.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Home Loan',
        amount: '₹50,00,000',
        interest: '8.5%',
        tenure: '20 years',
        processingFee: '0.5%',
        features: [
            'No pre-payment penalty',
            'Quick approval in 3 days',
            'Doorstep document collection'
        ]
    },
    {
        lender: 'ICICI Bank',
        lenderLogo: 'https://images.pexels.com/photos/936722/pexels-photo-936722.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Personal Loan',
        amount: '₹10,00,000',
        interest: '10.75%',
        tenure: '5 years',
        processingFee: '1.5%',
        features: [
            'Instant disbursement',
            'Minimal documentation',
            'Flexible repayment options'
        ]
    },
    {
        lender: 'SBI',
        lenderLogo: 'https://images.pexels.com/photos/210600/pexels-photo-210600.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Business Loan',
        amount: '₹25,00,000',
        interest: '11.2%',
        tenure: '7 years',
        processingFee: '1%',
        features: [
            'No collateral required',
            'Tax benefits available',
            'Customized repayment schedule'
        ]
    }
];

export const mockRecentActivities = [
    {
        type: 'application',
        title: 'New Loan Application',
        description: 'You applied for a Home Loan with HDFC Bank',
        time: '2 hours ago'
    },
    {
        type: 'document',
        title: 'Document Verification',
        description: 'Your income proof documents need attention',
        time: '1 day ago'
    },
    {
        type: 'approval',
        title: 'Loan Approved',
        description: 'Your Personal Loan with ICICI Bank was approved',
        time: '3 days ago'
    },
    {
        type: 'disbursement',
        title: 'Loan Disbursed',
        description: 'Business Loan of ₹15L was credited to your account',
        time: '1 week ago'
    }
];

export const mockLoanApplications = [
    {
        id: 1,
        lender: 'HDFC Bank',
        lenderLogo: 'https://images.pexels.com/photos/4482900/pexels-photo-4482900.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Home Loan',
        amount: '₹50,00,000',
        interest: '8.5%',
        tenure: '20 years',
        status: 'Processing',
        applicationDate: '15 May 2023'
    },
    {
        id: 2,
        lender: 'ICICI Bank',
        lenderLogo: 'https://images.pexels.com/photos/936722/pexels-photo-936722.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Personal Loan',
        amount: '₹10,00,000',
        interest: '10.75%',
        tenure: '5 years',
        status: 'Approved',
        applicationDate: '10 May 2023'
    },
    {
        id: 3,
        lender: 'SBI',
        lenderLogo: 'https://images.pexels.com/photos/210600/pexels-photo-210600.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Business Loan',
        amount: '₹25,00,000',
        interest: '11.2%',
        tenure: '7 years',
        status: 'Disbursed',
        applicationDate: '1 May 2023'
    },
    {
        id: 4,
        lender: 'Axis Bank',
        lenderLogo: 'https://images.pexels.com/photos/5849577/pexels-photo-5849577.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Education Loan',
        amount: '₹15,00,000',
        interest: '9.5%',
        tenure: '10 years',
        status: 'Pending',
        applicationDate: '18 May 2023'
    },
    {
        id: 5,
        lender: 'Kotak Mahindra',
        lenderLogo: 'https://images.pexels.com/photos/6694543/pexels-photo-6694543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        type: 'Car Loan',
        amount: '₹8,00,000',
        interest: '9.25%',
        tenure: '5 years',
        status: 'Rejected',
        applicationDate: '5 May 2023'
    }
];