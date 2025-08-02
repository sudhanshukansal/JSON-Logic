import { json } from "@sveltejs/kit";
import { allBanksData } from "$lib/database/mongo";

const banks = await allBanksData.find({}, { projection: { _id: 0 } }).toArray();

let PersonalLoanInterest = 0;
let PersonalLoanTenure = 0;
let BankCardData = [{}];
let creditScore = "";
let FOIR = [0];
let Tenure = 0;
let LoanEligibility = 0;
let PropertyValue = 0;
let Downpayment = 0;
let TenureOptions = 0;
let maxPossibleLoanFromBanks = [];
let PersonalLoanPerLakhEMi = 0;
let maxLoanAmount = 0;
let applicantsEligibilityData = [{}];
let PlTenureArray = [5];
let ATSFactor = 1.5;

async function EligibilityCalculator(applicationData) {
  const creditScore = await extractMinCreditScoreRange(applicationData);

  const BankCardData = [];
  const applicantsEligibilityData = [];
  const LoanType = applicationData.LoanType;
  let TenureOptions = 0;
  PlTenureArray = [];
  let PLcredit = await PLcreditScore(applicationData.allApplicantDetails);

  let plInterestData = await findPersonalLoanInterest(applicationData);

  let plBankName = "";
  let fullNameOfExtraLoan = "";
  let shortNameOfExtraLoan = "";

  maxPossibleLoanFromBanks = [];
  let filteredBank = [];

  if (applicationData.LoanName == "Home Loan") {
    if (applicationData.calculator == "Calculator") {
      filteredBank = banks;
    } else {
      if (applicationData.approvedBankForSelectedByUser?.length > 0) {
        filteredBank = banks
          .filter((bank) =>
            applicationData.approvedBankForSelectedByUser.includes(
              bank.BankName
            )
          )
          .sort(
            (a, b) =>
              applicationData.approvedBankForSelectedByUser.indexOf(
                a.BankName
              ) -
              applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
          );
      } else {
        if (
          applicationData.asPerMap == "No" ||
          applicationData.approvedByAuthority == "No"
        ) {
          filteredBank = banks.filter((bank) => bank.Classification === "NBFC");
        } else {
          filteredBank = banks;
        }
      }
    }
  } else if (applicationData.LoanName == "Plot Loan") {
    if (applicationData.calculator == "Calculator") {
      filteredBank = banks;
    } else {
      if (applicationData.approvedBankForSelectedByUser?.length > 0) {
        filteredBank = banks
          .filter((bank) =>
            applicationData.approvedBankForSelectedByUser.includes(
              bank.BankName
            )
          )
          .sort(
            (a, b) =>
              applicationData.approvedBankForSelectedByUser.indexOf(
                a.BankName
              ) -
              applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
          );
      } else {
        if (
          applicationData.asPerMap == "No" ||
          applicationData.approvedByAuthority == "No"
        ) {
          filteredBank = banks.filter((bank) => bank.Classification === "NBFC");
        } else {
          filteredBank = banks;
        }
      }
    }
  } else if (applicationData.LoanName == "Loan Against Property") {
    if (applicationData.calculator == "Calculator") {
      filteredBank = banks;
    } else {
      if (
        applicationData.asPerMap == "No" ||
        applicationData.approvedByAuthority == "No"
      ) {
        filteredBank = banks.filter((bank) => bank.Classification === "NBFC");
      } else {
        filteredBank = banks;
      }
    }
  } else if (applicationData.LoanName == "Personal Loan") {
    // filteredBank = banks.filter(item =>  item.BankName === applicationData.salariedBankName)
    // filteredBank = banks
    if (applicationData.calculator == "Calculator") {
      filteredBank = banks;
    } else {
      filteredBank = banks.filter((item) => {
        if (item.Classification === "GOV") {
          return item.BankName == applicationData.salariedBankName;
        }
        return item.Classification === "PVT" || item.Classification === "NBFC";
      });
      const salariedBank = filteredBank.find(
        (item) => item.BankName === applicationData.salariedBankName
      );

      if (salariedBank) {
        filteredBank = [
          salariedBank,
          ...filteredBank.filter(
            (item) => item.BankName !== applicationData.salariedBankName
          ),
        ];
      }

      if (applicationData.LoanType == "Balance Transfer") {
        filteredBank = filteredBank.filter(
          (item) => item.BankName != applicationData.banksName
        );
      }
    }
  } else if (
    applicationData.LoanName == "Business Loan" ||
    applicationData.LoanName == "Professional Loan"
  ) {
    if (applicationData.calculator == "Calculator") {
      filteredBank = banks;
    } else {
      filteredBank = banks.filter((item) => {
        if (item.Classification === "GOV") {
          return applicationData.banksOfCurrentAccount.includes(item.BankName);
        }
        return item.Classification === "PVT" || item.Classification === "NBFC";
      });

      const selectedMultipleBanks = applicationData.banksOfCurrentAccount
        .map((bankName) =>
          filteredBank.find((item) => item.BankName === bankName)
        )
        .filter(Boolean); // Remove undefined if not found

      // Remove salaried banks from original filteredBank
      const remainingBanks = filteredBank.filter(
        (item) => !applicationData.banksOfCurrentAccount.includes(item.BankName)
      );

      filteredBank = [...selectedMultipleBanks, ...remainingBanks];

      if (applicationData.LoanType == "Balance Transfer") {
        filteredBank = filteredBank.filter(
          (item) => item.BankName != applicationData?.banksName
        );
      }
    }
  } else {
    filteredBank = banks;
  }
  let TenureArray = [];

  await Promise.all(
    filteredBank.map(async (bank) => {
      let LoanEligibility = 0;
      let MaxEMI = 0;
      const FOIR = [];
      await Promise.all(
        applicationData?.allApplicantDetails?.map(async (applicant, j) => {
          let isIndividual = false;
          let incomeRange = "";
          let grossIncomeRange = "";

          if (
            applicationData.LoanName != "Personal Loan" &&
            applicationData.LoanName != "Business Loan" &&
            applicationData.LoanName != "Professional Loan"
          ) {
            isIndividual =
              applicant.existingRoleOfPerson == "For loan repayment only" ||
              applicant.existingRoleOfPerson ==
                "Loan repayment and having name on the property papers";
          } else {
            isIndividual = true;
          }

          if (
            isIndividual &&
            applicationData.tellUsApplying !== "Company (Non-individual entity)"
          ) {
            let PLTenure =
              bank[
                applicant.EmploymentType.includes("Self-employed")
                  ? `Max Tenure-Self-employed-Business Loan`
                  : `Max Tenure-Employed-Personal Loan`
              ];

            const TenureByAge = await subtractAge(
              bank[`Max Age for ${applicant.EmploymentType}`],
              applicant.Age
            );

            let MyTenure = 0;
            if (applicationData.LoanName != "Loan Against Property") {
              if (
                applicationData.unSecureLoanType == "Drop-line OverDraft (DOD)"
              ) {
                MyTenure =
                  bank[
                    `Max Tenure-Self-employed-${applicationData.LoanName} DOD`
                  ];
              } else {
                MyTenure =
                  bank[
                    applicant.EmploymentType.includes("Self-employed")
                      ? `Max Tenure-Self-employed-${applicationData.LoanName}`
                      : `Max Tenure-Employed-${applicationData.LoanName}`
                  ];
              }
            } else {
              MyTenure =
                bank[
                  applicant.EmploymentType.includes("Self-employed")
                    ? `Max Tenure-Self-employed-${applicationData.ProductType}`
                    : `Max Tenure-Employed-${applicationData.ProductType}`
                ];
            }

            if (typeof MyTenure === "number" && !isNaN(MyTenure)) {
              TenureArray.push({ tenure: MyTenure, bankName: bank.BankName });
            }

            applicant.TenureArray = TenureArray;
            applicationData.TenureArray = [
              applicant.TenureArray,
              ...TenureArray,
            ];

            TenureOptions = Math.max(TenureOptions, Math.floor(MyTenure));
            if (TenureOptions > applicationData.sbiLoanEligibilityTenure) {
              TenureOptions = applicationData.sbiLoanEligibilityTenure;
            }

            incomeRange =
              applicant.monthlyIncome <= 50000
                ? "/<=50K"
                : applicant.monthlyIncome <= 75000
                ? "/50K>=75K"
                : applicant.monthlyIncome <= 100000
                ? "/75K>=100K"
                : applicant.monthlyIncome <= 125000
                ? "/100K>=125K"
                : applicant.monthlyIncome <= 150000
                ? "/125K>=150K"
                : "/>150K";

            const employmentType = applicant.EmploymentType;
            if (bank.BankName == "HDFC Bank") {
              if (
                employmentType == "Employed(Private)" ||
                employmentType == "Employed(Government)"
              ) {
                grossIncomeRange =
                  applicant.totalGrossIncome <= 50000
                    ? "/<=50K"
                    : applicant.totalGrossIncome <= 100000
                    ? "/50K>=100K"
                    : "/>100K";
                FOIR.push(
                  employmentType === "Pensioner" ||
                    applicant.applicantIsNRI == "Yes"
                    ? `FOIR as per Employed(Government)${grossIncomeRange}`
                    : `FOIR as per ${employmentType}${grossIncomeRange}`
                );
              } else {
                FOIR.push(
                  employmentType === "Pensioner" ||
                    applicant.applicantIsNRI == "Yes"
                    ? `FOIR as per Employed(Government)${incomeRange}`
                    : `FOIR as per ${employmentType}${incomeRange}`
                );
              }
            } else {
              FOIR.push(
                employmentType === "Pensioner" ||
                  applicant.applicantIsNRI == "Yes"
                  ? `FOIR as per Employed(Government)${incomeRange}`
                  : `FOIR as per ${employmentType}${incomeRange}`
              );
            }

            PlTenureArray.push(PLTenure);
          } else if (
            applicationData.tellUsApplying ===
              "Company (Non-individual entity)" &&
            j === 0
          ) {
            incomeRange =
              applicant.monthlyIncome <= 50000
                ? "/<=50K"
                : applicant.monthlyIncome <= 75000
                ? "/50K>=75K"
                : applicant.monthlyIncome <= 100000
                ? "/75K>=100K"
                : applicant.monthlyIncome <= 125000
                ? "/100K>=125K"
                : applicant.monthlyIncome <= 150000
                ? "/125K>=150K"
                : "/>150K";

            FOIR.push(`FOIR as per Self-employed(Businessman)${incomeRange}`);

            if (applicationData.LoanName == "Business Loan") {
              let tenure = bank[`Max Tenure-Self-employed-Business Loan`];
              PlTenureArray.push(
                bank[`Max Tenure-Self-employed-Business Loan`]
              );

              if (typeof tenure === "number" && !isNaN(tenure)) {
                TenureArray.push({ tenure: tenure, bankName: bank.BankName });
              }
              TenureOptions = Math.max(TenureOptions, Math.floor(tenure));
            } else {
              PlTenureArray.push(
                bank[`Max Tenure-Self-employed-Business Loan`]
              );
              let tenure = 0;
              if (
                applicationData.LoanName == "Home Loan" &&
                applicationData.LoanType == "Top-up Only"
              ) {
                tenure = bank[`Max Tenure-Self-employed-Top up Loan`];
              } else if (
                applicationData.LoanName == "Home Loan" &&
                applicationData.LoanType != "Top-up Only"
              ) {
                tenure =
                  bank[`Max Tenure-Self-employed-${applicationData.LoanName}`];
              } else if (applicationData.LoanName == "Plot Loan") {
                if (applicationData.LoanType == "Plot Loan Only") {
                  tenure = bank[`Max Tenure-Self-employed-Plot Loan`];
                } else if (applicationData.LoanType == "Plot + Equity Loan") {
                  tenure = bank[`Max Tenure-Self-employed-Plot+Equity`];
                } else if (
                  applicationData.LoanType == "Plot + Construction Loan"
                ) {
                  tenure =
                    bank[`Max Tenure-Self-employed-Plot+Construction Loan`];
                } else if (
                  applicationData.LoanType == "Construction Loan Only"
                ) {
                  tenure = bank[`Max Tenure-Self-employed-Construction Loan`];
                }
              } else if (applicationData.LoanName == "Loan Against Property") {
                if (applicationData.LAPType == "LAP") {
                  tenure = bank[`Max Tenure-Self-employed-LAP`];
                } else if (
                  applicationData.LAPType == "Drop-line OverDraft (DOD)"
                ) {
                  tenure = bank[`Max Tenure-Self-employed-DOD`];
                }
              }

              if (typeof tenure === "number" && !isNaN(tenure)) {
                TenureArray.push({ tenure: tenure, bankName: bank.BankName });
                TenureOptions = Math.max(TenureOptions, Math.floor(tenure));
              }

              if (TenureOptions > applicationData.sbiLoanEligibilityTenure) {
                TenureOptions = applicationData.sbiLoanEligibilityTenure;
              }

              // TenureArray = [...TenureArray,tenure]

              // TenureOptions = Math.max(...TenureArray);
            }
          }
        })
      );

      ///////// tenure set/////////

      let Tenure = applicationData.mortgageYear
        ? applicationData.mortgageYear * 12
        : applicationData.maxEligibilityTenure * 12;

      if (bank.BankName == "State Bank of India") {
        if (
          applicationData.mortgageYear >
          applicationData.sbiLoanEligibilityTenure
        ) {
          Tenure = applicationData.sbiLoanEligibilityTenure * 12;
        } else {
          Tenure = applicationData.mortgageYear
            ? applicationData.mortgageYear * 12
            : applicationData.sbiLoanEligibilityTenure * 12;
        }
      } else {
        if (
          applicationData.mortgageYear > applicationData.maxEligibilityTenure
        ) {
          if (bank.BankName == "HDFC Bank") {
            Tenure = (applicationData.maxEligibilityTenure + 2) * 12;
          } else {
            Tenure = applicationData.maxEligibilityTenure * 12;
          }
        } else {
          Tenure = applicationData.mortgageYear
            ? applicationData.mortgageYear * 12
            : applicationData.maxEligibilityTenure * 12;
        }
      }

      let filterTenure = TenureArray.filter(
        (item) => item.bankName == bank.BankName
      );

      if (Tenure > filterTenure[0].tenure * 12) {
        Tenure = filterTenure[0].tenure * 12;
      }

      if (plInterestData[0]?.bankName != bank?.BankName) {
        PersonalLoanInterest = plInterestData[0].PlInterest;
        plBankName = plInterestData[0].bankName;
        shortNameOfExtraLoan = plInterestData[0].shortNameOfExtraLoan;
        fullNameOfExtraLoan = plInterestData[0].fullNameOfExtraLoan;
      } else {
        PersonalLoanInterest = plInterestData[1]?.PlInterest;
        plBankName = plInterestData[1].bankName;
        shortNameOfExtraLoan = plInterestData[1]?.shortNameOfExtraLoan;
        fullNameOfExtraLoan = plInterestData[1]?.fullNameOfExtraLoan;
      }

      let PerLakhEMI = 0;
      if (Tenure > 0) {
        PerLakhEMI = calculatePerLakhEMI(100000, bank[creditScore], Tenure);
      } else {
        PerLakhEMI = 0;
      }

      let PersonalLoanPerLakhEMi = calculatePerLakhEMI(
        100000,
        PersonalLoanInterest,
        60
      );

      let applicantInfo = [];

      FOIR.map(async (foir, k) => {
        const applicant = applicationData.allApplicantDetails[k];
        const bankName = bank.BankName;
        const employmentType = applicant.EmploymentType;
        let applicableFOIR = bank[foir];

        if (employmentType.startsWith("Self-employed")) {
          const downpaymentPercentage =
            applicationData.propCost !== undefined
              ? calculateDownpaymentPercentage(
                  applicationData.deposit,
                  applicationData.propCost
                )
              : applicationData.dealValue !== undefined
              ? calculateDownpaymentPercentage(
                  applicationData.deposit,
                  applicationData.dealValue
                )
              : null;

          applicableFOIR =
            downpaymentPercentage <= 30
              ? bank[foir]
              : downpaymentPercentage > 50
              ? 100
              : bank[foir] +
                (downpaymentPercentage - 30) * ((100 - bank[foir]) / 20);
        }

        let BanksLoanEligibility = 0;
        let BanksLoanEMI = 0;

        if (
          employmentType === "Self-employed(Professional)" &&
          applicant.PropertyStage === "Ready To Move"
        ) {
          if (
            bank.BankName === "HDFC Bank" &&
            applicant.incomeTaxAvailableThreeFinancialYear === "Yes"
          ) {
            const MonthlyGrossReceipt = calculateMonthlyValue(
              applicant.grossReceiptsArray
            );
            const multiplier = ["Chartered Accountant", "MBBS Doctor"].includes(
              applicant.professionType
            )
              ? 5
              : applicant.professionType === "Architect"
              ? 3
              : 1;
            const MonthlyNetProfit = calculateMonthlyValue(applicant.netProfit);
            let netProfitCriteriaMet =
              MonthlyNetProfit * multiplier <= MonthlyGrossReceipt
                ? true
                : false;
            BanksLoanEMI = netProfitCriteriaMet
              ? MonthlyNetProfit * 60 * multiplier
              : MonthlyNetProfit * (applicableFOIR / 100) - applicant.totalEMIs;
            BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
          } else if (
            employmentType === "Self-employed(Professional)" &&
            applicant.PropertyStage === "Ready To Move" &&
            bank.BankName !== "HDFC Bank" &&
            bank.Classification !== "GOV" &&
            applicant.incomeTaxAvailableThreeFinancialYear === "Yes"
          ) {
            const MonthlyGrossReceipt =
              applicant.grossReceiptsArray.reduce((a, b) => a + b) /
              (12 * applicant.grossReceiptsArray.length);
            BanksLoanEMI =
              (MonthlyGrossReceipt * bank[foir] * 1.5) / 100 -
              applicant.totalEMIs;

            BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
          } else {
            const sum = applicant.netProfit
              ? applicant.netProfit.reduce((a, b) => a + b)
              : applicant.netProfitArray.reduce((a, b) => a + b);
            const MonthlyNetProfit =
              sum /
              (12 *
                (applicant.netProfit
                  ? applicant.netProfit.length
                  : applicant.netProfitArray.length));
            BanksLoanEMI =
              (MonthlyNetProfit * applicableFOIR) / 100 - applicant.totalEMIs;

            BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
          }
        } else if (applicant.applicantIsNRI === "Yes") {
          BanksLoanEMI =
            (applicant.monthlyIncome * 50) / 100 - applicant.totalEMIs;

          BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
        } else {
          if (bank.BankName === "HDFC Bank") {
            if (
              applicant.EmploymentType == "Employed(Private)" ||
              applicant.EmploymentType == "Employed(Government)"
            ) {
              BanksLoanEMI =
                (applicant.totalGrossIncome * bank[foir]) / 100 -
                applicant.totalEMIs;
            } else {
              BanksLoanEMI =
                (applicant.monthlyIncome * bank[foir]) / 100 -
                applicant.totalEMIs;
            }
          } else {
            BanksLoanEMI =
              (applicant.monthlyIncome * bank[foir]) / 100 -
              applicant.totalEMIs;
          }

          BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
        }
        MaxEMI += BanksLoanEMI;
        LoanEligibility += BanksLoanEligibility;
        if (LoanEligibility > 0 && applicant.totalLimit > 0) {
          LoanEligibility = LoanEligibility - applicant.totalLimit;
        }
        if (typeof LoanEligibility === "number" && !isNaN(LoanEligibility)) {
          maxPossibleLoanFromBanks.push(+LoanEligibility.toFixed(0));
        }

        applicantInfo = [
          ...applicantInfo,
          {
            ApplicantName: applicant.fullNameOfApplicant,
            MonthlyIncome: applicant.monthlyIncome,
            RunningEMIS: applicant.otherMonthlyEMI,
            possibleEMI: BanksLoanEMI,
          },
        ];
      });

      // console.log(LoanEligibility)
      addApplicantEligibilityData(
        bank.BankName,
        MaxEMI,
        LoanEligibility,
        applicantInfo
      );
      let PropertyValue = 0;
      if (applicationData.LoanName == "Home Loan") {
        PropertyValue =
          LoanEligibility <= 0
            ? 0
            : LoanEligibility <= 3000000
            ? LoanEligibility / 0.9
            : LoanEligibility <= 7500000
            ? LoanEligibility / 0.8
            : LoanEligibility / 0.75;
        ///////////// add by mrityunjay //////
        Downpayment = PropertyValue - LoanEligibility;
        //////////////////////////////
      } else if (applicationData.LoanName == "Plot Loan") {
        PropertyValue = LoanEligibility <= 0 ? 0 : LoanEligibility / 0.7;
        Downpayment = PropertyValue - LoanEligibility;
      } else if (applicationData.LoanName == "Loan Against Property") {
        PropertyValue =
          LoanEligibility <= 0
            ? 0
            : applicationData.propCost * applicationData.LAPLTV;
        Downpayment = PropertyValue - LoanEligibility;
      } else {
        PropertyValue = LoanEligibility;
      }

      let LoanEMI = 0;
      let ExtraPersonalLoanAmount = 0;
      let LoanAmount = 0;
      let EMI = 0;
      let EmiForPersonalLoan = 0;

      if (
        LoanEligibility > 0 &&
        applicationData.deposit > 0 &&
        applicationData.withPersonalLoan == "Yes"
      ) {
        if (LoanEligibility > 0) {
          const isLowEligibility = LoanEligibility <= 3000000;
          const isMidEligibility =
            LoanEligibility > 3000000 && LoanEligibility <= 7500000;

          PropertyValue = isLowEligibility
            ? LoanEligibility / 0.9
            : isMidEligibility
            ? LoanEligibility / 0.8
            : LoanEligibility / 0.75;

          Downpayment = PropertyValue - LoanEligibility;

          const needsExtraLoan = Downpayment > applicationData.deposit;

          if (needsExtraLoan) {
            const Percentage = isLowEligibility
              ? 0.22
              : isMidEligibility
              ? 0.3895
              : 0.46;
            EMI = calculatePerLakhEMI(
              LoanEligibility,
              bank[creditScore],
              Tenure
            );

            const currentAffordablePropertyValue = isLowEligibility
              ? applicationData.deposit / 0.1
              : isMidEligibility
              ? applicationData.deposit / 0.2
              : applicationData.deposit / 0.25;

            const CurrentLoanRequired =
              currentAffordablePropertyValue - applicationData.deposit;
            const CurrentLoanEmi = (CurrentLoanRequired / 100000) * PerLakhEMI;
            const AvailabilityForEmi = EMI - CurrentLoanEmi;

            EmiForPersonalLoan = AvailabilityForEmi * Percentage;

            ExtraPersonalLoanAmount =
              (EmiForPersonalLoan / PersonalLoanPerLakhEMi) * 100000;
            Downpayment = ExtraPersonalLoanAmount + applicationData.deposit;

            const EmiForHomeLoan = AvailabilityForEmi - EmiForPersonalLoan;
            const ExtraHomeLoan = (EmiForHomeLoan / PerLakhEMI) * 100000;

            PropertyValue = Downpayment + CurrentLoanRequired + ExtraHomeLoan;
            LoanEligibility = CurrentLoanRequired + ExtraHomeLoan;
          } else {
            PropertyValue += applicationData.deposit - Downpayment;
            Downpayment = applicationData.deposit;
            LoanEligibility = PropertyValue - Downpayment;
          }
        }
        LoanAmount =
          PropertyValue - (applicationData.deposit + ExtraPersonalLoanAmount);
      } else if (
        LoanEligibility > 0 &&
        applicationData.deposit > 0 &&
        applicationData.withPersonalLoan == "No"
      ) {
        if (applicationData.deposit >= Downpayment) {
          PropertyValue += applicationData.deposit - Downpayment;
        } else {
          if (applicationData.LoanName == "Home Loan") {
            PropertyValue =
              applicationData.deposit <= 333333
                ? applicationData.deposit / 0.1
                : applicationData.deposit <= 750000
                ? 3333333 + (applicationData.deposit - 333333)
                : applicationData.deposit <= 1875000
                ? applicationData.deposit / 0.2
                : applicationData.deposit <= 2500000
                ? 9375000 + (applicationData.deposit - 1875000)
                : LoanEligibility >=
                  applicationData.deposit / 0.25 - applicationData.deposit
                ? applicationData.deposit / 0.25
                : PropertyValue + (applicationData.deposit - Downpayment);
          } else {
            PropertyValue =
              applicationData.deposit >= Downpayment
                ? PropertyValue + (applicationData.deposit - Downpayment)
                : applicationData.deposit / 0.3;
          }
        }

        LoanAmount = PropertyValue - applicationData.deposit;
        ////////// add by mrityunjay kumar ///////
        LoanEligibility = LoanAmount;
        Downpayment = applicationData.deposit;
        //////////////////////////////////////
      } else if (
        LoanEligibility > 0 &&
        applicationData.deposit > 0 &&
        !applicationData.withPersonalLoan
      ) {
        if (applicationData.deposit >= Downpayment) {
          PropertyValue += applicationData.deposit - Downpayment;
        } else {
          if (applicationData.LoanName == "Home Loan") {
            PropertyValue =
              applicationData.deposit <= 333333
                ? applicationData.deposit / 0.1
                : applicationData.deposit <= 750000
                ? 3333333 + (applicationData.deposit - 333333)
                : applicationData.deposit <= 1875000
                ? applicationData.deposit / 0.2
                : applicationData.deposit <= 2500000
                ? 9375000 + (applicationData.deposit - 1875000)
                : LoanEligibility >=
                  applicationData.deposit / 0.25 - applicationData.deposit
                ? applicationData.deposit / 0.25
                : PropertyValue + (applicationData.deposit - Downpayment);
          } else {
            PropertyValue = applicationData.deposit / 0.3;
          }
        }
        LoanAmount = PropertyValue - applicationData.deposit;
      } else if (
        LoanEligibility > 0 &&
        applicationData.LoanName == "Loan Against Property"
      ) {
        if (applicationData.RequiredLoanAmount > 0) {
          LoanAmount = Math.min(
            PropertyValue,
            LoanEligibility,
            applicationData.RequiredLoanAmount
          );
        } else {
          LoanAmount = Math.min(PropertyValue, LoanEligibility);
        }
      } else if (LoanEligibility > 0) {
        if (
          applicationData.LoanType == "New Loan" ||
          applicationData.PlotLoanActivity == "New Loan"
        ) {
          LoanAmount = Math.min(LoanEligibility, LoanAmount);
        } else if (
          applicationData.LoanType != "New Loan" ||
          applicationData.PlotLoanActivity != "New Loan"
        ) {
          LoanAmount = LoanEligibility - applicationData.principalOutstanding;
        }
      } else {
        LoanAmount = 0;
      }

      PersonalLoanTenure = Math.max(...PlTenureArray);

      let processingFee = "";

      if (
        applicationData.LoanName == "Personal Loan" ||
        applicationData.LoanName == "Business Loan" ||
        applicationData.LoanName == "Professional Loan"
      ) {
        if (applicationData.LoanName == "Personal Loan") {
          processingFee = bank["Processing Fee-Personal Loan"];
        } else if (applicationData.LoanName == "Business Loan") {
          processingFee = bank["Processing Fee- Business Loan"];
        } else {
          processingFee = bank["Processing Fee- Professional Loan"];
        }

        if (
          applicationData.RequiredLoanAmount > 0 &&
          applicationData.LoanType == "New Loan"
        ) {
          if (applicationData.RequiredLoanAmount < LoanEligibility) {
            LoanEligibility = applicationData.RequiredLoanAmount;
            LoanAmount = LoanEligibility;
          } else {
            LoanAmount = LoanEligibility;
          }
        } else {
          LoanAmount = LoanEligibility;
        }

        LoanEMI = calculatePerLakhEMI(
          LoanEligibility,
          bank[creditScore],
          Tenure
        );
        // console.log("hello",LoanEligibility, LoanAmount)
      } else if (applicationData.LoanName == "Loan Against Property") {
        LoanEMI = calculatePerLakhEMI(LoanAmount, bank[creditScore], Tenure);
        // console.log("lappp",Tenure)
        processingFee = bank["Processing Fee-LAP"];
      } else {
        if (Tenure > 0) {
          LoanEMI = calculatePerLakhEMI(
            LoanEligibility,
            bank[creditScore],
            Tenure
          );
        } else {
          LoanEMI = 0;
        }

        processingFee =
          bank[
            "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
          ];
      }

      BankCardData.push({
        BankName: bank.BankName,
        Classification: bank.Classification,
        BankLogo: bank.URL,
        ATSFactor,
        InterestRate: bank[creditScore],
        PLcredit,
        LoanTenure: Tenure,

        processingFee: processingFee,
        technicalFee: bank[`Technical Fees`],
        legalFee: bank[`Legal Fees`],
        Classification: bank.Classification,
        LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(Tenure),
        LoanEligibility: Math.round(LoanEligibility),
        SanctionAmount: LoanAmount,
        LoanAmount: LoanAmount,
        PropertyValue: Math.round(PropertyValue),
        Downpayment: Math.round(Downpayment),
        Deposit: Math.round(applicationData.deposit),
        LoanEMI: Math.round(LoanEMI),
        TotalPayable: Math.round(LoanEMI * Tenure),

        PersonalLoanDetails: {
          RequiredPersoanlLoan: ExtraPersonalLoanAmount,
          PersonalLoanTenure,
          PersonalLoanInterest: PersonalLoanInterest,
          plBankName,
          fullNameOfExtraLoan,
          shortNameOfExtraLoan,
          possiblePL: ExtraPersonalLoanAmount,
          EmiOfPossiblePL: EmiForPersonalLoan,
        },
      });
    })
  );
  async function addApplicantEligibilityData(
    bankName,
    MaxEMI,
    LoanEligibility,
    applicantInfo
  ) {
    applicantsEligibilityData.push({
      Bank: bankName,
      MaxEMI: MaxEMI,
      LoanEligibility: LoanEligibility,
      applicantInfo: applicantInfo,
    });
  }

  let highestPossibleLoanAmount = Math.max(...maxPossibleLoanFromBanks);

  return {
    BankCardData,
    Tenure,
    TenureOptions,
    applicantsEligibilityData,
    creditScore,
    highestPossibleLoanAmount,
  };
}
////// created by mrityunjay /////////////
async function EligibilityForCalculator(applicationData) {
  const creditScore = await extractMinCreditScoreRange(applicationData);

  const BankCardData = [];
  const applicantsEligibilityData = [];
  const LoanType = applicationData.LoanType;
  let TenureOptions = 0;

  PlTenureArray = [];
  let PLcredit = await PLcreditScore(applicationData.allApplicantDetails);

  maxPossibleLoanFromBanks = [];
  let filteredBank = [];
  if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    filteredBank = banks
      .filter((bank) => allbank.includes(bank.BankName))
      .sort(
        (a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName)
      );
  } else {
    filteredBank = banks;
  }
  let TenureArray = [];
  let tenureBankArray = [];

  await Promise.all(
    filteredBank.map(async (bank) => {
      let LoanEligibility = 0;
      let MaxEMI = 0;
      const FOIR = [];
      await Promise.all(
        applicationData?.allApplicantDetails?.map(async (applicant, j) => {
          let isIndividual = false;
          let incomeRange = "";
          if (
            applicationData.LoanName != "Personal Loan" &&
            applicationData.LoanName != "Business Loan" &&
            applicationData.LoanName != "Professional Loan"
          ) {
            isIndividual =
              applicant.existingRoleOfPerson == "For loan repayment only" ||
              applicant.existingRoleOfPerson ==
                "Loan repayment and having name on the property papers";
          } else {
            isIndividual = true;
          }

          if (
            isIndividual &&
            applicationData.tellUsApplying !== "Company (Non-individual entity)"
          ) {
            let PLTenure =
              bank[
                applicant.EmploymentType.includes("Self-employed")
                  ? `Max Tenure-Self-employed-Business Loan`
                  : `Max Tenure-Employed-Personal Loan`
              ];

            const TenureByAge = await subtractAge(
              bank[`Max Age for ${applicant.EmploymentType}`],
              applicant.Age
            );

            let MyTenure = 0;
            if (applicationData.LoanName != "Loan Against Property") {
              MyTenure = await tenureCheck(
                TenureByAge,
                bank[
                  applicant.EmploymentType.includes("Self-employed")
                    ? `Max Tenure-Self-employed-${applicationData.LoanName}`
                    : `Max Tenure-Employed-${applicationData.LoanName}`
                ]
              );
            } else {
              MyTenure = await tenureCheck(
                TenureByAge,
                bank[
                  applicant.EmploymentType.includes("Self-employed")
                    ? `Max Tenure-Self-employed-${applicationData.ProductType}`
                    : `Max Tenure-Employed-${applicationData.ProductType}`
                ]
              );
            }

            if (typeof MyTenure === "number" && !isNaN(MyTenure)) {
              TenureArray.push(MyTenure);
            }

            applicant.TenureArray = TenureArray;
            applicationData.TenureArray = [
              applicant.TenureArray,
              ...TenureArray,
            ];
            TenureOptions = Math.max(TenureOptions, Math.floor(MyTenure));
            tenureBankArray.push({
              maxage: TenureOptions,
              bankName: bank.BankName,
            });

            incomeRange =
              applicant.monthlyIncome <= 50000
                ? "/<=50K"
                : applicant.monthlyIncome <= 75000
                ? "/50K>=75K"
                : applicant.monthlyIncome <= 100000
                ? "/75K>=100K"
                : applicant.monthlyIncome <= 125000
                ? "/100K>=125K"
                : applicant.monthlyIncome <= 150000
                ? "/125K>=150K"
                : "/>150K";

            const employmentType = applicant.EmploymentType;

            if (bank.BankName == "HDFC Bank") {
              if (
                employmentType == "Employed(Private)" ||
                employmentType == "Employed(Government)"
              ) {
                incomeRange =
                  applicant.monthlyIncome <= 50000
                    ? "/<=50K"
                    : applicant.monthlyIncome <= 100000
                    ? "/50K>=100K"
                    : "/>100K";
                FOIR.push(
                  employmentType === "Pensioner" ||
                    applicant.applicantIsNRI == "Yes"
                    ? `FOIR as per Employed(Government)${incomeRange}`
                    : `FOIR as per ${employmentType}${incomeRange}`
                );
              } else {
                FOIR.push(
                  employmentType === "Pensioner" ||
                    applicant.applicantIsNRI == "Yes"
                    ? `FOIR as per Employed(Government)${incomeRange}`
                    : `FOIR as per ${employmentType}${incomeRange}`
                );
              }
            } else {
              FOIR.push(
                employmentType === "Pensioner" ||
                  applicant.applicantIsNRI == "Yes"
                  ? `FOIR as per Employed(Government)${incomeRange}`
                  : `FOIR as per ${employmentType}${incomeRange}`
              );
            }

            PlTenureArray.push(PLTenure);
          } else if (
            applicationData.tellUsApplying ===
              "Company (Non-individual entity)" &&
            j === 0
          ) {
            incomeRange =
              applicant.monthlyIncome <= 50000
                ? "/<=50K"
                : applicant.monthlyIncome <= 75000
                ? "/50K>=75K"
                : applicant.monthlyIncome <= 100000
                ? "/75K>=100K"
                : applicant.monthlyIncome <= 125000
                ? "/100K>=125K"
                : applicant.monthlyIncome <= 150000
                ? "/125K>=150K"
                : "/>150K";

            FOIR.push(`FOIR as per Self-employed(Businessman)${incomeRange}`);
            if (applicationData.LoanName == "Business Loan") {
              PlTenureArray.push(
                bank[`Max Tenure-Self-employed-Business Loan`]
              );
              TenureOptions = Math.max(...PlTenureArray);
              tenureBankArray.push({
                maxage: TenureOptions,
                bankName: bank.BankName,
              });
            } else {
              let tenure = 0;
              if (
                applicationData.LoanName == "Home Loan" &&
                applicationData.LoanType == "Top-up Only"
              ) {
                tenure = bank[`Max Tenure-Self-employed-Top up Loan`];
              } else if (
                applicationData.LoanName == "Home Loan" &&
                applicationData.LoanType != "Top-up Only"
              ) {
                tenure =
                  bank[`Max Tenure-Self-employed-${applicationData.LoanName}`];
              } else if (applicationData.LoanName == "Plot Loan") {
                if (applicationData.LoanType == "Plot Loan Only") {
                  tenure = bank[`Max Tenure-Self-employed-Plot Loan`];
                } else if (applicationData.LoanType == "Plot + Equity Loan") {
                  tenure = bank[`Max Tenure-Self-employed-Plot+Equity`];
                } else if (
                  applicationData.LoanType == "Plot + Construction Loan"
                ) {
                  tenure =
                    bank[`Max Tenure-Self-employed-Plot+Construction Loan`];
                } else if (
                  applicationData.LoanType == "Construction Loan Only"
                ) {
                  tenure = bank[`Max Tenure-Self-employed-Construction Loan`];
                }
              } else if (applicationData.LoanName == "Loan Against Property") {
                if (applicationData.LAPType == "LAP") {
                  tenure = bank[`Max Tenure-Self-employed-LAP`];
                } else if (
                  applicationData.LAPType == "Drop-line OverDraft (DOD)"
                ) {
                  tenure = bank[`Max Tenure-Self-employed-DOD`];
                }
              }

              TenureArray = [...TenureArray, tenure];

              tenureBankArray.push({
                maxage: TenureOptions,
                bankName: bank.BankName,
              });

              TenureOptions = Math.max(...TenureArray);
            }
          }
        })
      );

      const result = tenureBankArray.find(
        (item) => item.bankName === bank.BankName
      );

      let bankEligibleAge = result.maxage;

      let Tenure = applicationData.mortgageYear
        ? applicationData.mortgageYear * 12
        : TenureArray.length > 0
        ? Math.max(...TenureArray) * 12
        : PlTenureArray.length > 0
        ? Math.max(...PlTenureArray) * 12
        : null;

      // TenureOptions = Tenure ? Tenure / 12 : 0;

      if (applicationData.mortgageYear > 0) {
        if (Tenure > bankEligibleAge * 12) {
          Tenure = bankEligibleAge * 12;
        }
      }

      // console.log(Tenure,"tenurefatching", TenureOptions  )

      let PerLakhEMI = calculatePerLakhEMI(100000, bank[creditScore], Tenure);

      let PersonalLoanPerLakhEMi = calculatePerLakhEMI(
        100000,
        bank[PLcredit],
        60
      );
      let applicantInfo = [];

      await Promise.all(
        FOIR.map(async (foir, k) => {
          const applicant = applicationData.allApplicantDetails[k];
          const bankName = bank.BankName;
          const employmentType = applicant.EmploymentType;
          let applicableFOIR = bank[foir];

          if (employmentType.startsWith("Self-employed")) {
            const downpaymentPercentage =
              applicationData.propCost !== undefined
                ? calculateDownpaymentPercentage(
                    applicationData.deposit,
                    applicationData.propCost
                  )
                : applicationData.dealValue !== undefined
                ? calculateDownpaymentPercentage(
                    applicationData.deposit,
                    applicationData.dealValue
                  )
                : null;

            applicableFOIR =
              downpaymentPercentage <= 30
                ? bank[foir]
                : downpaymentPercentage > 50
                ? 100
                : bank[foir] +
                  (downpaymentPercentage - 30) * ((100 - bank[foir]) / 20);
          }

          let BanksLoanEligibility = 0;
          let BanksLoanEMI = 0;

          if (
            employmentType === "Self-employed(Professional)" &&
            applicant.PropertyStage === "Ready To Move"
          ) {
            if (
              bank.BankName === "HDFC Bank" &&
              applicant.incomeTaxAvailableThreeFinancialYear === "Yes"
            ) {
              const MonthlyGrossReceipt = calculateMonthlyValue(
                applicant.grossReceiptsArray
              );
              const multiplier = [
                "Chartered Accountant",
                "MBBS Doctor",
              ].includes(applicant.professionType)
                ? 5
                : applicant.professionType === "Architect"
                ? 3
                : 1;
              const MonthlyNetProfit = calculateMonthlyValue(
                applicant.netProfit
              );
              let netProfitCriteriaMet =
                MonthlyNetProfit * multiplier <= MonthlyGrossReceipt
                  ? true
                  : false;
              BanksLoanEMI = netProfitCriteriaMet
                ? MonthlyNetProfit * 60 * multiplier
                : MonthlyNetProfit * (applicableFOIR / 100) -
                  applicant.totalEMIs;
              BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
            } else if (
              employmentType === "Self-employed(Professional)" &&
              applicant.PropertyStage === "Ready To Move" &&
              bank.BankName !== "HDFC Bank" &&
              bank.Classification !== "GOV" &&
              applicant.incomeTaxAvailableThreeFinancialYear === "Yes"
            ) {
              const MonthlyGrossReceipt =
                applicant.grossReceiptsArray.reduce((a, b) => a + b) /
                (12 * applicant.grossReceiptsArray.length);
              BanksLoanEMI =
                (MonthlyGrossReceipt * bank[foir] * 1.5) / 100 -
                applicant.totalEMIs;

              BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
            } else {
              const sum = applicant.netProfit
                ? applicant.netProfit.reduce((a, b) => a + b)
                : applicant.netProfitArray.reduce((a, b) => a + b);
              const MonthlyNetProfit =
                sum /
                (12 *
                  (applicant.netProfit
                    ? applicant.netProfit.length
                    : applicant.netProfitArray.length));
              BanksLoanEMI =
                (MonthlyNetProfit * applicableFOIR) / 100 - applicant.totalEMIs;

              BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
            }
          } else if (applicant.applicantIsNRI === "Yes") {
            BanksLoanEMI =
              (applicant.monthlyIncome * 50) / 100 - applicant.totalEMIs;

            BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
          } else {
            BanksLoanEMI =
              (applicant.monthlyIncome * bank[foir]) / 100 -
              applicant.totalEMIs;

            BanksLoanEligibility = (BanksLoanEMI / PerLakhEMI) * 100000;
          }
          MaxEMI += BanksLoanEMI;
          LoanEligibility += BanksLoanEligibility;

          if (typeof LoanEligibility === "number" && !isNaN(LoanEligibility)) {
            maxPossibleLoanFromBanks.push(+LoanEligibility.toFixed(0));
          }

          applicantInfo = [
            ...applicantInfo,
            {
              ApplicantName: applicant.fullNameOfApplicant,
              MonthlyIncome: applicant.monthlyIncome,
              RunningEMIS: applicant.otherMonthlyEMI,
              possibleEMI: BanksLoanEMI,
            },
          ];
        })
      );
      addApplicantEligibilityData(
        bank.BankName,
        MaxEMI,
        LoanEligibility,
        applicantInfo
      );
      let PropertyValue = 0;
      if (applicationData.LoanName == "Home Loan") {
        PropertyValue =
          LoanEligibility <= 0
            ? 0
            : LoanEligibility <= 3000000
            ? LoanEligibility / 0.9
            : LoanEligibility <= 7500000
            ? LoanEligibility / 0.8
            : LoanEligibility / 0.75;
        ///////////// add by mrityunjay //////
        Downpayment = PropertyValue - LoanEligibility;
        //////////////////////////////
      } else if (applicationData.LoanName == "Plot Loan") {
        PropertyValue = LoanEligibility <= 0 ? 0 : LoanEligibility / 0.7;
        Downpayment = PropertyValue - LoanEligibility;
      } else if (applicationData.LoanName == "Loan Against Property") {
        PropertyValue =
          LoanEligibility <= 0
            ? 0
            : applicationData.propCost * applicationData.LAPLTV;
        Downpayment = PropertyValue - LoanEligibility;
      } else {
        PropertyValue = LoanEligibility;
      }

      let LoanEMI = 0;
      let ExtraPersonalLoanAmount = 0;
      let LoanAmount = 0;
      let EMI = 0;
      let EmiForPersonalLoan = 0;

      if (
        LoanEligibility > 0 &&
        applicationData.deposit > 0 &&
        applicationData.withPersonalLoan == "Yes"
      ) {
        if (LoanEligibility > 0) {
          const isLowEligibility = LoanEligibility <= 3000000;
          const isMidEligibility =
            LoanEligibility > 3000000 && LoanEligibility <= 7500000;

          PropertyValue = isLowEligibility
            ? LoanEligibility / 0.9
            : isMidEligibility
            ? LoanEligibility / 0.8
            : LoanEligibility / 0.75;

          Downpayment = PropertyValue - LoanEligibility;

          const needsExtraLoan = Downpayment > applicationData.deposit;

          if (needsExtraLoan) {
            const Percentage = isLowEligibility
              ? 0.22
              : isMidEligibility
              ? 0.3895
              : 0.46;
            EMI = calculatePerLakhEMI(
              LoanEligibility,
              bank[creditScore],
              Tenure
            );

            const currentAffordablePropertyValue = isLowEligibility
              ? applicationData.deposit / 0.1
              : isMidEligibility
              ? applicationData.deposit / 0.2
              : applicationData.deposit / 0.25;

            const CurrentLoanRequired =
              currentAffordablePropertyValue - applicationData.deposit;
            const CurrentLoanEmi = (CurrentLoanRequired / 100000) * PerLakhEMI;
            const AvailabilityForEmi = EMI - CurrentLoanEmi;

            EmiForPersonalLoan = AvailabilityForEmi * Percentage;

            ExtraPersonalLoanAmount =
              (EmiForPersonalLoan / PersonalLoanPerLakhEMi) * 100000;
            Downpayment = ExtraPersonalLoanAmount + applicationData.deposit;

            const EmiForHomeLoan = AvailabilityForEmi - EmiForPersonalLoan;
            const ExtraHomeLoan = (EmiForHomeLoan / PerLakhEMI) * 100000;

            PropertyValue = Downpayment + CurrentLoanRequired + ExtraHomeLoan;
            LoanEligibility = CurrentLoanRequired + ExtraHomeLoan;
          } else {
            PropertyValue += applicationData.deposit - Downpayment;
            Downpayment = applicationData.deposit;
            LoanEligibility = PropertyValue - Downpayment;
          }
        }
        LoanAmount = PropertyValue - applicationData.deposit;
      } else if (
        LoanEligibility > 0 &&
        applicationData.deposit > 0 &&
        applicationData.withPersonalLoan == "No"
      ) {
        if (applicationData.deposit >= Downpayment) {
          PropertyValue += applicationData.deposit - Downpayment;
        } else {
          if (applicationData.LoanName == "Home Loan") {
            PropertyValue =
              applicationData.deposit <= 333333
                ? applicationData.deposit / 0.1
                : applicationData.deposit <= 750000
                ? 3333333 + (applicationData.deposit - 333333)
                : applicationData.deposit <= 1875000
                ? applicationData.deposit / 0.2
                : applicationData.deposit <= 2500000
                ? 9375000 + (applicationData.deposit - 1875000)
                : LoanEligibility >=
                  applicationData.deposit / 0.25 - applicationData.deposit
                ? applicationData.deposit / 0.25
                : PropertyValue + (applicationData.deposit - Downpayment);
          } else {
            PropertyValue =
              applicationData.deposit >= Downpayment
                ? PropertyValue + (applicationData.deposit - Downpayment)
                : applicationData.deposit / 0.3;
          }
        }

        LoanAmount = PropertyValue - applicationData.deposit;
        ////////// add by mrityunjay kumar ///////
        LoanEligibility = LoanAmount;
        Downpayment = applicationData.deposit;
        //////////////////////////////////////
      } else if (
        LoanEligibility > 0 &&
        applicationData.deposit > 0 &&
        !applicationData.withPersonalLoan
      ) {
        if (applicationData.deposit >= Downpayment) {
          PropertyValue += applicationData.deposit - Downpayment;
        } else {
          if (applicationData.LoanName == "Home Loan") {
            PropertyValue =
              applicationData.deposit <= 333333
                ? applicationData.deposit / 0.1
                : applicationData.deposit <= 750000
                ? 3333333 + (applicationData.deposit - 333333)
                : applicationData.deposit <= 1875000
                ? applicationData.deposit / 0.2
                : applicationData.deposit <= 2500000
                ? 9375000 + (applicationData.deposit - 1875000)
                : LoanEligibility >=
                  applicationData.deposit / 0.25 - applicationData.deposit
                ? applicationData.deposit / 0.25
                : PropertyValue + (applicationData.deposit - Downpayment);
          } else {
            PropertyValue = applicationData.deposit / 0.3;
          }
        }
        LoanAmount = PropertyValue - applicationData.deposit;
      } else if (
        LoanEligibility > 0 &&
        applicationData.LoanName == "Loan Against Property"
      ) {
        LoanAmount = Math.min(
          PropertyValue,
          LoanEligibility,
          applicationData.RequiredLoanAmount
        );
      } else if (LoanEligibility > 0) {
        if (
          applicationData.LoanType == "New Loan" ||
          applicationData.PlotLoanActivity == "New Loan"
        ) {
          LoanAmount = Math.min(LoanEligibility, LoanAmount);
        } else if (
          applicationData.LoanType != "New Loan" ||
          applicationData.PlotLoanActivity != "New Loan"
        ) {
          LoanAmount = LoanEligibility - applicationData.principalOutstanding;
        }
      } else {
        LoanAmount = 0;
      }

      PersonalLoanTenure = Math.max(...PlTenureArray);

      let processingFee = "";

      if (
        applicationData.LoanName == "Personal Loan" ||
        applicationData.LoanName == "Business Loan" ||
        applicationData.LoanName == "Professional Loan"
      ) {
        if (applicationData.LoanName == "Personal Loan") {
          processingFee = bank["Processing Fee-Personal Loan"];
        } else if (applicationData.LoanName == "Business Loan") {
          processingFee = bank["Processing Fee- Business Loan"];
        } else {
          processingFee = bank["Processing Fee- Professional Loan"];
        }

        if (
          applicationData.RequiredLoanAmount > 0 &&
          applicationData.LoanType == "New Loan"
        ) {
          if (applicationData.RequiredLoanAmount < LoanEligibility) {
            LoanEligibility = applicationData.RequiredLoanAmount;
            LoanAmount = LoanEligibility;
          } else {
            LoanAmount = LoanEligibility;
          }
        } else {
          LoanAmount = LoanEligibility;
        }

        LoanEMI = calculatePerLakhEMI(LoanEligibility, bank[PLcredit], Tenure);
      } else if (applicationData.LoanName == "Loan Against Property") {
        LoanEMI = calculatePerLakhEMI(LoanAmount, bank[creditScore], Tenure);
        processingFee = bank["Processing Fee-LAP"];
      } else {
        LoanEMI = calculatePerLakhEMI(
          LoanEligibility,
          bank[creditScore],
          Tenure
        );
        // if(bank.BankName == "HDFC Bank"){
        // 	console.log(LoanEMI, bank.BankName, bank[creditScore], Tenure, LoanEligibility)
        // }

        processingFee =
          bank[
            "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
          ];
      }

      BankCardData.push({
        BankName: bank.BankName,
        Classification: bank.Classification,
        BankLogo: bank.URL,
        ATSFactor,
        InterestRate: bank[creditScore],
        PLcredit,
        LoanTenure: Tenure,

        processingFee: processingFee,
        technicalFee: bank[`Technical Fees`],
        legalFee: bank[`Legal Fees`],
        Classification: bank.Classification,
        LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(Tenure),
        LoanEligibility: Math.round(LoanEligibility),
        SanctionAmount: LoanAmount,
        LoanAmount: LoanAmount,
        PropertyValue: Math.round(PropertyValue),
        Downpayment: Math.round(Downpayment),
        Deposit: Math.round(applicationData.deposit),
        LoanEMI: Math.round(LoanEMI),
        TotalPayable: Math.round(LoanEMI * Tenure),

        PersonalLoanDetails: {
          RequiredPersoanlLoan: ExtraPersonalLoanAmount,
          PersonalLoanTenure,
          PersonalLoanInterest: bank[PLcredit],
          possiblePL: ExtraPersonalLoanAmount,
          EmiOfPossiblePL: EmiForPersonalLoan,
        },
      });

      // if(bank.BankName == "HDFC Bank"){
      // 	console.log(BankCardData,"mkm")
      // }
    })
  );
  async function addApplicantEligibilityData(
    bankName,
    MaxEMI,
    LoanEligibility,
    applicantInfo
  ) {
    applicantsEligibilityData.push({
      Bank: bankName,
      MaxEMI: MaxEMI,
      LoanEligibility: LoanEligibility,
      applicantInfo: applicantInfo,
    });
  }

  let highestPossibleLoanAmount = Math.max(...maxPossibleLoanFromBanks);

  return {
    BankCardData,
    Tenure,
    TenureOptions,
    applicantsEligibilityData,
    creditScore,
    highestPossibleLoanAmount,
  };
}

async function NewLoanPropertyIdentifiedDirect(applicationData) {
  let data = await EligibilityCalculator(applicationData);
  let creditScore = data.creditScore;
  let TenureOptions = data.TenureOptions;
  let plInterestData = [];
  plInterestData = await findPersonalLoanInterest(applicationData);

  let plBankName = "";

  let shortNameOfExtraLoan = "";
  let fullNameOfExtraLoan = "";

  let FilteredByTenure = [];
  if (applicationData.purchasedFrom == "Builder") {
    FilteredByTenure = data.BankCardData.filter((bank) =>
      applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
    ).sort(
      (a, b) =>
        applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
        applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
    );
  } else if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    FilteredByTenure = data.BankCardData.filter((bank) =>
      allbank.includes(bank.BankName)
    ).sort((a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName));
  } else {
    FilteredByTenure = data.BankCardData;
  }

  let LoanEligibility = 0;
  let MaxEMI = 0;

  let BankCardData = [];

  let BankWiseTenure = 0;
  await Promise.all(
    FilteredByTenure.map(async (filteredbank) => {
      await Promise.all(
        banks.map(async (bank) => {
          if (bank.BankName == filteredbank.BankName) {
            LoanEligibility = filteredbank.LoanEligibility;
            MaxEMI = filteredbank.LoanEMI;
            let MaximumLoanTenureBasedOnBank = filteredbank.LoanTenure;
            Tenure = applicationData.mortgageYear * 12;
            PropertyValue = filteredbank.PropertyValue;
            Downpayment = filteredbank.Downpayment;
            let propertyDownpayment = 0;
            let maxLoanAmount = 0;
            maxLoanAmount =
              applicationData.propCost > 0 &&
              applicationData.propCost <= 3333333
                ? Math.round(applicationData.propCost * 0.9)
                : applicationData.propCost > 3333333 &&
                  applicationData.propCost <= 9375000
                ? Math.round(applicationData.propCost * 0.8)
                : applicationData.propCost > 9375000
                ? Math.round(applicationData.propCost * 0.75)
                : 0;

            let requiredLoan =
              applicationData.propCost - applicationData.deposit;
            let MaxDisburstAmount = Math.min(
              maxLoanAmount,
              LoanEligibility,
              requiredLoan
            );

            propertyDownpayment = applicationData.propCost - MaxDisburstAmount;

            PersonalLoanTenure =
              applicationData.mortgageYear >= 5
                ? 60
                : applicationData.mortgageYear * 12;
            //// find interest of personal loan ///////////////
            let maximumAdditionalLoanAmount = 0;
            if (plInterestData[0].bankName != bank.BankName) {
              PersonalLoanInterest = plInterestData[0].PlInterest;
              plBankName = plInterestData[0].bankName;
              maximumAdditionalLoanAmount = plInterestData[0].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[0].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[0].fullNameOfExtraLoan;
            } else {
              PersonalLoanInterest = plInterestData[1].PlInterest;
              plBankName = plInterestData[1].bankName;
              maximumAdditionalLoanAmount = plInterestData[1].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[1].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[1].fullNameOfExtraLoan;
            }

            if (
              propertyDownpayment > 0 &&
              applicationData.propCost > 0 &&
              LoanEligibility > 0
            ) {
              let RequiredPersoanlLoan =
                propertyDownpayment - applicationData.deposit >= 0
                  ? propertyDownpayment - applicationData.deposit
                  : 0;

              let possiblePL =
                Math.min(
                  LoanEligibility - MaxDisburstAmount,
                  RequiredPersoanlLoan
                ) > 100000
                  ? Math.min(
                      LoanEligibility - MaxDisburstAmount,
                      RequiredPersoanlLoan
                    )
                  : 0;

              if (possiblePL > maximumAdditionalLoanAmount) {
                possiblePL = maximumAdditionalLoanAmount;
              }
              let EmiOfPossiblePL = 0;

              EmiOfPossiblePL =
                possiblePL > 0
                  ? calculatePerLakhEMI(
                      possiblePL,
                      PersonalLoanInterest,
                      PersonalLoanTenure
                    )
                  : 0;

              let LoanAmount =
                (Math.min(
                  LoanEligibility - MaxDisburstAmount,
                  RequiredPersoanlLoan
                ) < 100000 &&
                  Math.min(
                    LoanEligibility - MaxDisburstAmount,
                    RequiredPersoanlLoan
                  ) > 0) ||
                possiblePL == 0
                  ? MaxDisburstAmount +
                    Math.min(
                      LoanEligibility - MaxDisburstAmount,
                      RequiredPersoanlLoan
                    )
                  : MaxDisburstAmount;

              BankWiseTenure = Math.min(MaximumLoanTenureBasedOnBank, Tenure);

              if (Tenure == BankWiseTenure) {
                let HomeLoanEmi = calculatePerLakhEMI(
                  LoanAmount,
                  bank[creditScore],
                  BankWiseTenure
                );

                if (HomeLoanEmi + EmiOfPossiblePL > MaxEMI) {
                  EmiOfPossiblePL = MaxEMI - HomeLoanEmi;

                  possiblePL = calculateLoanAmount(
                    EmiOfPossiblePL,
                    PersonalLoanInterest,
                    PersonalLoanTenure
                  );
                }

                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,

                  InterestRate: bank[creditScore],
                  processingFeeOfHomeLoan:
                    bank[
                      `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                    ],
                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  LoanTenure: BankWiseTenure,
                  LoanTenureInYearsandmonths:
                    convertMonthsToYearsAndMonths(BankWiseTenure),
                  SanctionAmount: Math.round(LoanAmount),
                  LoanEligibility: Math.round(LoanEligibility),
                  HomeLoanEmi,
                  HomeLoanAmount: LoanAmount,
                  PropertyValue: Math.round(applicationData.propCost),
                  RequiredDownpayment: Math.round(propertyDownpayment),

                  Deposit: Math.round(applicationData.deposit),
                  TotalEMI: Math.round(HomeLoanEmi + EmiOfPossiblePL),
                  TotalPayble: Math.round(
                    HomeLoanEmi * BankWiseTenure +
                      EmiOfPossiblePL * PersonalLoanTenure
                  ),
                  PersonalLoanDetails: {
                    shortDownPayment: Math.round(
                      propertyDownpayment -
                        (possiblePL + applicationData.deposit)
                    ),
                    RequiredPersoanlLoan,
                    PersonalLoanTenure,
                    plBankName,
                    fullNameOfExtraLoan,
                    shortNameOfExtraLoan,
                    PersonalLoanInterest,
                    possiblePL,
                    EmiOfPossiblePL,
                  },
                });
              }
            } else {
              BankCardData.push({
                BankName: bank.BankName,
                Classification: bank.Classification,
                BankLogo: bank.URL,
                ATSFactor,
                InterestRate: bank[creditScore],
                LoanTenure: BankWiseTenure,
                LoanTenureInYearsandmonths:
                  convertMonthsToYearsAndMonths(BankWiseTenure),
                SanctionAmount: Math.round(0),
                LoanEligibility: Math.round(0),
                HomeLoanEmi: 0,
                HomeLoanAmount: 0,
                PropertyValue: 0,
                RequiredDownpayment: 0,
                Deposit: 0,
                TotalEMI: 0,
                TotalPayble: 0,
                PersonalLoanDetails: {
                  RequiredPersoanlLoan: 0,
                  PersonalLoanTenure: 0,
                  PersonalLoanInterest: 0,
                  possiblePL: 0,
                  EmiOfPossiblePL: 0,
                },
              });
            }
          }
        })
      );
    })
  );

  return { BankCardData, TenureOptions };
}

async function NewLoanPropertyIdentifiedResale(applicationData) {
  let data = await EligibilityCalculator(applicationData);
  let creditScore = data.creditScore;
  let plInterestData = [];

  plInterestData = await findPersonalLoanInterest(applicationData);
  let plBankName = "";
  let shortNameOfExtraLoan = "";
  let fullNameOfExtraLoan = "";

  let applicantsEligibilityData = data.applicantsEligibilityData;
  let TenureOptions = data.TenureOptions;
  let FilteredByTenure = [];

  if (applicationData.unauthorizedPurchaseType == "Direct From Builder") {
    if (applicationData.approvedBankForSelectedByUser?.length > 0) {
      FilteredByTenure = data.BankCardData.filter((bank) =>
        applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
      ).sort(
        (a, b) =>
          applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
          applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
      );
    } else {
      FilteredByTenure = data.BankCardData;
    }
  } else if (
    applicationData.unauthorizedPurchaseType == "In Resale" ||
    applicationData.purchaseType == "Resale"
  ) {
    if (applicationData.approvedBankForSelectedByUser?.length > 0) {
      FilteredByTenure = data.BankCardData.filter((bank) =>
        applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
      ).sort(
        (a, b) =>
          applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
          applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
      );
    } else {
      FilteredByTenure = data.BankCardData;
    }
  } else {
    FilteredByTenure = data.BankCardData;
  }

  let LoanEligibility = 0;

  let MaxEMI = 0;

  let Downpayment = 0;
  let BankCardData = [];
  let BankWiseTenure = 0;
  ATSFactor = 1.5;
  await Promise.all(
    FilteredByTenure.map(async (filteredbank) => {
      await Promise.all(
        banks.map(async (bank) => {
          if (bank.BankName == filteredbank.BankName) {
            ATSFactor =
              bank.Classification == "PVT"
                ? bank.BankName == "HDFC Bank"
                  ? 1.4
                  : 1.5
                : bank.Classification == "GOV"
                ? 1.5
                : 2.0;
            let MaximumLoanTenureBasedOnBank = filteredbank.LoanTenure;
            Tenure = applicationData.mortgageYear;
            LoanEligibility = filteredbank.LoanEligibility;
            Tenure = applicationData.mortgageYear * 12;
            PropertyValue = filteredbank.PropertyValue;
            Downpayment = filteredbank.Downpayment;
            MaxEMI = filteredbank.LoanEMI;

            let propertyDownpayment = Downpayment;
            let FnFFactor = 0;
            maxLoanAmount =
              applicationData.dealValue <= 3333333 &&
              applicationData.dealValue > 0
                ? applicationData.dealValue * 0.9
                : applicationData.dealValue > 3333333 &&
                  applicationData.dealValue <= 9375000
                ? applicationData.dealValue * 0.8
                : applicationData.dealValue > 9375000
                ? applicationData.dealValue * 0.75
                : 0;
            let LoanAmountToSeller = 0;
            let LoanToBuyer = 0;
            // // maximum loan as per "Agreement to Sell" valueLoanToSeller
            let MaxDisburstAmount;
            //what banks will finally  sanction

            const {
              agreementSellValue,
              dealValue,
              deposit,
              depositAsPerATS,
              ifPropertyRegistered,
              builderDemandDueAmount,
              builderPaymentPending,
              inNCR,
            } = applicationData;
            const isSBI = bank.BankName == "State Bank of India";
            const isRegistered = ifPropertyRegistered == "Yes";

            const factors = isSBI
              ? { low: 0.9, mid: 0.8, high: 0.75 }
              : { low: ATSFactor, mid: ATSFactor, high: ATSFactor };

            const value =
              isSBI && inNCR == "Yes" && !isRegistered
                ? applicationData.sellerAllotmentValue
                : agreementSellValue;

            let AtsMaxLoanAmount =
              value <= 3333333 && value > 0
                ? Math.round(value * factors.low)
                : value <= 9375000
                ? Math.round(value * factors.mid)
                : value > 9375000
                ? Math.round(value * factors.high)
                : 0;

            maxLoanAmount = Math.min(AtsMaxLoanAmount, maxLoanAmount);

            FnFFactor =
              value <= 3333333 && value > 0
                ? factors.low
                : value <= 9375000
                ? factors.mid
                : value > 9375000
                ? factors.high
                : 0;

            MaxDisburstAmount = isSBI
              ? Math.min(
                  dealValue * 0.25 * FnFFactor * 0.5 + maxLoanAmount,
                  LoanEligibility
                )
              : Math.min(maxLoanAmount, LoanEligibility);

            const requiredLoan = dealValue - deposit;
            MaxDisburstAmount = Math.min(MaxDisburstAmount, requiredLoan);

            propertyDownpayment = dealValue - MaxDisburstAmount;

            // bank card data preparation start from here

            PersonalLoanTenure =
              applicationData.mortgageYear >= 5
                ? 60
                : applicationData.mortgageYear * 12;
            //// find interest of personal loan ///////////////
            let maximumAdditionalLoanAmount = 0;

            if (plInterestData[0].bankName != bank.BankName) {
              PersonalLoanInterest = plInterestData[0].PlInterest;
              plBankName = plInterestData[0].bankName;
              maximumAdditionalLoanAmount = plInterestData[0].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[0].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[0].fullNameOfExtraLoan;
            } else {
              PersonalLoanInterest = plInterestData[1].PlInterest;
              plBankName = plInterestData[1].bankName;
              maximumAdditionalLoanAmount = plInterestData[1].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[1].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[1].fullNameOfExtraLoan;
            }

            BankWiseTenure = Math.min(MaximumLoanTenureBasedOnBank, Tenure);
            if (
              propertyDownpayment > 0 &&
              dealValue > 0 &&
              MaxDisburstAmount > 0
            ) {
              let RequiredPersoanlLoan =
                propertyDownpayment - deposit > 0
                  ? propertyDownpayment - deposit
                  : 0;

              let possiblePL =
                Math.min(
                  LoanEligibility - MaxDisburstAmount,
                  RequiredPersoanlLoan
                ) > 100000
                  ? Math.min(
                      LoanEligibility - MaxDisburstAmount,
                      RequiredPersoanlLoan
                    )
                  : 0;

              if (possiblePL > maximumAdditionalLoanAmount) {
                possiblePL = maximumAdditionalLoanAmount;
              }
              let EmiOfPossiblePL = 0;

              EmiOfPossiblePL =
                possiblePL > 0
                  ? calculatePerLakhEMI(
                      possiblePL,
                      PersonalLoanInterest,
                      PersonalLoanTenure
                    )
                  : 0;

              let LoanAmount =
                possiblePL < 100000 && possiblePL > 0
                  ? MaxDisburstAmount + possiblePL
                  : MaxDisburstAmount;

              let amountAsPerAts =
                agreementSellValue - depositAsPerATS > agreementSellValue * 0.9
                  ? agreementSellValue * 0.9
                  : agreementSellValue - depositAsPerATS;

              LoanAmountToSeller = isSBI
                ? Math.min(LoanAmount, amountAsPerAts, maxLoanAmount)
                : Math.min(LoanAmount, amountAsPerAts);
              LoanToBuyer = LoanAmount - LoanAmountToSeller;

              //////////tenure fetch ///////
              BankWiseTenure = Math.min(MaximumLoanTenureBasedOnBank, Tenure);
              if (Tenure == BankWiseTenure) {
                let HomeLoanEmi = calculatePerLakhEMI(
                  LoanAmount,
                  bank[creditScore],
                  BankWiseTenure
                );

                // console.log("first", possiblePL)
                if (HomeLoanEmi + EmiOfPossiblePL > MaxEMI) {
                  EmiOfPossiblePL = MaxEMI - HomeLoanEmi;

                  possiblePL = calculateLoanAmount(
                    EmiOfPossiblePL,
                    PersonalLoanInterest,
                    PersonalLoanTenure
                  );
                }
                // console.log("possiblePl", possiblePL)
                let LoanToBuilder = 0;
                if (
                  ifPropertyRegistered &&
                  builderDemandDueAmount > 0 &&
                  builderPaymentPending
                ) {
                  if (LoanAmountToSeller > builderDemandDueAmount) {
                    LoanAmountToSeller =
                      LoanAmountToSeller - builderDemandDueAmount;
                    LoanToBuilder = builderDemandDueAmount;
                  } else {
                    LoanToBuilder = LoanAmountToSeller;
                    LoanAmountToSeller = 0;
                  }
                }

                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: BankWiseTenure,
                  processingFeeOfHomeLoan:
                    bank[
                      `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                    ],
                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  LoanTenureInYearsandmonths:
                    convertMonthsToYearsAndMonths(BankWiseTenure),
                  SanctionAmount: LoanAmount,
                  HomeLoanEmi,
                  HomeLoanAmount: LoanAmount,
                  PropertyValue: Math.round(applicationData.dealValue),
                  RequiredDownpayment: Math.round(propertyDownpayment),
                  Deposit: applicationData.deposit,
                  TotalEMI: Math.round(HomeLoanEmi + EmiOfPossiblePL),
                  LoanToSeller: LoanAmountToSeller,
                  LoanToBuyer: LoanToBuyer,
                  LoanToBuilder: LoanToBuilder,
                  TotalPayble: Math.round(
                    HomeLoanEmi * BankWiseTenure +
                      EmiOfPossiblePL * PersonalLoanTenure
                  ),
                  PersonalLoanDetails: {
                    RequiredPersoanlLoan,
                    PersonalLoanTenure,
                    plBankName,
                    PersonalLoanInterest,
                    shortNameOfExtraLoan,
                    fullNameOfExtraLoan,
                    possiblePL,
                    EmiOfPossiblePL,
                  },
                });
              }
            } else {
              BankCardData.push({
                BankName: bank.BankName,
                Classification: bank.Classification,
                BankLogo: bank.URL,
                ATSFactor,
                InterestRate: bank[creditScore],
                LoanTenure: BankWiseTenure,
                LoanTenureInYearsandmonths:
                  convertMonthsToYearsAndMonths(BankWiseTenure),
                SanctionAmount: Math.round(0),
                LoanEligibility: Math.round(0),
                HomeLoanEmi: 0,
                HomeLoanAmount: 0,
                PropertyValue: 0,
                RequiredDownpayment: 0,
                Deposit: 0,
                TotalEMI: 0,
                TotalPayble: 0,
                PersonalLoanDetails: {
                  RequiredPersoanlLoan: 0,
                  PersonalLoanTenure: 0,
                  PersonalLoanInterest: 0,
                  possiblePL: 0,
                  EmiOfPossiblePL: 0,
                },
              });
            }
          }
        })
      );
    })
  );
  return { BankCardData, TenureOptions, applicantsEligibilityData };
}

async function ResaleUnderConstruction(applicationData) {
  let data = await EligibilityCalculator(applicationData);
  let creditScore = data.creditScore;
  let plInterestData = [];
  plInterestData = await findPersonalLoanInterest(applicationData);
  let plBankName = "";
  let fullNameOfExtraLoan = "";
  let shortNameOfExtraLoan = "";
  let applicantsEligibilityData = data.applicantsEligibilityData;
  let TenureOptions = data.TenureOptions;
  let FilteredByTenure = [];
  if (applicationData.ifSellerOnLoan == "Yes") {
    if (
      applicationData.sellerWantToCloseTheLoan ==
      "Buyer may apply the loan with seller's bank/lender"
    ) {
      FilteredByTenure = data.BankCardData.filter(
        (bank) => bank.BankName == applicationData.selectSingleBank
      );
    } else {
      FilteredByTenure = data.BankCardData.filter((bank) =>
        applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
      ).sort(
        (a, b) =>
          applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
          applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
      );
    }
  } else if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    FilteredByTenure = data.BankCardData.filter((bank) =>
      allbank.includes(bank.BankName)
    ).sort((a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName));
  } else {
    FilteredByTenure = data.BankCardData;
  }

  let LoanEligibility = 0;

  let MaxEMI = 0;

  let Downpayment = 0;
  let BankCardData = [];
  let BankWiseTenure = 0;
  ATSFactor = 1.5;
  await Promise.all(
    FilteredByTenure.map(async (filteredbank) => {
      await Promise.all(
        banks.map(async (bank) => {
          if (bank.BankName == filteredbank.BankName) {
            let MaximumLoanTenureBasedOnBank = filteredbank.LoanTenure;
            Tenure = applicationData.mortgageYear;
            LoanEligibility = filteredbank.LoanEligibility;
            Tenure = applicationData.mortgageYear * 12;
            PropertyValue = filteredbank.PropertyValue;
            Downpayment = filteredbank.Downpayment;
            MaxEMI = filteredbank.LoanEMI;

            let propertyDownpayment = Downpayment;

            maxLoanAmount =
              applicationData.dealValue <= 3333333 &&
              applicationData.dealValue > 0
                ? applicationData.dealValue * 0.9
                : applicationData.dealValue > 3333333 &&
                  applicationData.dealValue <= 9375000
                ? applicationData.dealValue * 0.8
                : applicationData.dealValue > 9375000
                ? applicationData.dealValue * 0.75
                : 0;
            let LoanAmountToSeller = 0;
            let LoanToBuilder = 0;

            let MaxDisburstAmount;

            const {
              agreementSellValue,
              dealValue,
              deposit,
              depositAsPerATS,
              builderDemandDueAmount,
              inNCR,
            } = applicationData;

            if (inNCR && bank.BankName == "State Bank of India") {
              maxLoanAmount =
                applicationData.sellerAllotmentValue <= 3333333 &&
                applicationData.sellerAllotmentValue > 0
                  ? applicationData.sellerAllotmentValue * 0.9
                  : applicationData.sellerAllotmentValue > 3333333 &&
                    applicationData.sellerAllotmentValue <= 9375000
                  ? applicationData.sellerAllotmentValue * 0.8
                  : applicationData.sellerAllotmentValue > 9375000
                  ? applicationData.sellerAllotmentValue * 0.75
                  : 0;
            }

            let AtsMaxLoanAmount = Math.min(
              agreementSellValue * 0.9,
              agreementSellValue - depositAsPerATS
            );

            MaxDisburstAmount = Math.min(
              LoanEligibility,
              AtsMaxLoanAmount,
              maxLoanAmount
            );

            propertyDownpayment = dealValue - MaxDisburstAmount;

            PersonalLoanTenure =
              applicationData.mortgageYear >= 5
                ? 60
                : applicationData.mortgageYear * 12;
            //// find interest of personal loan ///////////////
            let maximumAdditionalLoanAmount = 0;
            if (plInterestData[0].bankName != bank.BankName) {
              PersonalLoanInterest = plInterestData[0].PlInterest;
              plBankName = plInterestData[0].bankName;
              maximumAdditionalLoanAmount = plInterestData[0].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[0].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[0].fullNameOfExtraLoan;
            } else {
              PersonalLoanInterest = plInterestData[1].PlInterest;
              plBankName = plInterestData[1].bankName;
              maximumAdditionalLoanAmount = plInterestData[1].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[1].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[1].fullNameOfExtraLoan;
            }

            BankWiseTenure = Math.min(MaximumLoanTenureBasedOnBank, Tenure);
            if (Tenure == BankWiseTenure) {
              if (
                propertyDownpayment > 0 &&
                deposit > 0 &&
                MaxDisburstAmount > 0
              ) {
                let RequiredPersoanlLoan =
                  propertyDownpayment - deposit > 0
                    ? propertyDownpayment - deposit
                    : 0;

                let possiblePL =
                  Math.min(
                    LoanEligibility - MaxDisburstAmount,
                    RequiredPersoanlLoan
                  ) > 100000
                    ? Math.min(
                        LoanEligibility - MaxDisburstAmount,
                        RequiredPersoanlLoan
                      )
                    : 0;

                if (possiblePL > maximumAdditionalLoanAmount) {
                  possiblePL = maximumAdditionalLoanAmount;
                }

                let EmiOfPossiblePL = 0;

                EmiOfPossiblePL =
                  possiblePL > 0
                    ? calculatePerLakhEMI(
                        possiblePL,
                        PersonalLoanInterest,
                        PersonalLoanTenure
                      )
                    : 0;

                let LoanAmount =
                  possiblePL < 100000 && possiblePL > 0
                    ? MaxDisburstAmount + possiblePL
                    : MaxDisburstAmount;

                if (builderDemandDueAmount > 0) {
                  LoanAmountToSeller =
                    MaxDisburstAmount - builderDemandDueAmount;
                  LoanToBuilder = builderDemandDueAmount;
                } else {
                  LoanAmountToSeller = MaxDisburstAmount;
                }
                //////////tenure fetch ///////
                BankWiseTenure = Math.min(MaximumLoanTenureBasedOnBank, Tenure);

                let HomeLoanEmi = calculatePerLakhEMI(
                  LoanAmount,
                  bank[creditScore],
                  BankWiseTenure
                );

                // console.log("first", possiblePL)
                if (HomeLoanEmi + EmiOfPossiblePL > MaxEMI) {
                  EmiOfPossiblePL = MaxEMI - HomeLoanEmi;

                  possiblePL = calculateLoanAmount(
                    EmiOfPossiblePL,
                    PersonalLoanInterest,
                    PersonalLoanTenure
                  );
                }
                // console.log("possiblePl", possiblePL)

                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,

                  InterestRate: bank[creditScore],
                  LoanTenure: BankWiseTenure,
                  processingFeeOfHomeLoan:
                    bank[
                      `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                    ],
                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  LoanTenureInYearsandmonths:
                    convertMonthsToYearsAndMonths(BankWiseTenure),
                  SanctionAmount: LoanAmount,
                  HomeLoanEmi,
                  HomeLoanAmount: LoanAmount,
                  PropertyValue: Math.round(applicationData.dealValue),
                  RequiredDownpayment: Math.round(propertyDownpayment),
                  Deposit: deposit,
                  TotalEMI: Math.round(HomeLoanEmi + EmiOfPossiblePL),
                  LoanToSeller: LoanAmountToSeller,
                  LoanToBuilder: LoanToBuilder,
                  TotalPayble: Math.round(
                    HomeLoanEmi * BankWiseTenure +
                      EmiOfPossiblePL * PersonalLoanTenure
                  ),
                  PersonalLoanDetails: {
                    RequiredPersoanlLoan,
                    PersonalLoanTenure,
                    plBankName,
                    PersonalLoanInterest,
                    fullNameOfExtraLoan,
                    shortNameOfExtraLoan,
                    possiblePL,
                    EmiOfPossiblePL,
                  },
                });
              } else {
                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,

                  InterestRate: bank[creditScore],
                  LoanTenure: BankWiseTenure,
                  LoanTenureInYearsandmonths:
                    convertMonthsToYearsAndMonths(BankWiseTenure),
                  SanctionAmount: Math.round(0),
                  LoanEligibility: Math.round(0),
                  HomeLoanEmi: 0,
                  HomeLoanAmount: 0,
                  PropertyValue: 0,
                  RequiredDownpayment: 0,
                  Deposit: 0,
                  TotalEMI: 0,
                  TotalPayble: 0,
                  PersonalLoanDetails: {
                    RequiredPersoanlLoan: 0,
                    PersonalLoanTenure: 0,
                    PersonalLoanInterest: 0,
                    possiblePL: 0,
                    EmiOfPossiblePL: 0,
                  },
                });
              }
            }
          }
        })
      );
    })
  );
  return { BankCardData, TenureOptions, applicantsEligibilityData };
}

async function BalanceTransferWithTopUp(applicationData) {
  let data = await EligibilityCalculator(applicationData);
  let creditScore = data.creditScore;

  let topUpcreditScore = await TopUpcreditScore(applicationData);
  let LapCreditScore = await LAPcreditScore(applicationData);

  let TenureOptions = data.TenureOptions;
  let FilteredByTenure = [];
  if (applicationData.purchasedFrom == "Builder") {
    FilteredByTenure = data.BankCardData.filter((bank) =>
      applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
    ).sort(
      (a, b) =>
        applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
        applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
    );
  } else if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    FilteredByTenure = data.BankCardData.filter((bank) =>
      allbank.includes(bank.BankName)
    ).sort((a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName));
  } else {
    FilteredByTenure = data.BankCardData;
  }

  LoanEligibility = 0;
  Tenure = 0;
  FOIR = [];
  PropertyValue = 0;
  Downpayment = 0;
  BankCardData = [];
  let BankWiseTenure = 0;
  let MaxEMI = 0;

  await Promise.all(
    FilteredByTenure?.map(async (filteredbank, i) => {
      await Promise.all(
        banks.map(async (bank, i) => {
          if (bank.BankName == filteredbank.BankName) {
            LoanEligibility = filteredbank.LoanEligibility;
            Tenure = applicationData.mortgageYear * 12;
            let MaximumLoanTenureBasedOnBank = filteredbank.LoanTenure;
            MaxEMI = filteredbank.LoanEMI;
            PropertyValue = filteredbank.PropertyValue;
            Downpayment = filteredbank.Downpayment;

            let requiredLoanAmount = 0;

            let maxLoanAmount =
              applicationData.propCost <= 3333333 &&
              applicationData.propCost > 0
                ? Math.round(applicationData.propCost * 0.9)
                : applicationData.propCost > 3333333 &&
                  applicationData.propCost <= 9375000
                ? Math.round(applicationData.propCost * 0.8)
                : applicationData.propCost > 9375000
                ? Math.round(applicationData.propCost * 0.75)
                : 0;

            BankWiseTenure = Math.min(MaximumLoanTenureBasedOnBank, Tenure);
            if (Tenure == BankWiseTenure) {
              if (applicationData.LoanType != "Top-up Only") {
                // BT and BT+ TopUp Case

                if (applicationData.topUpAmount > 0) {
                  // BT + Top UP in Registry Done Case
                  requiredLoanAmount =
                    applicationData.topUpAmount +
                    applicationData.principalOutstanding;
                  applicationData.demandPendingAmount = 0;
                } else if (
                  applicationData.demandPendingAmount > 0 &&
                  applicationData?.disbursedmentFuture == "Yes"
                ) {
                  // BT when Registry Not Done
                  requiredLoanAmount =
                    applicationData.demandPendingAmount +
                    applicationData.principalOutstanding;
                  applicationData.topUpAmount = 0;
                } else {
                  // only BT case
                  requiredLoanAmount = applicationData.principalOutstanding;
                }
              } else {
                // TOP UP Only case

                requiredLoanAmount = applicationData.topUpAmount;
              }

              let MaxDisburstAmount = 0;
              if (applicationData.topUpAmount > 0) {
                // two cases: BT with TopUP  or  Only TopUp
                let TopUpTenure = 0;
                if (
                  applicationData.LoanType == "Balance Transfer With Top-up" ||
                  applicationData.LoanType == "Balance Transfer Only"
                ) {
                  TopUpTenure = applicationData.topUpTenure;
                } else if (applicationData.LoanType == "Top-up Only") {
                  TopUpTenure = applicationData.mortgageYear;
                }

                if (bank.BankName == "State Bank of India") {
                  if (TopUpTenure == "maxTopUpTenure") {
                    TopUpTenure = BankWiseTenure / 12;
                  }
                } else {
                  if (TopUpTenure == "maxTopUpTenure") {
                    TopUpTenure = 15;
                  }
                }

                if (applicationData.LoanType == "Top-up Only") {
                  // Let's first handle Top Only case

                  maxLoanAmount = Math.round(applicationData.propCost * 0.75);

                  if (
                    LoanEligibility - applicationData.principalOutstanding >
                    0
                  ) {
                    MaxDisburstAmount = Math.min(
                      maxLoanAmount,
                      LoanEligibility - applicationData.principalOutstanding,
                      requiredLoanAmount
                    );
                  } else {
                    MaxDisburstAmount = 0;
                  }

                  let possibleTopUp = MaxDisburstAmount;

                  let extraAmount = 0; // this amount is considered as LAP
                  if (
                    possibleTopUp >= 10000000 &&
                    bank.BankName == "HDFC Bank"
                  ) {
                    extraAmount = possibleTopUp - 10000000;
                  } else if (
                    possibleTopUp < 10000000 &&
                    bank.BankName == "HDFC Bank"
                  ) {
                    extraAmount = 0;
                  } else {
                    if (possibleTopUp > applicationData.principalOutstanding) {
                      extraAmount =
                        possibleTopUp - applicationData.principalOutstanding;
                    } else {
                      extraAmount = 0;
                    }
                  }

                  let EmiOfTopUp = calculatePerLakhEMI(
                    possibleTopUp - extraAmount,
                    bank[topUpcreditScore],
                    BankWiseTenure // we have assigned mortgage year as top up tenure
                  );
                  let EmiOfExtraAmount = calculatePerLakhEMI(
                    extraAmount,
                    bank[LapCreditScore],
                    BankWiseTenure // we have assigned mortgage year as top up tenure
                  );
                  let EmiOfPrincipalOutstanding = 0;
                  let principalOutstandingValue = 0;
                  if (bank.BankName != applicationData.selectSingleBank) {
                    principalOutstandingValue =
                      applicationData.principalOutstanding;
                    EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                      applicationData.principalOutstanding,
                      bank[creditScore],
                      applicationData.remainingTenure
                    );

                    if (
                      EmiOfTopUp +
                        EmiOfExtraAmount +
                        EmiOfPrincipalOutstanding >
                      MaxEMI
                    ) {
                      if (EmiOfTopUp + EmiOfPrincipalOutstanding > MaxEMI) {
                        EmiOfTopUp = MaxEMI - EmiOfPrincipalOutstanding;
                        if (EmiOfTopUp > 800) {
                          possibleTopUp = calculateLoanAmount(
                            EmiOfTopUp,
                            bank[topUpcreditScore],
                            TopUpTenure * 12
                          );

                          MaxDisburstAmount =
                            applicationData.principalOutstanding +
                            possibleTopUp;
                        }
                        extraAmount = 0;
                        EmiOfExtraAmount = 0;
                      } else {
                        EmiOfExtraAmount =
                          MaxEMI - (EmiOfPrincipalOutstanding + EmiOfTopUp);
                        if (EmiOfExtraAmount > 800) {
                          extraAmount = calculateLoanAmount(
                            EmiOfExtraAmount,
                            bank[LapCreditScore],
                            TopUpTenure * 12
                          );

                          MaxDisburstAmount =
                            applicationData.principalOutstanding +
                            possibleTopUp +
                            extraAmount;
                        }
                      }
                    }
                  }

                  if (
                    LoanEligibility - applicationData.principalOutstanding >
                    0
                  ) {
                    BankCardData.push({
                      BankName: bank.BankName,
                      Classification: bank.Classification,
                      BankLogo: bank.URL,
                      ATSFactor,
                      InterestRate: bank[creditScore],
                      processingFeeOfHomeLoan:
                        bank[
                          `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                        ],
                      technicalFee: bank[`Technical Fees`],
                      legalFee: bank[`Legal Fees`],
                      LoanTenure: BankWiseTenure,
                      LoanTenureInYearsandmonths:
                        convertMonthsToYearsAndMonths(BankWiseTenure),
                      SanctionAmount: Math.round(
                        possibleTopUp + principalOutstandingValue
                      ),
                      LoanEligibility: Math.round(possibleTopUp),
                      principalOutstanding:
                        applicationData.principalOutstanding,
                      PropertyValue: Math.round(applicationData.propCost),
                      TotalEMI: Math.round(
                        EmiOfTopUp +
                          EmiOfExtraAmount +
                          EmiOfPrincipalOutstanding
                      ),
                      EmiOfTopUp,
                      EmiOfExtraAmount,
                      EmiOfPrincipalOutstanding,
                      remaningTenure: applicationData.remainingTenure,
                      TotalPayble: Math.round(
                        (EmiOfTopUp + EmiOfExtraAmount) * BankWiseTenure
                      ),
                      TopUpDetails: {
                        processingFeeOfTopUp: bank[`Processing Fee-Top up`],
                        processingFeeOfLAP: bank[`Processing Fee-LAP`],
                        TopUpAmount: Math.round(possibleTopUp - extraAmount),
                        TopUpEmi: Math.round(EmiOfTopUp),
                        TopUpInterst: bank[topUpcreditScore],
                        LapAmount: Math.round(extraAmount),
                        LapEMI: Math.round(EmiOfExtraAmount),
                        LAPInterest: bank[LapCreditScore],
                        TopUpTenure: BankWiseTenure,
                      },
                    });
                  } else {
                    BankCardData.push({
                      BankName: bank.BankName,
                      Classification: bank.Classification,
                      BankLogo: bank.URL,
                      ATSFactor,
                      InterestRate: bank[creditScore],
                      LoanTenure: BankWiseTenure,
                      LoanTenureInYearsandmonths:
                        convertMonthsToYearsAndMonths(BankWiseTenure),
                      SanctionAmount: 0,
                      LoanEligibility: 0,
                      principalOutstanding: 0,
                      PropertyValue: Math.round(applicationData.propCost),
                      TotalEMI: 0,
                      ExistingEmi: 0,
                      EmiOfPrincipalOutstanding: 0,
                      EmiOfTopUp: 0,
                      TotalPayble: 0,
                      TotalExistingPayble: 0,
                      TopUpDetails: {
                        TopUpAmount: 0,
                        TopUpEmi: 0,
                        TopUpInterst: 0,
                        TopUpTenure: 0,
                      },
                    });
                  }
                } else {
                  // BT with Top Up Case

                  MaxDisburstAmount = 0;
                  MaxDisburstAmount = Math.min(
                    maxLoanAmount,
                    LoanEligibility,
                    requiredLoanAmount
                  );
                  // console.log(LoanEligibility, bank.BankName)
                  let possibleTopUp = 0;
                  let amountOfTopUp = 0;
                  let extraAmount = 0;
                  let EmiOfTopUp = 0;
                  let EmiOfExtraAmount = 0;
                  if (
                    MaxDisburstAmount - applicationData.principalOutstanding >=
                    0
                  ) {
                    // when Top UP is Possible
                    // console.log("first condition")
                    if (
                      MaxDisburstAmount - applicationData.principalOutstanding >
                      applicationData.principalOutstanding
                    ) {
                      // When top Up is more than Principal Outstanding Amount
                      // it will be on LAP rate
                      // console.log("moimi ", MaxEMI)
                      possibleTopUp =
                        MaxDisburstAmount -
                        applicationData.principalOutstanding;
                      if (
                        possibleTopUp >= 10000000 &&
                        bank.BankName == "HDFC Bank"
                      ) {
                        extraAmount = possibleTopUp - 10000000;
                        amountOfTopUp = 10000000;
                      } else if (
                        possibleTopUp < 10000000 &&
                        bank.BankName == "HDFC Bank"
                      ) {
                        extraAmount = 0;
                        amountOfTopUp = possibleTopUp;
                      } else {
                        amountOfTopUp = applicationData.principalOutstanding;
                        extraAmount =
                          MaxDisburstAmount -
                          applicationData.principalOutstanding -
                          applicationData.principalOutstanding;
                      }

                      // dDnt chnage the above logic. this extra amount is applied on the top up amount which is beyond the principal Outstanding Amount.

                      EmiOfTopUp = calculatePerLakhEMI(
                        amountOfTopUp,
                        bank[topUpcreditScore],
                        TopUpTenure * 12
                      );

                      EmiOfExtraAmount = calculatePerLakhEMI(
                        extraAmount,
                        bank[LapCreditScore],
                        TopUpTenure * 12
                      );
                    } else {
                      // on TopUp rate

                      extraAmount = 0;
                      EmiOfExtraAmount = 0;
                      if (
                        MaxDisburstAmount ==
                        applicationData.principalOutstanding
                      ) {
                        EmiOfTopUp = 0;
                        amountOfTopUp = 0;
                      } else {
                        amountOfTopUp =
                          MaxDisburstAmount -
                          applicationData.principalOutstanding;
                        EmiOfTopUp = calculatePerLakhEMI(
                          MaxDisburstAmount -
                            applicationData.principalOutstanding,
                          bank[topUpcreditScore],
                          TopUpTenure * 12
                        );
                      }
                    }
                    let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                      applicationData.principalOutstanding,
                      bank[creditScore],
                      BankWiseTenure
                    );

                    if (
                      EmiOfTopUp +
                        EmiOfExtraAmount +
                        EmiOfPrincipalOutstanding >
                      MaxEMI
                    ) {
                      if (EmiOfTopUp + EmiOfPrincipalOutstanding > MaxEMI) {
                        // console.log(MaxEMI, bank.BankName, "true for max")
                        EmiOfTopUp = MaxEMI - EmiOfPrincipalOutstanding;
                        if (EmiOfTopUp > 800) {
                          amountOfTopUp = calculateLoanAmount(
                            EmiOfTopUp,
                            bank[topUpcreditScore],
                            TopUpTenure * 12
                          );

                          MaxDisburstAmount =
                            applicationData.principalOutstanding +
                            amountOfTopUp;
                        }
                        EmiOfExtraAmount = 0;
                        extraAmount = 0;
                      } else {
                        EmiOfExtraAmount =
                          MaxEMI - (EmiOfPrincipalOutstanding + EmiOfTopUp);
                        if (EmiOfExtraAmount > 800) {
                          extraAmount = calculateLoanAmount(
                            EmiOfExtraAmount,
                            bank[LapCreditScore],
                            TopUpTenure * 12
                          );

                          MaxDisburstAmount =
                            applicationData.principalOutstanding +
                            amountOfTopUp +
                            extraAmount;
                        }
                      }
                    }

                    BankCardData.push({
                      BankName: bank.BankName,
                      Classification: bank.Classification,
                      BankLogo: bank.URL,
                      ATSFactor,
                      InterestRate: bank[creditScore],
                      LoanTenure: BankWiseTenure,
                      processingFeeOfHomeLoan:
                        bank[
                          `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                        ],
                      technicalFee: bank[`Technical Fees`],
                      legalFee: bank[`Legal Fees`],
                      LoanTenureInYearsandmonths:
                        await convertMonthsToYearsAndMonths(BankWiseTenure),
                      SanctionAmount: Math.round(MaxDisburstAmount),
                      LoanEligibility: Math.round(MaxDisburstAmount),
                      principalOutstanding:
                        applicationData.principalOutstanding,
                      PropertyValue: Math.round(applicationData.propCost),
                      TotalEMI: Math.round(
                        EmiOfPrincipalOutstanding +
                          EmiOfTopUp +
                          EmiOfExtraAmount
                      ),
                      EmiOfTopUp,
                      EmiOfExtraAmount,
                      EmiOfPrincipalOutstanding,
                      TotalPayble: Math.round(
                        (EmiOfPrincipalOutstanding +
                          EmiOfTopUp +
                          EmiOfExtraAmount) *
                          BankWiseTenure
                      ),
                      TopUpDetails: {
                        processingFeeOfTopUp: bank[`Processing Fee-Top up`],
                        processingFeeOfLAP: bank[`Processing Fee-LAP`],
                        TopUpAmount: Math.round(amountOfTopUp),
                        TopUpEmi: Math.round(EmiOfTopUp),
                        TopUpInterst: bank[topUpcreditScore],
                        LapAmount: Math.round(extraAmount),
                        LapEMI: Math.round(EmiOfExtraAmount),
                        LAPInterest: bank[LapCreditScore],
                        TopUpTenure: TopUpTenure,
                      },
                    });
                  } else {
                    //  No Card
                    BankCardData.push({
                      BankName: bank.BankName,
                      Classification: bank.Classification,
                      BankLogo: bank.URL,
                      ATSFactor,
                      InterestRate: bank[creditScore],
                      LoanTenure: BankWiseTenure,
                      LoanTenureInYearsandmonths:
                        convertMonthsToYearsAndMonths(BankWiseTenure),
                      SanctionAmount: 0,
                      LoanEligibility: 0,
                      principalOutstanding: 0,
                      PropertyValue: Math.round(applicationData.propCost),
                      TotalEMI: 0,
                      ExistingEmi: 0,
                      EmiOfPrincipalOutstanding: 0,
                      EmiOfTopUp: 0,
                      TotalPayble: 0,
                      TotalExistingPayble: 0,
                      TopUpDetails: {
                        TopUpAmount: 0,
                        TopUpEmi: 0,
                        TopUpInterst: 0,
                        TopUpTenure: 0,
                      },
                    });
                  }
                }
              } else if (applicationData.demandPendingAmount > 0) {
                MaxDisburstAmount = 0;
                MaxDisburstAmount = Math.round(
                  Math.min(maxLoanAmount, LoanEligibility, requiredLoanAmount)
                );

                let LoanEMI = calculatePerLakhEMI(
                  MaxDisburstAmount,
                  bank[creditScore],
                  BankWiseTenure
                );

                let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                  applicationData.principalOutstanding,
                  bank[creditScore],
                  BankWiseTenure
                );

                let EmiOfdemandPendingAmount = calculatePerLakhEMI(
                  applicationData.demandPendingAmount,
                  bank[creditScore],
                  BankWiseTenure
                );
                if (
                  LoanEMI >=
                  EmiOfPrincipalOutstanding + EmiOfdemandPendingAmount
                ) {
                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    LoanTenure: BankWiseTenure,
                    LoanTenureInYearsandmonths:
                      convertMonthsToYearsAndMonths(BankWiseTenure),
                    SanctionAmount: Math.round(
                      applicationData.principalOutstanding +
                        applicationData.demandPendingAmount
                    ),
                    LoanEligibility: Math.round(
                      applicationData.principalOutstanding +
                        applicationData.demandPendingAmount
                    ),
                    principalOutstanding: applicationData.principalOutstanding,
                    PropertyValue: Math.round(applicationData.propCost),
                    TotalEMI: Math.round(
                      EmiOfPrincipalOutstanding + EmiOfdemandPendingAmount
                    ),
                    EmiOfPrincipalOutstanding,
                    EmiOfdemandPendingAmount,

                    TotalPayble: Math.round(
                      (EmiOfPrincipalOutstanding + EmiOfdemandPendingAmount) *
                        BankWiseTenure
                    ),
                    PendingDemand: {
                      demandPendingAmount: applicationData.demandPendingAmount,
                      EmiOfdemandPendingAmount,
                      PossibleDemand: applicationData.demandPendingAmount,
                    },
                  });
                } else {
                  if (LoanEMI >= EmiOfPrincipalOutstanding) {
                    let PossibleDemand =
                      MaxDisburstAmount - applicationData.principalOutstanding;

                    EmiOfdemandPendingAmount = calculatePerLakhEMI(
                      PossibleDemand,
                      bank[creditScore],
                      BankWiseTenure
                    );
                    BankCardData.push({
                      BankName: bank.BankName,
                      Classification: bank.Classification,
                      BankLogo: bank.URL,
                      ATSFactor,
                      InterestRate: bank[creditScore],
                      LoanTenure: BankWiseTenure,
                      LoanTenureInYearsandmonths:
                        convertMonthsToYearsAndMonths(BankWiseTenure),
                      SanctionAmount: Math.round(
                        applicationData.principalOutstanding + PossibleDemand
                      ),
                      LoanEligibility: Math.round(
                        applicationData.principalOutstanding + PossibleDemand
                      ),
                      principalOutstanding:
                        applicationData.principalOutstanding,
                      PropertyValue: Math.round(applicationData.propCost),
                      TotalEMI: Math.round(
                        EmiOfPrincipalOutstanding + EmiOfdemandPendingAmount
                      ),
                      EmiOfPrincipalOutstanding,
                      EmiOfdemandPendingAmount,
                      TotalPayble: Math.round(
                        (EmiOfPrincipalOutstanding + EmiOfdemandPendingAmount) *
                          BankWiseTenure
                      ),

                      PendingDemand: {
                        demandPendingAmount:
                          applicationData.demandPendingAmount,
                        EmiOfdemandPendingAmount,
                        PossibleDemand: PossibleDemand,
                      },
                    });
                  } else {
                    //check
                    EmiOfPrincipalOutstanding = LoanEMI;
                    let PossibleDemand = 0;

                    EmiOfdemandPendingAmount = 0;

                    BankCardData.push({
                      BankName: bank.BankName,
                      Classification: bank.Classification,
                      BankLogo: bank.URL,
                      ATSFactor,
                      InterestRate: bank[creditScore],
                      processingFeeOfHomeLoan:
                        bank[
                          `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                        ],
                      technicalFee: bank[`Technical Fees`],
                      legalFee: bank[`Legal Fees`],
                      LoanTenure: BankWiseTenure,
                      LoanTenureInYearsandmonths:
                        convertMonthsToYearsAndMonths(BankWiseTenure),
                      SanctionAmount: Math.round(MaxDisburstAmount),
                      LoanEligibility: Math.round(MaxDisburstAmount),
                      principalOutstanding: MaxDisburstAmount,
                      PropertyValue: Math.round(applicationData.propCost),
                      TotalEMI: Math.round(LoanEMI),
                      ExistingEmi: Math.round(ExistingEmi),
                      TotalPayble: Math.round(
                        (EmiOfPrincipalOutstanding + EmiOfdemandPendingAmount) *
                          BankWiseTenure
                      ),

                      PendingDemand: {
                        demandPendingAmount:
                          applicationData.demandPendingAmount,
                        EmiOfdemandPendingAmount,
                        PossibleDemand: PossibleDemand,
                      },
                    });
                  }
                }
              } else {
                MaxDisburstAmount = Math.min(
                  maxLoanAmount,
                  LoanEligibility,
                  requiredLoanAmount
                );
                if (MaxDisburstAmount >= applicationData.principalOutstanding) {
                  let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                    applicationData.principalOutstanding,
                    bank[creditScore],
                    BankWiseTenure
                  );

                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    processingFeeOfHomeLoan:
                      bank[
                        `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                      ],
                    technicalFee: bank[`Technical Fees`],
                    legalFee: bank[`Legal Fees`],
                    LoanTenure: BankWiseTenure,
                    LoanTenureInYearsandmonths:
                      convertMonthsToYearsAndMonths(BankWiseTenure),
                    SanctionAmount: Math.round(MaxDisburstAmount),
                    LoanEligibility: Math.round(MaxDisburstAmount),
                    principalOutstanding: applicationData.principalOutstanding,
                    PropertyValue: Math.round(applicationData.propCost),
                    TotalEMI: Math.round(EmiOfPrincipalOutstanding),

                    TotalPayble: Math.round(
                      EmiOfPrincipalOutstanding * BankWiseTenure
                    ),
                  });
                } else {
                  let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                    MaxDisburstAmount,
                    bank[creditScore],
                    BankWiseTenure
                  );

                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    processingFeeOfHomeLoan:
                      bank[
                        `Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)`
                      ],
                    technicalFee: bank[`Technical Fees`],
                    legalFee: bank[`Legal Fees`],
                    LoanTenure: BankWiseTenure,
                    LoanTenureInYearsandmonths:
                      convertMonthsToYearsAndMonths(BankWiseTenure),
                    SanctionAmount: Math.round(MaxDisburstAmount),
                    LoanEligibility: Math.round(MaxDisburstAmount),
                    principalOutstanding: applicationData.principalOutstanding,
                    PropertyValue: Math.round(applicationData.propCost),
                    TotalEMI: Math.round(EmiOfPrincipalOutstanding),

                    TotalPayble: Math.round(
                      EmiOfPrincipalOutstanding * BankWiseTenure
                    ),
                  });
                }
              }
            }
          }
        })
      );
    })
  );

  return { BankCardData, TenureOptions };
}

async function LapBalanceTransferWithTopUp(applicationData) {
  let data = await EligibilityCalculator(applicationData);
  let topUpcreditScore = await TopUpcreditScore(applicationData);
  let creditScore = data.creditScore;
  let TenureOptions = data.TenureOptions;
  let FilteredByTenure = [];
  if (applicationData.purchasedFrom == "Builder") {
    FilteredByTenure = data.BankCardData.filter((bank) =>
      applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
    ).sort(
      (a, b) =>
        applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
        applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
    );
  } else if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    FilteredByTenure = data.BankCardData.filter((bank) =>
      allbank.includes(bank.BankName)
    ).sort((a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName));
  } else {
    FilteredByTenure = data.BankCardData;
  }

  LoanEligibility = 0;
  Tenure = 0;
  FOIR = [];
  PropertyValue = 0;
  Downpayment = 0;
  BankCardData = [];
  let requiredLoanAmount = 0;
  let MaxDisburstAmount;
  let EmiOfTopUp = 0;
  let MaxEMI = 0;

  await Promise.all(
    FilteredByTenure?.map(async (filteredbank, i) => {
      await Promise.all(
        banks.map(async (bank, i) => {
          if (bank.BankName == filteredbank.BankName) {
            LoanEligibility = filteredbank.LoanEligibility;

            Tenure = applicationData.mortgageYear;
            MaxEMI = filteredbank.LoanEMI;
            PropertyValue = filteredbank.PropertyValue;
            Downpayment = filteredbank.Downpayment;

            requiredLoanAmount = 0;

            EmiOfTopUp = 0;

            let amountOfTopUp = 0;
            if (applicationData.LoanType != "Top-up Only") {
              let MaxDisburstAmount = 0;
              if (applicationData.topUpAmount > 0) {
                amountOfTopUp = applicationData.topUpAmount;
                // LAP - bt with topup
                requiredLoanAmount =
                  applicationData.topUpAmount +
                  applicationData.principalOutstanding;

                if (applicationData.propCost) {
                  MaxDisburstAmount = Math.min(
                    applicationData.propCost * applicationData.LAPLTV,
                    LoanEligibility,
                    requiredLoanAmount
                  );
                }
                if (
                  amountOfTopUp >
                  MaxDisburstAmount - applicationData.principalOutstanding
                ) {
                  amountOfTopUp = Math.round(
                    MaxDisburstAmount - applicationData.principalOutstanding
                  );
                } else {
                  amountOfTopUp = applicationData.topUpAmount;
                }
                let LoanEMI = calculatePerLakhEMI(
                  applicationData.principalOutstanding,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );
                let EmiOfTopUp = calculatePerLakhEMI(
                  amountOfTopUp,
                  bank[topUpcreditScore],
                  applicationData.mortgageYear * 12
                );

                if (EmiOfTopUp + LoanEMI > MaxEMI) {
                  EmiOfTopUp = MaxEMI - LoanEMI;
                  if (EmiOfTopUp > 800) {
                    amountOfTopUp = calculateLoanAmount(
                      EmiOfTopUp,
                      bank[topUpcreditScore],
                      applicationData.mortgageYear * 12
                    );

                    MaxDisburstAmount =
                      applicationData.principalOutstanding + amountOfTopUp;
                  }
                }

                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                    applicationData.mortgageYear * 12
                  ),
                  SanctionAmount: Math.round(MaxDisburstAmount),
                  LoanEligibility: Math.round(MaxDisburstAmount),
                  principalOutstanding: applicationData.principalOutstanding,
                  processingFee: bank["Processing Fee-LAP"],
                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],

                  PropertyValue: Math.round(applicationData.propCost),
                  TotalEMI: Math.round(LoanEMI + EmiOfTopUp),
                  ExistingEmi: Math.round(applicationData.currentEMIs),
                  EmiOfPrincipalOutstanding: Math.round(LoanEMI),
                  TotalPayble: Math.round(
                    LoanEMI * (applicationData.mortgageYear * 12)
                  ),
                  TotalExistingPayble: Math.round(
                    applicationData.currentEMIs *
                      applicationData.remainingTenure
                  ),
                  TopUpDetails: {
                    processingFeeOfTopUp: bank["Processing Fee-Top up"],
                    TopUpAmount: amountOfTopUp,
                    TopUpEmi: EmiOfTopUp,
                    TopUpInterst: bank[topUpcreditScore],
                    TopUpTenure: applicationData.mortgageYear,
                  },
                });
              } else {
                requiredLoanAmount = applicationData.principalOutstanding;

                let MaxDisburstAmount = 0;
                if (applicationData.propCost && applicationData.propCost > 0) {
                  MaxDisburstAmount = Math.min(
                    applicationData.propCost * applicationData.LAPLTV,
                    LoanEligibility,
                    requiredLoanAmount
                  );
                }
                let LoanEMI = calculatePerLakhEMI(
                  MaxDisburstAmount,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );
                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths:
                    await convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                  SanctionAmount: Math.round(MaxDisburstAmount),
                  LoanEligibility: Math.round(MaxDisburstAmount),
                  principalOutstanding: applicationData.principalOutstanding,
                  processingFee: bank["Processing Fee-LAP"],
                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],

                  PropertyValue: Math.round(applicationData.propCost),
                  TotalEMI: Math.round(LoanEMI + EmiOfTopUp),
                  ExistingEmi: Math.round(applicationData.currentEMIs),
                  EmiOfPrincipalOutstanding: Math.round(LoanEMI),
                  TotalPayble: Math.round(
                    LoanEMI * (applicationData.mortgageYear * 12)
                  ),
                  TotalExistingPayble: Math.round(
                    applicationData.currentEMIs *
                      applicationData.remainingTenure
                  ),
                  TopUpDetails: {
                    processingFeeOfTopUp: bank["Processing Fee-Top up"],
                    TopUpAmount: amountOfTopUp,
                    TopUpEmi: EmiOfTopUp,
                    TopUpInterst: bank[creditScore],
                    TopUpTenure: applicationData.mortgageYear,
                  },
                });
              }
            } else if (applicationData.LoanType == "Top-up Only") {
              let MaxDisburstAmount = 0;
              amountOfTopUp = applicationData.topUpAmount;
              if (bank.BankName == applicationData.banksName) {
                requiredLoanAmount = applicationData.topUpAmount;
                if (applicationData.propCost) {
                  MaxDisburstAmount = Math.min(
                    applicationData.propCost * applicationData.LAPLTV,
                    LoanEligibility,
                    requiredLoanAmount
                  );
                }

                if (amountOfTopUp > MaxDisburstAmount) {
                  amountOfTopUp = Math.round(MaxDisburstAmount);
                }
              } else {
                requiredLoanAmount =
                  applicationData.topUpAmount +
                  applicationData.principalOutstanding;
                if (applicationData.propCost) {
                  MaxDisburstAmount = Math.min(
                    applicationData.propCost * applicationData.LAPLTV,
                    LoanEligibility,
                    requiredLoanAmount
                  );
                }
                if (
                  amountOfTopUp >
                  MaxDisburstAmount - applicationData.principalOutstanding
                ) {
                  amountOfTopUp = Math.round(
                    MaxDisburstAmount - applicationData.principalOutstanding
                  );
                }
              }

              let EmiOfTopUp = calculatePerLakhEMI(
                amountOfTopUp,
                bank[topUpcreditScore],
                applicationData.mortgageYear * 12
              );
              let EmiOfPrincipalOutstanding = 0;

              if (bank.BankName != applicationData.banksName) {
                EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                  applicationData.principalOutstanding,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );

                if (EmiOfTopUp + EmiOfPrincipalOutstanding > MaxEMI) {
                  EmiOfTopUp = MaxEMI - EmiOfPrincipalOutstanding;
                  if (EmiOfTopUp > 800) {
                    amountOfTopUp = calculateLoanAmount(
                      EmiOfTopUp,
                      bank[topUpcreditScore],
                      applicationData.mortgageYear * 12
                    );

                    MaxDisburstAmount =
                      applicationData.principalOutstanding + amountOfTopUp;
                  }
                }
              }

              BankCardData.push({
                BankName: bank.BankName,
                Classification: bank.Classification,
                BankLogo: bank.URL,
                ATSFactor,
                InterestRate: bank[creditScore],
                LoanTenure: applicationData.mortgageYear * 12,
                LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                  applicationData.mortgageYear * 12
                ),
                SanctionAmount: Math.round(MaxDisburstAmount),
                LoanEligibility: Math.round(MaxDisburstAmount),
                principalOutstanding: applicationData.principalOutstanding,
                processingFee: bank["Processing Fee-LAP"],
                technicalFee: bank[`Technical Fees`],
                legalFee: bank[`Legal Fees`],

                PropertyValue: Math.round(applicationData.propCost),
                TotalEMI: Math.round(EmiOfPrincipalOutstanding + EmiOfTopUp),
                ExistingEmi: Math.round(applicationData.currentEMIs),
                EmiOfPrincipalOutstanding: Math.round(
                  EmiOfPrincipalOutstanding
                ),
                TotalPayble: Math.round(
                  EmiOfPrincipalOutstanding *
                    (applicationData.mortgageYear * 12)
                ),
                TotalExistingPayble: Math.round(
                  applicationData.currentEMIs * applicationData.remainingTenure
                ),
                TopUpDetails: {
                  processingFeeOfTopUp: bank["Processing Fee-Top up"],
                  TopUpAmount: amountOfTopUp,
                  TopUpEmi: EmiOfTopUp,
                  TopUpInterst: bank[topUpcreditScore],
                  TopUpTenure: applicationData.mortgageYear,
                },
              });
            }
          }
        })
      );
    })
  );

  return { BankCardData, TenureOptions };
}

async function plotLoan(applicationData) {
  let data = await EligibilityCalculator(applicationData);
  let creditScore = data.creditScore;
  let plInterestData = [];
  plInterestData = await findPersonalLoanInterest(applicationData);
  let plBankName = "";
  let fullNameOfExtraLoan = "";
  let shortNameOfExtraLoan = "";
  // console.log(plBankName,"plot")
  let TenureOptions = data.TenureOptions;

  LoanEligibility = 0;
  Downpayment = 0;
  BankCardData = [];
  ATSFactor = 0.8;
  let allEligibleBank = [];
  if (
    applicationData.purchasedFrom == "Builder" &&
    applicationData.purchaseType == "Direct Sale"
  ) {
    allEligibleBank = data.BankCardData.filter((bank) =>
      applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
    ).sort(
      (a, b) =>
        applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
        applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
    );
  } else if (
    applicationData.purchaseType == "Resale" &&
    applicationData.ifSellerOnLoan == "Yes"
  ) {
    if (applicationData.ifSellerOnLoan == "Yes") {
      allEligibleBank = data.BankCardData.filter((bank) =>
        applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
      ).sort(
        (a, b) =>
          applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
          applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
      );
    } else if (
      applicationData.ifSellerOnLoan == "No" &&
      (applicationData.asPerMap == "No" ||
        applicationData.approvedByAuthority == "No")
    ) {
      let allbank = banks.map((bank) => {
        if (bank.Classification == "NBFC") {
          return bank.BankName;
        }
      });

      allEligibleBank = data.BankCardData.filter((bank) =>
        allbank.includes(bank.BankName)
      ).sort(
        (a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName)
      );
    } else {
      allEligibleBank = data.BankCardData;
    }
  } else if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    allEligibleBank = data.BankCardData.filter((bank) =>
      allbank.includes(bank.BankName)
    ).sort((a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName));
  } else {
    allEligibleBank = data.BankCardData;
  }

  let MaxEMI = 0;
  await Promise.all(
    allEligibleBank.map(async (filteredbank) => {
      await Promise.all(
        banks.map(async (bank) => {
          if (bank.BankName === filteredbank.BankName) {
            let maxLoanAmount = 0;
            LoanEligibility = filteredbank.LoanEligibility;
            MaxEMI = filteredbank.LoanEMI;
            PropertyValue = filteredbank.PropertyValue;
            Downpayment = filteredbank.Downpayment;

            if (
              (applicationData.purchaseType == "Resale" ||
                applicationData.differentATSandPV == "Yes") &&
              applicationData.LoanType != "Construction Loan Only"
            ) {
              // Calculate max loan amount based on deal value
              maxLoanAmount =
                applicationData.dealValue <= 3333333
                  ? Math.round(applicationData.dealValue * 0.9)
                  : applicationData.dealValue <= 9375000
                  ? Math.round(applicationData.dealValue * 0.8)
                  : Math.round(applicationData.dealValue * 0.75);
              if (applicationData.LoanType === "Plot + Equity Loan")
                maxLoanAmount = Math.round(applicationData.dealValue * 0.7);
            } else {
              maxLoanAmount =
                applicationData.propCost <= 3333333
                  ? Math.round(applicationData.propCost * 0.9)
                  : applicationData.propCost <= 9375000
                  ? Math.round(applicationData.propCost * 0.8)
                  : Math.round(applicationData.propCost * 0.75);
              if (
                applicationData.LoanType === "Plot + Equity Loan" ||
                applicationData.LoanType == "Plot Loan Only"
              )
                maxLoanAmount = Math.round(applicationData.propCost * 0.7);
            }
            // console.log(maxLoanAmount,"maxmkkkk", applicationData.dealValue)

            // Calculate max disbursement amount

            let MaxDisburstAmount =
              applicationData.LoanType === "Plot + Construction Loan"
                ? maxLoanAmount + applicationData.requiredExtraAmount * 0.8
                : maxLoanAmount;
            if (applicationData.LoanType === "Construction Loan Only") {
              MaxDisburstAmount = applicationData.requiredExtraAmount * 0.8;
              if (
                applicationData.runningLoan &&
                applicationData.principalOutstanding > 0
              ) {
                //console.log(LoanEligibility, "Eligmax")
                LoanEligibility =
                  LoanEligibility - applicationData.principalOutstanding;
                //console.log(LoanEligibility, applicationData.principalOutstanding, "Eligmax")
              }
            }

            MaxDisburstAmount = Math.min(MaxDisburstAmount, LoanEligibility);
            // console.log(MaxDisburstAmount,"maaa")

            let requiredLoan = 0;
            requiredLoan =
              (applicationData.purchaseType === "Resale" ||
                applicationData.differentATSandPV === "Yes") &&
              applicationData.deposit
                ? applicationData.LoanType == "Plot + Construction Loan"
                  ? applicationData.dealValue +
                    applicationData.requiredExtraAmount * 0.8 -
                    applicationData.deposit
                  : applicationData.dealValue - applicationData.deposit
                : applicationData.purchaseType == "Direct Sale" &&
                  applicationData.deposit
                ? applicationData.LoanType == "Plot + Construction Loan"
                  ? applicationData.propCost +
                    applicationData.requiredExtraAmount * 0.8 -
                    applicationData.deposit
                  : applicationData.propCost - applicationData.deposit
                : applicationData.LoanType == "Construction Loan Only"
                ? applicationData.requiredExtraAmount * 0.8
                : 0;

            // Calculate loan amounts to seller and buyer

            let LoanAmountToSeller = 0;
            let LoanToBuyer = 0;

            if (
              applicationData.depositAsPerATS &&
              applicationData.agreementSellValue
            ) {
              LoanAmountToSeller = Math.min(
                applicationData.agreementSellValue -
                  applicationData.depositAsPerATS,
                maxLoanAmount,
                applicationData.agreementSellValue * ATSFactor,
                requiredLoan,
                MaxDisburstAmount
              );
            } else if (applicationData.LoanType == "Construction Loan Only") {
              LoanAmountToSeller = 0;
            } else {
              LoanAmountToSeller = Math.min(
                maxLoanAmount,
                MaxDisburstAmount,
                requiredLoan
              );
            }

            let equityAmount =
              (applicationData.purchaseType === "Resale" ||
                applicationData.differentATSandPV === "Yes") &&
              applicationData.LoanType === "Plot + Equity Loan"
                ? applicationData.dealValue * 0.4
                : applicationData.purchaseType == "Direct Sale" &&
                  applicationData.LoanType === "Plot + Equity Loan"
                ? applicationData.propCost * 0.4
                : 0;

            LoanToBuyer =
              applicationData.LoanType === "Plot Loan Only"
                ? 0
                : applicationData.LoanType === "Plot + Equity Loan"
                ? Math.min(MaxDisburstAmount - LoanAmountToSeller, equityAmount)
                : MaxDisburstAmount - LoanAmountToSeller;
            if (applicationData.LoanType === "Construction Loan Only")
              LoanToBuyer = Math.min(
                LoanToBuyer,
                applicationData.requiredExtraAmount * 0.8
              );

            // Push bank card data

            let cardData = {
              BankName: bank.BankName,
              Classification: bank.Classification,
              BankLogo: bank.URL,
              ATSFactor,
              InterestRate: bank[creditScore],
              LoanTenure: applicationData.mortgageYear * 12,
              LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                applicationData.mortgageYear * 12
              ),
            };

            PersonalLoanTenure =
              applicationData.mortgageYear > 5
                ? 60
                : applicationData.mortgageYear * 12;
            //// find interest of personal loan ///////////////

            let maximumAdditionalLoanAmount = 0;

            if (plInterestData[0].bankName != bank.BankName) {
              PersonalLoanInterest = plInterestData[0].PlInterest;
              plBankName = plInterestData[0].bankName;
              maximumAdditionalLoanAmount = plInterestData[0].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[0].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[0].fullNameOfExtraLoan;
            } else {
              PersonalLoanInterest = plInterestData[1].PlInterest;
              plBankName = plInterestData[1].bankName;
              maximumAdditionalLoanAmount = plInterestData[1].maximumPlAmount;
              shortNameOfExtraLoan = plInterestData[1].shortNameOfExtraLoan;
              fullNameOfExtraLoan = plInterestData[1].fullNameOfExtraLoan;
            }

            // console.log("ppp", PersonalLoanInterest, plBankName)

            if (
              applicationData.LoanType !== "Construction Loan Only" &&
              filteredbank.Downpayment &&
              applicationData.deposit
            ) {
              MaxDisburstAmount = LoanAmountToSeller + LoanToBuyer;
              let HomeLoanRequired = MaxDisburstAmount;
              let EmiOfHomeLoanRequired = calculatePerLakhEMI(
                HomeLoanRequired,
                bank[creditScore],
                applicationData.mortgageYear * 12
              );

              let RequiredPersonalLoan =
                requiredLoan - MaxDisburstAmount > 0
                  ? requiredLoan - MaxDisburstAmount
                  : 0;

              let possiblePL =
                RequiredPersonalLoan > 0
                  ? Math.min(
                      RequiredPersonalLoan,
                      LoanEligibility - (LoanAmountToSeller + LoanToBuyer)
                    )
                  : 0;

              if (possiblePL > maximumAdditionalLoanAmount) {
                possiblePL = maximumAdditionalLoanAmount;
              }

              let EmiOfPossiblePL = 0;

              EmiOfPossiblePL =
                possiblePL > 0
                  ? calculatePerLakhEMI(
                      possiblePL,
                      PersonalLoanInterest,
                      PersonalLoanTenure
                    )
                  : 0;

              // console.log(LoanEligibility, MaxDisburstAmount, possiblePL ,"value")
              if (EmiOfHomeLoanRequired + EmiOfPossiblePL > MaxEMI) {
                EmiOfPossiblePL = MaxEMI - EmiOfHomeLoanRequired;

                possiblePL = calculateLoanAmount(
                  EmiOfPossiblePL,
                  PersonalLoanInterest,
                  PersonalLoanTenure
                );
              }
              //////// add to check if  EmiOfPossiblePL +EmiOfHomeLoanRequired not greater then applicable emi emis is greater than 0

              if (LoanEligibility >= MaxDisburstAmount + possiblePL) {
                cardData = {
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths:
                    await convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                  processingFee:
                    bank[
                      "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                    ],

                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  SanctionAmount: Math.round(MaxDisburstAmount),
                  HomeLoanEMI: EmiOfHomeLoanRequired,
                  HomeLoanAmount: HomeLoanRequired,
                  PropertyValue: Math.round(applicationData.propCost),
                  RequiredDownpayment: Math.round(
                    applicationData.deposit + RequiredPersonalLoan
                  ),
                  Deposit: applicationData.deposit,
                  // Downpayment: Math.round(propertyDownpayment),
                  TotalEMI: EmiOfHomeLoanRequired + EmiOfPossiblePL,

                  TotalPayble: Math.round(
                    EmiOfHomeLoanRequired * applicationData.mortgageYear * 12 +
                      EmiOfPossiblePL * PersonalLoanTenure * 12
                  ),
                  LoanToSeller: LoanAmountToSeller,
                  LoanToBuyer: LoanToBuyer,

                  PersonalLoanDetails: {
                    processingFeesOfPersonalLoan:
                      bank["Processing Fee-Personal Loan"],
                    shortDownPayment: Math.round(
                      applicationData.deposit +
                        RequiredPersonalLoan -
                        (possiblePL + applicationData.deposit)
                    ),
                    RequiredPersonalLoan,
                    plBankName,
                    fullNameOfExtraLoan,
                    shortNameOfExtraLoan,
                    PersonalLoanTenure: PersonalLoanTenure,
                    PersonalLoanInterest: PersonalLoanInterest,
                    possiblePL: possiblePL,
                    EmiOfPossiblePL: EmiOfPossiblePL,
                  },
                };

                // pushBankCardData();
                BankCardData = [...BankCardData, cardData];
              } else if (
                LoanEligibility >= MaxDisburstAmount &&
                LoanEligibility < MaxDisburstAmount + possiblePL
              ) {
                // console.log(applicationData.deposit + RequiredPersonalLoan, "condition Second")

                cardData = {
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths:
                    await convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                  processingFee:
                    bank[
                      "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                    ],

                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  SanctionAmount: Math.round(MaxDisburstAmount),
                  HomeLoanEMI: EmiOfHomeLoanRequired,
                  HomeLoanAmount: HomeLoanRequired,
                  PropertyValue: Math.round(applicationData.propCost),
                  RequiredDownpayment: Math.round(
                    applicationData.deposit + possiblePL
                  ),
                  Deposit: applicationData.deposit,
                  // Downpayment: Math.round(propertyDownpayment),
                  TotalEMI: Math.round(EmiOfHomeLoanRequired + EmiOfPossiblePL),

                  TotalPayble: Math.round(
                    EmiOfHomeLoanRequired * applicationData.mortgageYear * 12 +
                      EmiOfPossiblePL * PersonalLoanTenure * 12
                  ),
                  LoanToSeller: LoanAmountToSeller,
                  LoanToBuyer: LoanToBuyer,

                  PersonalLoanDetails: {
                    processingFeesOfPersonalLoan:
                      bank["Processing Fee-Personal Loan"],
                    shortDownPayment: Math.round(
                      applicationData.deposit +
                        RequiredPersonalLoan -
                        (possiblePL + applicationData.deposit)
                    ),
                    RequiredPersonalLoan,
                    PersonalLoanTenure: PersonalLoanTenure,
                    PersonalLoanInterest: PersonalLoanInterest,
                    fullNameOfExtraLoan,
                    shortNameOfExtraLoan,
                    plBankName,
                    possiblePL: 0,
                    EmiOfPossiblePL: 0,
                  },
                };

                // pushBankCardData();
                BankCardData = [...BankCardData, cardData];
              } else {
                // console.log("third")
                HomeLoanRequired = LoanEligibility;
                EmiOfHomeLoanRequired = calculatePerLakhEMI(
                  HomeLoanRequired,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );

                cardData = {
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths:
                    await convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                  processingFee:
                    bank[
                      "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                    ],

                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],

                  SanctionAmount: Math.round(LoanEligibility),
                  HomeLoanEMI: EmiOfHomeLoanRequired,
                  HomeLoanAmount: HomeLoanRequired,
                  PropertyValue: Math.round(applicationData.propCost),
                  RequiredDownpayment: Math.round(
                    applicationData.propCost -
                      (applicationData.deposit + LoanEligibility)
                  ),
                  Deposit: applicationData.deposit,
                  // Downpayment: Math.round(propertyDownpayment),
                  TotalEMI: Math.round(EmiOfHomeLoanRequired),
                  TotalPayble: Math.round(
                    EmiOfHomeLoanRequired * applicationData.mortgageYear * 12
                  ),
                  LoanToSeller: LoanAmountToSeller,
                  LoanToBuyer: LoanToBuyer,
                  PersonalLoanDetails: {
                    processingFeesOfPersonalLoan:
                      bank["Processing Fee-Personal Loan"],
                    shortDownPayment: Math.round(
                      applicationData.deposit +
                        RequiredPersonalLoan -
                        (possiblePL + applicationData.deposit)
                    ),
                    RequiredPersonalLoan,
                    PersonalLoanTenure: PersonalLoanTenure,
                    PersonalLoanInterest: PersonalLoanInterest,
                    plBankName,
                    fullNameOfExtraLoan,
                    shortNameOfExtraLoan,
                    possiblePL: 0,
                    EmiOfPossiblePL: 0,
                  },
                };
                // pushBankCardData();
                BankCardData = [...BankCardData, cardData];
              }
            } else if (applicationData.LoanType == "Construction Loan Only") {
              MaxDisburstAmount = LoanAmountToSeller + LoanToBuyer;
              //console.log(LoanAmountToSeller, LoanToBuyer, "hello")
              let HomeLoanRequired = MaxDisburstAmount;
              let EmiOfHomeLoanRequired = calculatePerLakhEMI(
                HomeLoanRequired,
                bank[creditScore],
                applicationData.mortgageYear * 12
              );

              if (LoanEligibility >= MaxDisburstAmount) {
                //console.log(" if")
                cardData = {
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths:
                    await convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                  processingFee:
                    bank[
                      "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                    ],

                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  SanctionAmount: Math.round(MaxDisburstAmount),
                  HomeLoanEMI: EmiOfHomeLoanRequired,
                  HomeLoanAmount: HomeLoanRequired,
                  PropertyValue: Math.round(applicationData.propCost),

                  Deposit: applicationData.deposit,

                  TotalEMI: EmiOfHomeLoanRequired,

                  TotalPayble: Math.round(
                    EmiOfHomeLoanRequired * applicationData.mortgageYear * 12
                  ),
                };

                // pushBankCardData();
                BankCardData = [...BankCardData, cardData];
              } else if (LoanEligibility < MaxDisburstAmount) {
                // console.log("else if")

                cardData = {
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths:
                    await convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                  processingFee:
                    bank[
                      "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                    ],

                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  SanctionAmount: Math.round(MaxDisburstAmount),
                  HomeLoanEMI: EmiOfHomeLoanRequired,
                  HomeLoanAmount: HomeLoanRequired,
                  PropertyValue: Math.round(applicationData.propCost),
                  RequiredDownpayment: Math.round(applicationData.deposit),
                  Deposit: applicationData.deposit,
                  // Downpayment: Math.round(propertyDownpayment),
                  TotalEMI: Math.round(EmiOfHomeLoanRequired),

                  TotalPayble: Math.round(
                    EmiOfHomeLoanRequired * applicationData.mortgageYear * 12
                  ),
                };

                // pushBankCardData();
                BankCardData = [...BankCardData, cardData];
              } else {
                // console.log("else")
                HomeLoanRequired = LoanEligibility;
                EmiOfHomeLoanRequired = calculatePerLakhEMI(
                  HomeLoanRequired,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );

                cardData = {
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                    applicationData.mortgageYear * 12
                  ),
                  processingFee:
                    bank[
                      "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                    ],

                  technicalFee: bank[`Technical Fees`],
                  legalFee: bank[`Legal Fees`],
                  SanctionAmount: Math.round(LoanEligibility),
                  HomeLoanEMI: EmiOfHomeLoanRequired,
                  HomeLoanAmount: HomeLoanRequired,
                  PropertyValue: Math.round(applicationData.propCost),
                  RequiredDownpayment: Math.round(
                    applicationData.propCost -
                      (applicationData.deposit + LoanEligibility)
                  ),
                  Deposit: applicationData.deposit,
                  // Downpayment: Math.round(propertyDownpayment),
                  TotalEMI: Math.round(EmiOfHomeLoanRequired),
                  TotalPayble: Math.round(
                    EmiOfHomeLoanRequired * applicationData.mortgageYear * 12
                  ),
                };
                // pushBankCardData();
                BankCardData = [...BankCardData, cardData];
              }
            }
          }
        })
      );
    })
  );

  return { BankCardData, TenureOptions };
}

async function plotLoanBT(applicationData) {
  let data = await EligibilityCalculator(applicationData);

  let creditScore = data.creditScore;

  let TenureOptions = data.TenureOptions;
  let FilteredByTenure = [];
  if (applicationData.purchasedFrom == "Builder") {
    FilteredByTenure = data.BankCardData.filter((bank) =>
      applicationData.approvedBankForSelectedByUser.includes(bank.BankName)
    ).sort(
      (a, b) =>
        applicationData.approvedBankForSelectedByUser.indexOf(a.BankName) -
        applicationData.approvedBankForSelectedByUser.indexOf(b.BankName)
    );
  } else if (
    applicationData.asPerMap == "No" ||
    applicationData.approvedByAuthority == "No"
  ) {
    let allbank = banks.map((bank) => {
      if (bank.Classification == "NBFC") {
        return bank.BankName;
      }
    });

    FilteredByTenure = data.BankCardData.filter((bank) =>
      allbank.includes(bank.BankName)
    ).sort((a, b) => allbank.indexOf(a.BankName) - allbank.indexOf(b.BankName));
  } else {
    FilteredByTenure = data.BankCardData;
  }

  if (applicationData.PlotLoanActivity == "Balance Transfer") {
    FilteredByTenure = FilteredByTenure.filter(
      (bank) => bank.BankName != applicationData.banksName
    );
  }

  LoanEligibility = 0;
  Tenure = 0;
  FOIR = [];
  PropertyValue = 0;
  Downpayment = 0;
  BankCardData = [];
  let MaxEMI = 0;

  await Promise.all(
    FilteredByTenure.map(async (filteredBank) => {
      await Promise.all(
        banks.map(async (bank, l) => {
          if (bank.BankName == filteredBank.BankName) {
            LoanEligibility = filteredBank.LoanEligibility;
            MaxEMI = filteredBank.LoanEMI;
            // console.log(MaxEMI, "mdkjidfgh", bank.BankName)
            // console.log(LoanEligibility,"LoanEligibility", bank.BankName)
            Tenure = applicationData.mortgageYear;
            let requiredLoanAmount = 0;

            if (applicationData.takeExtraLoanAmount == "Yes") {
              let MaxDisburstAmount = 0;

              requiredLoanAmount =
                applicationData.requiredExtraAmount +
                applicationData.principalOutstanding;
              if (LoanEligibility >= requiredLoanAmount) {
                MaxDisburstAmount = Math.round(requiredLoanAmount);

                let extraAmount = applicationData.requiredExtraAmount;
                let principalOutstanding = applicationData.principalOutstanding;

                let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                  principalOutstanding,
                  bank[creditScore],
                  Tenure * 12
                );
                let EmiOfExtraAmount = 0;
                let interestOfExtraAmount = 0;
                if (applicationData.typeOfExtraLoanAmount == "Equity Loan") {
                  interestOfExtraAmount = bank[creditScore] + 0.5;
                  EmiOfExtraAmount = calculatePerLakhEMI(
                    extraAmount,
                    interestOfExtraAmount,
                    Tenure * 12
                  );
                } else {
                  interestOfExtraAmount = bank[creditScore];
                  EmiOfExtraAmount = calculatePerLakhEMI(
                    extraAmount,
                    interestOfExtraAmount,
                    Tenure * 12
                  );
                }

                if (EmiOfExtraAmount + EmiOfPrincipalOutstanding > MaxEMI) {
                  EmiOfExtraAmount = MaxEMI - EmiOfPrincipalOutstanding;
                  if (EmiOfExtraAmount > 800) {
                    extraAmount = calculateLoanAmount(
                      EmiOfExtraAmount,
                      interestOfExtraAmount,
                      Tenure * 12
                    );
                    MaxDisburstAmount =
                      applicationData.principalOutstanding + extraAmount;
                  } else {
                    MaxDisburstAmount = applicationData.principalOutstanding;
                    extraAmount = 0;
                    EmiOfExtraAmount = 0;
                  }
                }

                if (MaxEMI > 0) {
                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    LoanTenure: applicationData.mortgageYear * 12,
                    LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                    SanctionAmount: Math.round(MaxDisburstAmount),
                    LoanEligibility: Math.round(MaxDisburstAmount),
                    principalOutstanding: applicationData.principalOutstanding,
                    processingFee:
                      bank[
                        "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                      ],

                    technicalFee: bank[`Technical Fees`],
                    legalFee: bank[`Legal Fees`],

                    TotalEMI: Math.round(
                      EmiOfExtraAmount + EmiOfPrincipalOutstanding
                    ),
                    ExistingEmi: Math.round(EmiOfPrincipalOutstanding),
                    EmiOfPrincipalOutstanding: Math.round(
                      EmiOfPrincipalOutstanding
                    ),
                    TotalPayble: Math.round(
                      (EmiOfExtraAmount + EmiOfPrincipalOutstanding) *
                        (applicationData.mortgageYear * 12)
                    ),
                    TotalExistingPayble: Math.round(
                      applicationData.currentEMIs *
                        applicationData.remainingTenure
                    ),
                    TopUpDetails: {
                      processingFeeOfTopUp: bank["Processing Fee-Top up"],
                      TopUpType: applicationData.typeOfExtraLoanAmount,
                      TopUpAmount: extraAmount,
                      TopUpEmi: EmiOfExtraAmount,
                      TopUpInterst: interestOfExtraAmount,
                      TopUpTenure: applicationData.mortgageYear,
                    },
                  });
                }
              } else {
                let principalOutstanding = applicationData.principalOutstanding;
                if (principalOutstanding > LoanEligibility) {
                  principalOutstanding = LoanEligibility;
                }
                let extraAmount =
                  LoanEligibility - applicationData.principalOutstanding > 0
                    ? LoanEligibility - applicationData.principalOutstanding
                    : 0;

                MaxDisburstAmount = Math.round(
                  extraAmount + principalOutstanding
                );

                let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                  principalOutstanding,
                  bank[creditScore],
                  Tenure * 12
                );
                let EmiOfExtraAmount = 0;
                let interestOfExtraAmount = 0;
                if (applicationData.typeOfExtraLoanAmount == "Equity Loan") {
                  interestOfExtraAmount = bank[creditScore] + 0.5;
                  EmiOfExtraAmount = calculatePerLakhEMI(
                    extraAmount,
                    interestOfExtraAmount,
                    Tenure * 12
                  );
                } else {
                  interestOfExtraAmount = bank[creditScore];
                  EmiOfExtraAmount = calculatePerLakhEMI(
                    extraAmount,
                    interestOfExtraAmount,
                    Tenure * 12
                  );
                }

                if (EmiOfExtraAmount + EmiOfPrincipalOutstanding >= MaxEMI) {
                  EmiOfExtraAmount = MaxEMI - EmiOfPrincipalOutstanding;
                  if (EmiOfExtraAmount > 800) {
                    extraAmount = calculateLoanAmount(
                      EmiOfExtraAmount,
                      interestOfExtraAmount,
                      Tenure * 12
                    );
                    MaxDisburstAmount =
                      applicationData.principalOutstanding + extraAmount;
                  } else {
                    MaxDisburstAmount = applicationData.principalOutstanding;
                    extraAmount = 0;
                    EmiOfExtraAmount = 0;
                  }
                }
                if (MaxEMI > 0) {
                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    LoanTenure: applicationData.mortgageYear * 12,
                    LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                      applicationData.mortgageYear * 12
                    ),
                    SanctionAmount: Math.round(MaxDisburstAmount),
                    LoanEligibility: Math.round(MaxDisburstAmount),
                    principalOutstanding: applicationData.principalOutstanding,
                    processingFee:
                      bank[
                        "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                      ],

                    technicalFee: bank[`Technical Fees`],
                    legalFee: bank[`Legal Fees`],

                    TotalEMI: Math.round(
                      EmiOfExtraAmount + EmiOfPrincipalOutstanding
                    ),
                    ExistingEmi: Math.round(EmiOfPrincipalOutstanding),
                    EmiOfPrincipalOutstanding: Math.round(
                      EmiOfPrincipalOutstanding
                    ),
                    TotalPayble: Math.round(
                      (EmiOfExtraAmount + EmiOfPrincipalOutstanding) *
                        (applicationData.mortgageYear * 12)
                    ),
                    TotalExistingPayble: Math.round(
                      applicationData.currentEMIs *
                        applicationData.remainingTenure
                    ),
                    TopUpDetails: {
                      processingFeeOfTopUp: bank["Processing Fee-Top up"],
                      TopUpType: applicationData.typeOfExtraLoanAmount,
                      TopUpAmount: extraAmount,
                      TopUpEmi: EmiOfExtraAmount,
                      TopUpInterst: interestOfExtraAmount,
                      TopUpTenure: applicationData.mortgageYear,
                    },
                  });
                }
              }
            } else {
              let principalOutstanding = applicationData.principalOutstanding;
              let MaxDisburstAmount = 0;
              if (principalOutstanding > LoanEligibility) {
                principalOutstanding = LoanEligibility;
                MaxDisburstAmount = principalOutstanding;
              } else {
                MaxDisburstAmount = principalOutstanding;
              }
              let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                principalOutstanding,
                bank[creditScore],
                Tenure * 12
              );
              BankCardData.push({
                BankName: bank.BankName,
                Classification: bank.Classification,
                BankLogo: bank.URL,
                ATSFactor,
                InterestRate: bank[creditScore],
                LoanTenure: applicationData.mortgageYear * 12,
                LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                  applicationData.mortgageYear * 12
                ),
                processingFee:
                  bank[
                    "Processing Fee-(Home Loan/Plot/Plot+Construction/Construction)"
                  ],

                technicalFee: bank[`Technical Fees`],
                legalFee: bank[`Legal Fees`],
                SanctionAmount: Math.round(MaxDisburstAmount),
                LoanEligibility: Math.round(principalOutstanding),
                principalOutstanding: principalOutstanding,

                TotalEMI: Math.round(EmiOfPrincipalOutstanding),
                ExistingEmi: Math.round(EmiOfPrincipalOutstanding),
                EmiOfPrincipalOutstanding: Math.round(
                  EmiOfPrincipalOutstanding
                ),
                TotalPayble: Math.round(
                  EmiOfPrincipalOutstanding *
                    (applicationData.mortgageYear * 12)
                ),
                TotalExistingPayble: Math.round(
                  applicationData.currentEMIs * applicationData.remainingTenure
                ),
              });
            }
          }
        })
      );
    })
  );

  return { BankCardData, TenureOptions };
}

async function personalLoan(applicationData) {
  let data = await EligibilityCalculator(applicationData);

  creditScore = data.creditScore;
  let topUpcreditScore = await TopUpcreditScore(applicationData);

  //console.log("byyy",applicationData.mortgageYear)
  TenureOptions = data.TenureOptions;
  let requiredLoanAmount = applicationData?.RequiredLoanAmount;
  let FilteredByTenure = data.BankCardData.filter((item) => {
    if (item.LoanTenure >= applicationData.mortgageYear * 12) {
      return item.LoanTenure >= applicationData.mortgageYear;
    } else {
      return "No bank available";
    }
  });
  let maxPossibleLoanFromBanks = [];
  let BankCardData = [];
  let MaxEMI = 0;

  await Promise.all(
    FilteredByTenure.map(async (filteredbank) => {
      await Promise.all(
        banks.map(async (bank) => {
          if (bank.BankName === filteredbank.BankName) {
            if (applicationData.LoanType == "New Loan") {
              let LoanEligibility = 0;
              if (requiredLoanAmount > 0) {
                LoanEligibility = Math.min(
                  requiredLoanAmount,
                  filteredbank.LoanEligibility
                );
              } else {
                LoanEligibility = filteredbank.LoanEligibility;
              }

              let LoanEMI = calculatePerLakhEMI(
                LoanEligibility,
                bank[creditScore],
                applicationData.mortgageYear * 12
              );

              if (bank[creditScore] > 0 && LoanEMI > 0) {
                BankCardData.push({
                  BankName: bank.BankName,
                  Classification: bank.Classification,
                  BankLogo: bank.URL,
                  ATSFactor,
                  InterestRate: bank[creditScore],
                  LoanTenure: applicationData.mortgageYear * 12,
                  LoanTenureInYearsandmonths: convertMonthsToYearsAndMonths(
                    applicationData.mortgageYear * 12
                  ),

                  LoanEligibility: Math.round(LoanEligibility),
                  SanctionAmount: Math.round(LoanEligibility),
                  TotalRepayment: Math.round(
                    LoanEMI * (applicationData.mortgageYear * 12)
                  ),

                  LoanEMI: Math.round(LoanEMI),
                });
              }
            } else {
             
              let LoanEligibility = filteredbank.LoanEligibility;
              MaxEMI = filteredbank.LoanEMI;
              let MaxDisburstAmount = 0;
              let topUpAmount = 0;
              let processingFee = "";
              if (applicationData.LoanName == "Personal Loan") {
                processingFee = bank["Processing Fee-Personal Loan"];
              } else if (applicationData.LoanName == "Business Loan") {
                processingFee = bank["Processing Fee- Business Loan"];
              } else {
                processingFee = bank["Processing Fee- Professional Loan"];
              }

              if (applicationData.topUpAmount > 0) {
                
                MaxDisburstAmount = Math.min(LoanEligibility , applicationData.principalOutstanding);
                let maximumTopUpAmount = Math.round(LoanEligibility  - applicationData.principalOutstanding)

               
                if(maximumTopUpAmount  > 0){
                    if(maximumTopUpAmount > applicationData.topUpAmount) {
                    topUpAmount = applicationData.topUpAmount;
                    }else{
                      topUpAmount = maximumTopUpAmount;
                    }

                }else{
                  topUpAmount = 0;
                }

                let EmiOfPrincipalOutstanding = 0;
                let topUpEmi = 0;
              
                if( topUpAmount > 50000) {

                    topUpEmi = calculatePerLakhEMI(
                    topUpAmount,
                    bank[creditScore],
                    applicationData.mortgageYear * 12
                  );


                   EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                    applicationData.principalOutstanding,
                    bank[creditScore],
                    applicationData.mortgageYear * 12
                  );

                }else{
                   EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                    MaxDisburstAmount,
                    bank[creditScore],
                    applicationData.mortgageYear * 12
                  );


                }
                
                if (topUpEmi + EmiOfPrincipalOutstanding > MaxEMI) {
                  topUpEmi = MaxEMI - EmiOfPrincipalOutstanding;
                  if (topUpEmi > 800) {
                    topUpAmount = calculateLoanAmount(
                      topUpEmi,
                      bank[topUpcreditScore],
                      applicationData.mortgageYear * 12
                    );

                    MaxDisburstAmount = applicationData.principalOutstanding + topUpAmount;
                  }
                }else{
                   MaxDisburstAmount = applicationData.principalOutstanding + topUpAmount;
                }

                maxPossibleLoanFromBanks.push(+LoanEligibility.toFixed(0));

                if (bank[creditScore] > 0 && LoanEligibility > 0) {
                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    LoanTenure: applicationData.mortgageYear,
                    LoanTenureInYearsandmonths:
                      convertMonthsToYearsAndMonths(
                        applicationData.remainingTenure
                      ),
                    PLcredit: creditScore,

                    processingFee: processingFee,
                    technicalFee: bank[`Technical Fees`],
                    legalFee: bank[`Legal Fees`],
                    Classification: bank.Classification,
                    LoanEligibility: Math.round(MaxDisburstAmount),
                    SanctionAmount: Math.round(
                      MaxDisburstAmount
                    ),
                    TotalRepayment: Math.round(
                      (topUpEmi + EmiOfPrincipalOutstanding) *
                        (applicationData.mortgageYear * 12)
                    ),
                    TopUpDetails: {
                      processingFeeOfTopUp: bank["Processing Fee-Top up"],
                      TopUpAmount: Math.round(topUpAmount),
                      TopUpEmi: Math.round(topUpEmi),
                      TopUpInterst: bank[creditScore],
                      TopUpTenure: applicationData.mortgageYear,
                    },
                    principalOutstanding: applicationData.principalOutstanding,

                    EmiOfPrincipalOutstanding: Math.round(
                      EmiOfPrincipalOutstanding
                    ),
                  });
                }
              } else {
                
                MaxDisburstAmount = Math.min(
                  LoanEligibility,
                  applicationData.principalOutstanding
                );

                let LoanEMI = calculatePerLakhEMI(
                  MaxDisburstAmount,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );
                let topUpEmi = calculatePerLakhEMI(
                  topUpAmount,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );
                let EmiOfPrincipalOutstanding = calculatePerLakhEMI(
                  MaxDisburstAmount,
                  bank[creditScore],
                  applicationData.mortgageYear * 12
                );

                maxPossibleLoanFromBanks.push(+LoanEligibility.toFixed(0));

                if (bank[creditScore] > 0 && MaxDisburstAmount > 0) {
                  BankCardData.push({
                    BankName: bank.BankName,
                    Classification: bank.Classification,
                    BankLogo: bank.URL,
                    ATSFactor,
                    InterestRate: bank[creditScore],
                    LoanTenure: applicationData.mortgageYear,
                    LoanTenureInYearsandmonths:
                       convertMonthsToYearsAndMonths(
                        applicationData.remainingTenure
                      ),
                    PLcredit: creditScore,
                    Classification: bank.Classification,
                    processingFee: processingFee,
                    technicalFee: bank[`Technical Fees`],
                    legalFee: bank[`Legal Fees`],

                    LoanEligibility: Math.round(MaxDisburstAmount),
                    SanctionAmount: Math.round(MaxDisburstAmount),
                    TotalRepayment: Math.round(
                      LoanEMI * (applicationData.mortgageYear * 12)
                    ),
                    TopUpDetails: {
                      processingFeeOfTopUp: bank["Processing Fee-Top up"],
                      TopUpAmount: Math.round(topUpAmount),
                      TopUpEmi: Math.round(topUpEmi),
                      TopUpInterst: bank[creditScore],
                      TopUpTenure: applicationData.mortgageYear,
                    },
                    principalOutstanding: MaxDisburstAmount,

                    EmiOfPrincipalOutstanding: Math.round(
                      EmiOfPrincipalOutstanding
                    ),

                    LoanEMI: Math.round(LoanEMI),
                  });
                }
              }

              applicationData.highestPossibleLoanAmount = Math.max(
                ...maxPossibleLoanFromBanks
              );
              applicationData.FilterByTenureEligibility = BankCardData;
              applicationData.BankCardData = BankCardData;
            }
          }
        })
      );
    })
  );
  return { BankCardData, TenureOptions, creditScore };
}

////////addd new function for get minimum personal loan interest /////
// async function findPersonalLoanInterest(applicationData) {
// 	let allCreditScore = []
// 	const nbfcBank = [
// 		"Bajaj Finserv",
// 		"Aditya Birla Capital",
// 		"Godrej Housing Finance",
// 		"L&T Finance Limited",
// 		"Piramal Capital & Housing Finance",
// 		"Poonawala Fincorp",
// 		"Tata Capital Housing Finance"
// 	  ];
// 	const pvtBank = [
// 		"HDFC Bank",
// 		"ICICI Bank",
// 		"Axis Bank",
// 		"IDFC First Bank",
// 		"Indusind Bank",
// 		"Kotak Mahindra Bank"
// 	  ];

// 	await Promise.all(
// 	  applicationData?.allApplicantDetails?.map(async (applicant, j) => {

// 		  let monthlyIncome = applicant.monthlyIncome;
// 		  let existingLoanType = applicant.existingRoleOfPerson

// 		  if(existingLoanType != "Having name on the property papers" && monthlyIncome > 0) {

// 				allCreditScore = [...allCreditScore, applicant.creditScore];
// 		  }

// 	  })
// 	);

// 	let lowestValue = Math.max(...allCreditScore);

// 	let value = "";
// 	switch (lowestValue) {
// 		case 0:
// 		  value = "Personal Loan ROI as per CIBIL / No CIBIL or -1";
// 		  break;
// 		case 1:
// 		  value = "Personal Loan ROI as per CIBIL / 650-699";
// 		  break;
// 		case 2:
// 		  value = "Personal Loan ROI as per CIBIL / 700-729";
// 		  break;
// 		case 3:
// 		  value = "Personal Loan ROI as per CIBIL / 730-749";
// 		  break;
// 		case 4:
// 		  value = "Personal Loan ROI as per CIBIL / 750-779";
// 		  break;
// 		case 5:
// 		  value = "Personal Loan ROI as per CIBIL / 780-799";
// 		  break;
// 		case 6:
// 		  value = "Personal Loan ROI as per CIBIL / 800+";
// 		  break;
// 		default:
// 		  value = "";
// 	  }

// 	let allPersonalLoanInterest = [];
// 	let interestWithBank=[];

// 	let allBanksData = banks
// 	await Promise.all(
// 		allBanksData.map(async (bank) => {
// 			if(lowestValue >= 4){
// 				if(bank.Classification == "NBFC" || bank.Classification == "PVT"){
// 					if(nbfcBank.includes(bank.BankName) || pvtBank.includes(bank.BankName)){
// 						allPersonalLoanInterest.push(bank[value])
// 						interestWithBank=[...interestWithBank,{PlInterest:bank[value], bankName:bank.BankName, maximumBlAmount:bank.MaximumBlAmount, maximumPlAmount: bank.MaximumPlAmount}]
// 					}

// 				}

// 			}else{
// 				if(bank.Classification == "NBFC"){
// 					if(nbfcBank.includes(bank.BankName)){
// 						allPersonalLoanInterest.push(bank[value])
// 						interestWithBank=[...interestWithBank,{PlInterest:bank[value], bankName:bank.BankName, maximumBlAmount:bank.MaximumBlAmount, maximumPlAmount: bank.MaximumPlAmount}]
// 					}
// 				}

// 			}

// 	}))

// 	const sortedLoans = interestWithBank.filter(loan => loan.PlInterest > 0).sort((a, b) => a.PlInterest - b.PlInterest);
// 	let twoCreditValue = [];
// 	twoCreditValue = [...twoCreditValue,sortedLoans[0], sortedLoans[1]]
// 	return twoCreditValue;
//   }

async function findPersonalLoanInterest(applicationData) {
  let allCreditScore = [];
  const nbfcBank = [
    "Bajaj Finserv",
    "Aditya Birla Capital",
    "Godrej Housing Finance",
    "L&T Finance Limited",
    "Piramal Capital & Housing Finance",
    "Poonawala Fincorp",
    "Tata Capital Housing Finance",
  ];
  const pvtBank = [
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "IDFC First Bank",
    "Indusind Bank",
    "Kotak Mahindra Bank",
  ];

  let monthlyIncomeAndOccupation = [];

  applicationData?.allApplicantDetails?.map((applicant, j) => {
    let monthlyIncome = applicant.monthlyIncome;
    let existingLoanType = applicant.existingRoleOfPerson;
    if (applicationData.tellUsApplying == "Company (Non-individual entity)") {
      if (j == 0) {
        if (
          existingLoanType != "Having name on the property papers" &&
          monthlyIncome > 0
        ) {
          monthlyIncomeAndOccupation.push({
            income: monthlyIncome,
            occupation: applicant.EmploymentType,
          });
          allCreditScore = [...allCreditScore, applicant.creditScore];
        }
      }
    } else {
      if (
        existingLoanType != "Having name on the property papers" &&
        monthlyIncome > 0
      ) {
        monthlyIncomeAndOccupation.push({
          income: monthlyIncome,
          occupation: applicant.EmploymentType,
        });
        allCreditScore = [...allCreditScore, applicant.creditScore];
      }
    }
  });

  const topOccupation = monthlyIncomeAndOccupation.reduce((a, b) =>
    b.income > a.income ? b : a
  ).occupation;
  let typeOfExtraLoan = "";
  let shortNameOfExtraLoan = "";
  let fullNameOfExtraLoan = "";

  if (
    topOccupation == "Employed(Government)" ||
    topOccupation == "Employed(Private)"
  ) {
    typeOfExtraLoan = "Personal";
    shortNameOfExtraLoan = "PL";
    fullNameOfExtraLoan = "Personal Loan";
  } else if (
    topOccupation == "Self-employed(Others)" ||
    topOccupation == "Self-employed(Businessman)"
  ) {
    typeOfExtraLoan = "Business";
    shortNameOfExtraLoan = "BL";
    fullNameOfExtraLoan = "Business Loan";
  } else if (topOccupation == "Self-employed(Professional)") {
    typeOfExtraLoan = "Professional";
    shortNameOfExtraLoan = "PL";
    fullNameOfExtraLoan = "Professional Loan";
  }

  let lowestValue = Math.max(...allCreditScore);

  let value = "";
  if (typeOfExtraLoan != "Professional") {
    switch (lowestValue) {
      case 0:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / No CIBIL or -1`;
        break;
      case 1:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / 650-699`;
        break;
      case 2:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / 700-729`;
        break;
      case 3:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / 730-749`;
        break;
      case 4:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / 750-779`;
        break;
      case 5:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / 780-799`;
        break;
      case 6:
        value = `${typeOfExtraLoan} Loan ROI as per CIBIL / 800+`;
        break;
      default:
        value = "";
    }
  } else if (typeOfExtraLoan == "Professional") {
    switch (lowestValue) {
      case 0:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / No CIBIL or -1`;
        break;
      case 1:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / 650-699`;
        break;
      case 2:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / 700-729`;
        break;
      case 3:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / 730-749`;
        break;
      case 4:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / 750-779`;
        break;
      case 5:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / 780-799`;
        break;
      case 6:
        value = `${typeOfExtraLoan} Loan  ROI as per CIBIL / 800+`;
        break;
      default:
        value = "";
    }
  }

  let allPersonalLoanInterest = [];
  let interestWithBank = [];

  let allBanksData = banks;
  await Promise.all(
    allBanksData.map(async (bank) => {
      if (lowestValue >= 4) {
        if (bank.Classification == "NBFC" || bank.Classification == "PVT") {
          if (
            nbfcBank.includes(bank.BankName) ||
            pvtBank.includes(bank.BankName)
          ) {
            interestWithBank = [
              ...interestWithBank,
              {
                PlInterest: bank[value],
                bankName: bank.BankName,
                maximumBlAmount: bank.MaximumBlAmount,
                maximumPlAmount: bank.MaximumPlAmount,
                shortNameOfExtraLoan,
                fullNameOfExtraLoan,
              },
            ];

            // console.log(allPersonalLoanInterest,"jkldls")
          }
        }
      } else {
        if (bank.Classification == "NBFC") {
          if (nbfcBank.includes(bank.BankName)) {
            allPersonalLoanInterest.push(bank[value]);
            interestWithBank = [
              ...interestWithBank,
              {
                PlInterest: bank[value],
                bankName: bank.BankName,
                maximumBlAmount: bank.MaximumBlAmount,
                maximumPlAmount: bank.MaximumPlAmount,
                shortNameOfExtraLoan,
                fullNameOfExtraLoan,
              },
            ];
          }
        }
      }
    })
  );

  const sortedLoans = interestWithBank
    .filter((loan) => loan.PlInterest > 0)
    .sort((a, b) => a.PlInterest - b.PlInterest);

  let twoCreditValue = [];
  twoCreditValue = [...twoCreditValue, sortedLoans[0], sortedLoans[1]];

  return twoCreditValue;
}

function calculatePerLakhEMI(principal, interestRate, tenureMonths) {
  const monthlyInterestRate = interestRate / 100 / 12;
  const emi =
    (principal * monthlyInterestRate) /
    (1 - Math.pow(1 + monthlyInterestRate, -tenureMonths));
  return emi;
}

function convertMonthsToYearsAndMonths(months) {
  var years = Math.floor(months / 12);
  var remainingMonths = months % 12;
  return { Years: years, Months: remainingMonths };
}

// Helper async function to subtract applicant age from maximum age
async function subtractAge(banksMaxAge, applicantAge) {
  const bankTotalMonths = banksMaxAge * 12;
  const applicantTotalMonths =
    applicantAge.Years * 12 + Number(applicantAge.Month);
  let resultTotalMonths = bankTotalMonths - applicantTotalMonths;

  if (resultTotalMonths < 0) {
    return { years: 0, months: 0 };
  }

  const resultYears = Math.floor(resultTotalMonths / 12);
  const resultMonths = resultTotalMonths % 12;

  return { years: resultYears, months: resultMonths };
}

// Helper async function to check tenure
async function tenureCheck(maxTenureByAge, tenureByBank) {
  const totalTenure = maxTenureByAge.years + maxTenureByAge.months / 12;
  return Math.min(tenureByBank, totalTenure);
}

async function extractMinCreditScoreRange(applicationData) {
  if (
    !applicationData ||
    !Array.isArray(applicationData.allApplicantDetails) ||
    applicationData.allApplicantDetails.length === 0
  ) {
    return ""; // Return empty string if data is missing or not in expected format
  }

  let data = applicationData.allApplicantDetails;
  const creditScores = data
    .filter(
      (applicant) =>
        applicant.existingRoleOfPerson !== "Having name on the property papers"
    )
    .map((applicant) => Number(applicant.creditScore))
    .filter((score) => score !== undefined && score !== null && !isNaN(score));

  if (creditScores.length === 0) {
    return "";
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
      return "";
  }
}

async function PLcreditScore(data) {
  const PLcreditScore = data
    .map((applicant) => applicant?.creditScore)
    .filter((score) => score !== undefined);

  const lowestValue = Math.min(...PLcreditScore);

  switch (lowestValue) {
    case 0:
      return `Personal Loan ROI as per CIBIL / No CIBIL or -1`;
    case 1:
      return `Personal Loan ROI as per CIBIL / 650-699`;
    case 2:
      return `Personal Loan ROI as per CIBIL / 700-729`;
    case 3:
      return `Personal Loan ROI as per CIBIL / 730-749`;
    case 4:
      return `Personal Loan ROI as per CIBIL / 750-779`;
    case 5:
      return `Personal Loan ROI as per CIBIL / 780-799`;
    case 6:
      return `Personal Loan ROI as per CIBIL / 800+`;
    default:
      return ""; // Handle unexpected values if necessary
  }
}
async function LAPcreditScore(applicationData) {
  if (
    !applicationData ||
    !Array.isArray(applicationData.allApplicantDetails) ||
    applicationData.allApplicantDetails.length === 0
  ) {
    return ""; // Return empty string if data is missing or not in expected format
  }

  let data = applicationData.allApplicantDetails;

  // Extract credit scores and filter out undefined values
  const creditScores = data
    .map((applicant) => applicant.creditScore) // Assuming each applicant has a creditScore property
    .filter((score) => score !== undefined && score !== null && !isNaN(score));

  // Ensure creditScores array is not empty before finding the minimum
  if (creditScores.length === 0) {
    return ""; // Handle case where no valid credit scores are found
  }

  // Find the lowest credit score
  const lowestValue = Math.min(...creditScores);

  switch (lowestValue) {
    case 0:
      return `LAP  ROI as per CIBIL / No CIBIL or -1`;
    case 1:
      return `LAP  ROI as per CIBIL / 650-699`;
    case 2:
      return `LAP  ROI as per CIBIL / 700-729`;
    case 3:
      return `LAP  ROI as per CIBIL / 730-749`;
    case 4:
      return `LAP  ROI as per CIBIL / 750-779`;
    case 5:
      return `LAP  ROI as per CIBIL / 780-799`;
    case 6:
      return `LAP  ROI as per CIBIL / 800+`;
    default:
      return ""; // Handle unexpected values if necessary
  }
}

async function TopUpcreditScore(applicationData) {
  if (
    !applicationData ||
    !Array.isArray(applicationData.allApplicantDetails) ||
    applicationData.allApplicantDetails.length === 0
  ) {
    return ""; // Return empty string if data is missing or not in expected format
  }

  let data = applicationData.allApplicantDetails;

  // Extract credit scores and filter out undefined values
  const creditScores = data
    .map((applicant) => applicant.creditScore) // Assuming each applicant has a creditScore property
    .filter((score) => score !== undefined && score !== null && !isNaN(score));

  // Ensure creditScores array is not empty before finding the minimum
  if (creditScores.length === 0) {
    return ""; // Handle case where no valid credit scores are found
  }

  // Find the lowest credit score
  const lowestValue = Math.min(...creditScores);

  switch (lowestValue) {
    case 0:
      return `Top up  ROI as per CIBIL / No CIBIL or -1`;
    case 1:
      return `Top up  ROI as per CIBIL / 650-699`;
    case 2:
      return `Top up  ROI as per CIBIL / 700-729`;
    case 3:
      return `Top up  ROI as per CIBIL / 730-749`;
    case 4:
      return `Top up  ROI as per CIBIL / 750-779`;
    case 5:
      return `Top up  ROI as per CIBIL / 780-799`;
    case 6:
      return `Top up  ROI as per CIBIL / 800+`;
    default:
      return ""; // Handle unexpected values if necessary
  }
}

async function calculateDownpaymentPercentage(deposit, cost) {
  return (deposit / cost) * 100;
}

async function calculateMonthlyValue(array) {
  return array.reduce((a, b) => a + b) / (12 * array.length);
}
// async function to perform FOIR check

function calculateLoanAmount(emi, interestRate, tenure) {
  let monthlyRate = interestRate / 12 / 100; // Convert annual interest rate to monthly
  let loanAmount =
    emi * ((1 - Math.pow(1 + monthlyRate, -tenure)) / monthlyRate);
  return loanAmount;
}

export async function POST({ request }) {
  try {
    let data = [];

    let applicationData = await request.json();
    if (applicationData.LoanName == "Home Loan") {
      if (
        applicationData.propertyIdentified == "No" &&
        applicationData.LoanType == "New Loan"
      ) {
        data = await EligibilityCalculator(applicationData);
      } else {
        if (applicationData.mortgageYear) {
          if (applicationData.LoanType == "New Loan") {
            if (applicationData.purchaseType == "Direct Sale") {
              if (applicationData.differentATSandPV == "No") {
                data = await NewLoanPropertyIdentifiedDirect(applicationData);
              } else if (applicationData.differentATSandPV == "Yes") {
                data = await NewLoanPropertyIdentifiedResale(applicationData);
              }
              // data = await NewLoanPropertyIdentifiedDirect(applicationData);
            } else if (applicationData.unauthorizedPurchaseType) {
              data = await NewLoanPropertyIdentifiedResale(applicationData);
            } else {
              if (
                applicationData.PropertyStage == "Under Construction" &&
                applicationData.purchaseType == "Resale"
              ) {
                data = await ResaleUnderConstruction(applicationData);
              } else {
                data = await NewLoanPropertyIdentifiedResale(applicationData);
              }
            }
          } else {
            data = await BalanceTransferWithTopUp(applicationData);
          }
        } else {
          data = await EligibilityCalculator(applicationData);
        }
      }
    } else if (applicationData.LoanName == "Loan Against Property") {
      if (applicationData.mortgageYear) {
        if (applicationData.LoanType == "New Loan") {
          data = await EligibilityCalculator(applicationData);
        } else {
          data = await LapBalanceTransferWithTopUp(applicationData);
        }
      } else {
        data = await EligibilityCalculator(applicationData);
      }
    } else if (applicationData.LoanName == "Plot Loan") {
      if (applicationData.mortgageYear) {
        if (applicationData.PlotLoanActivity == "New Loan") {
          data = await plotLoan(applicationData);
        } else if (applicationData.PlotLoanActivity == "Balance Transfer") {
          data = await plotLoanBT(applicationData);
        }
      } else {
        data = await EligibilityCalculator(applicationData);
      }
    } else if (
      applicationData.LoanName == "Personal Loan" ||
      applicationData.LoanName == "Professional Loan" ||
      applicationData.LoanName == "Business Loan"
    ) {
      if (
        applicationData.principalOutstanding &&
        applicationData.mortgageYear
      ) {
        if (applicationData.pageName == "existingLoanInformation") {
          data = await EligibilityCalculator(applicationData);
        } else {
          data = await personalLoan(applicationData);
        }
      } else {
        data = await EligibilityCalculator(applicationData);
      }
    }

    return json({ data });
  } catch (error) {
    return json({ error: error.message });
  }
}
