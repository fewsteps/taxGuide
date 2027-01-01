---
title: Tax Code Reference
---

[← Home](index.html)

---

Here is the converted, formatted Markdown version of your PDF (`page_2_5.pdf`):

---

## Function Key Shortcuts

| F1 | F2 | F3 | F4 | F5 | F6 | F7 | F8 | F9 | F10 | F11 | F12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `SINON` | `SUMRY` | `TXMOD` | `INOL` | `REQ54` | `BMFOL` | `IMFOL` | `LETER` | `ENMOD` | `ACTON` | `IAGRE` | `SINOF` |

---

## Transaction Codes (TC)

* **Research Tools:** `SUMRY`, `IMFOL`, and `TXMOD` are used to research posted transactions.
* **Manual vs. Systemic:** Numbers ending in `"0"` indicate a **manual input**; other numbers are **systemic**.
* **Quick Verification:** Utilize the **CSI Code Search Index** from the IAT toolbar to quickly verify codes.

| Code | Description |
| --- | --- |
| **014** | Address change on `ENMOD` |
| **018** | Release undeliverable refund check |
| **140** | Return delinquency on account (taxpayer didn't submit their tax return and we want them to) |
| **150** | Tax return total tax / how much they owe / return was processed |
| **160 / 166** | Failure to file penalty |
| **161** | Abatement failure to file |
| **170 / 176** | Estimated tax penalty |
| **177** | Computer-generated abatement of an ES penalty |
| **180** | Failure to deposit penalty |
| **196** | Interest assessed |
| **240** | Compliance assessed SRP |
| **250** | CRN 250 RC 072 for Form 8885 HCTC (Health Coverage Tax Credit) |
| **257** | CRN 257 Economic Impact Payment (EIP) — Qualifying Child |
| **260** | CRN 260 RC 106 Refundable Education Credit AOTC (Form 8863). To allow the credit, RC 106 shows as `766` on `TXMODA` after adjustment. `260` with a minus (`-`) reduces the credit RC 106 |
| **276** | Failure to pay tax penalty |
| **280** | Manually computed bad check penalty |
| **290** | Adjustment to TC 150 which increases tax / decreases credits (increasing tax) |
| **291** | Adjustment to TC 150 which decreases tax / increases credit (decreasing tax) |
| **300** | Exam's version of a `290` (Exam made an adjustment) |
| **320** | Intent to evade tax |
| **336** | CRN 336 RC 061 Additional Child Tax Credit. Posts as TC 766 |
| **338** | CRN 338 Economic Impact Payment (EIP) — Qualifying Adult |
| **370** | Pulled old case from retention archives |
| **430** | Estimated Tax Payments (visible on `IMFOLT` or `TXMOD` depending on the year) |
| **450** | Adjustment allowing credit from Form 4136 (Credit for Federal Tax Paid on Fuels) |
| **460** | Extension of time to file return (Form 4868) |
| **520** | Bankruptcy code (type closing code on CIS tool) |
| **540** | Deceased TP; records death of taxpayer |
| **560** | Input to extend the ASED |
| **570** | Used on the credit or debit side of a credit transfer to prevent issuance of a notice or refund of a credit |
| **610** | Payment made with tax return |
| **660** | Estimated Tax Payment |
| **662** | Moves all or part of an Estimated Tax Payment to a different tax period or TIN (debits the module) |
| **670** | A payment that came in with a `460` |
| **672** | Reversal of payment of a `670` |
| **700** | Credit side — Manual credit transfer (`820` is debit side) |
| **706** | Credit side — Overpayment credit applied from prior tax period (`826` is debit side) |
| **710** | Credit side — Manual credit elect transfer used to move an overpayment into the next year's tax period from the current year account |
| **716** | Computer-generated credit elect applied from prior tax period |
| **740** | Undelivered paper refund check redeposited |
| **764** | CRN 764 — Increasing EIC / allowing EIC (RC 053 and 054 for disallowing) |
| **765** | CRN 765 — Decreasing previously allowed EIC (RC 053 and 054 for disallowing) |
| **766** | CRN 766 — Allow the credit from Form 2439 (*Notice to Shareholder of Undistributed Long-Term Capital Gains*, taxes paid by the Regulated Investment Company [RIC] or Real Estate Investment Trust [REIT]), RC 057 |
| **767** | CRN 767 with a minus (`-`) — Decrease the credit from Form 2439 (taxes paid by RIC or REIT), RC 057 |
| **768** | EITC allowed on original return; posts as a TC 768 with a minus (`-`) after the amount (signifies a credit) |
| **770** | Credit interest due to the TP |
| **796** | Credit side — Computer-generated tax offset (`896` is debit side) |
| **806** | Federal tax withheld |
| **807** | CRN 807 — Decrease withholding (`-` sign after dollar amount) |
| **820** | Debit side — Manual credit offset (`700` is credit side) |
| **826** | Debit side — Computer-generated tax offset (`706` is credit side) |
| **830** | Debit side — Manual credit elect transfer used to move an overpayment from current year account to the next year's tax period when TP requested a credit elect that did not move systemically |
| **836** | Money went to the next year |
| **840** | Manual refund issued |
| **841** | Cancelled refund |
| **844** | Erroneous refund (refund sent, but TP is not entitled to it) |
| **846** | Refund of overpayment (systemic refund) — money going out to TP (`DD9` = direct deposit // `DD0` = paper check) |
| **886** | IRN 886 — Taxable income |
| **887** | IRN 887 — Number of exemptions (2017 and prior) |
| **888** | IRN 888 — Adjusted gross income |
| **896** | Going to a different module like MFT number (e.g., retirement penalties, shared responsibility payment); `796` is the credit side |
| **898** | Debt outside the IRS (e.g., child support, student loans) |
| **922** | Underreporter activity (AUR) — refer to `21.3.1.5.53` to see what to do |
| **976** | Duplicate return |
| **977** | Subsequent/Amended Return — another way of saying `971 10` (the same `971 10` that posted same DLN) |

---

## TC 971 with Action Codes

`971/CD` — Amended Return went to (`10`, `12–15` & `120`). `CD` is the action code.

| Action Code | Description |
| --- | --- |
| **001** | TC **150** processed to **different** tax period or TIN |
| **002** | TC **976/977** processed to **different** tax period or TIN |
| **004** | TC **150 not located**, but Form 1040X or Amended Return secured and reprocessed as the original return |
|TC 972 AC 004 |is used to reverse a TC 971 AC 004(happens: Amended return arrived before the original/Original return was never filed or lost/Unpostable or rejected original)|
| **010** | Amended Return/claim **forwarded** to **Accounts Management** (to us, our case) |
| **012** | Amended Return/claim forwarded to **Collection** |
| **013** | Amended Return/claim forwarded to **Examination** |
| **015** | Amended Return/claim forwarded to **Underreporter (AUR)** |
| **017** | Identifies that the **return has posted to another tax period or TIN**. Input on the re-processible year |
| **071** | **Injured spouse** case has been **received** |
| **112** | Input the amount of the credit claimed in the `"Freeze-release-AMT"` field when disallowing a retroactive claim for tax year 2017 and prior |
| **120** | Amended Return/claim in **Submission Processing** |
| **270** | Amended Return **sent back to originator** |
| **501** | **Identity theft** case initiated by **taxpayer** closed |
| **506** | Identity theft case discovered by **IRS** closed |
| **522** | Initial claim or suspicion of identity theft |
| **524** | Taxpayer **deceased, account locked** |
| **525** | ITIN/SSN **mismatch** due to employment-related identity theft. Only the wage and income transcript will be stopped from generating |
| **696** | Ignore it |
| **804** | Letter went out |
| **976** | Duplicate return |
| **977** | Subsequent/Amended Return — another way of saying `971 10` (the same `971 10` that posted same DLN) |

### Credit Reference Number (CRN) after TC 971

* **260:** CRN 260 to allow the credit RC 106 (shows as `766` on `TXMODA` after adjustment).
* **260-:** CRN 260 with a minus (`-`) to reduce the credit RC 106.



---

## Command Codes

#### INOLES > ENMOD > IMFOLE
* **INOLES**: verify caller, mirrors Social Security Administration and Master File data
* **ENMOD**: take action on an active account: Address update/XMEND
* **IMFOLE**: Master history/account is not in IDRS/TIF

#### TXMOD > IMFOLI > IMFOLT
* **TXMOD**: 1st stop, IDRS (TIF), use when, SUMRY shows TIF = YES (open balance due, pending adjustment, open audit, or refund freeze).
* **IMFOLI**: (index/bird's-eye view all yeasr's 1040) |
* **IMFOLT**:(lifetime transaction history, even for old closed years)

* **`CC SFDISP`:** Check command codes that are assigned to your profile.
* **`ENMOD`:** Displays the most current entity information for a TP, including pending charges, notices, and letters sent.
* **`INOLES`:** Master file entity info / valid name checks with Social Security / cross-reference spouse info.
* Can be used for disclosure purposes.


* **`TRDBV`:** Researches filed returns (both electronic and paper).
* Shows both accepted and rejected returns.
* Only lines TP filled out are reflected.
* When the tax period is not used, it lists every return currently accessible.


* **`RTVUE`:** Displays original 1040 info showing every line.
* Lists all math errors reflected (vs. `TXMOD`, which only reflects one at a time).


* **`TXMODA`:** All tax module information for a specific tax period on the TIF.
* Stores the TIN, File Source, TIN Type, MFT, Tax Period, Case Control Indicator, Name Control, and (for EPMF) Plan Number as required data elements for subsequent processing.


* **`DDBCK`:** Used for validating additional children and credits claimed on amended returns.
* Displays the dependents and qualifying children from the original posted return or as last modified.
* By entering an update request into `DDBCK`, a user can modify the data to reflect changes from the submitted 1040X.


* **`IRPTR`:** Wage, income, and investment information.
* **`NAMES`:** Used to search the national file for a TP's return not located under their TIN.
* **`INOLE`:** Displays the entity information as compared to the SSA or IRS Master File.
* **`IMFOLE`:** Displays the posted entity information.
* **`CFINK`:** Searches the CAF for the entity information on the taxpayer's authorized representative.
* **`ESTAB`:** Requests a paper processed return from files.
* **`FFINQ`:** Shows when the return has been input and the current status of the return.
* Used especially when disclosing a first-time filer.





---

## Statute Cases (`ASED / RSED / CSED / ERSED`)

### IRM & TCD References

* **21.5.2.4.23.4** — Statute Imminent Documents
* **25.6.1.5** — Basic Guide for Processing Cases with Statute of Limitations Issues
* **25.6.1.7.2** — Time When Payments and Credits are Considered to be Made
* **25.6.1.10.2.7.2.2** — Two-year Rule
* **25.6.1.10.2.9** — Claims for Credit or Refund — Taxpayers in Special Situations
* **21.5.3.4.3** — Tax Decrease and Statute Consideration
* **TCD 0071** — Statute of Limitations Overview
* **TCD 0072** — Assessment Statute Expiration Date (`ASED`)
* **TCD 0073** — Collection Statute Expiration Date (`CSED`)
* **TCD 0074** — Refund Statute Expiration Date (`RSED`)



### Statute Searching a Case

* See if the case in question is a statute year.
* Look at the **ASED** (if more than 90 days out, no need to continue; if **90 days or less**, continue).
* Determine how much tax is currently on the account:
* Take the **TC 150** amount and add/subtract any amounts from adjustments (i.e., TCs `29X` / `30X` / `40X`).


* Look at the taxpayer's claim and determine whether they are making any changes to their **total tax** (Form 1040X, Line 11, Column C):
* If the number is **increasing**, send the claim to Statutes.


* Look at the taxpayer's claim and determine if they are making any changes to their **credits** (Form 1040X, Lines 12–15, Column C — the payment section):
* If the number for their credits is **decreasing** in comparison to what is on `TXMODA`, send the claim to Statutes.





> **⚠️ Important:** Do **not** follow these procedures if the case is a tax increase (or credit decrease) and the ASED is within **5 days**! See **IRM 25.6.1.9.9.2** and contact your lead/manager immediately.
> 
> 

### Procedure for Tax Increase / Credit Decrease Within 90 Days of ASED

1. Only cases that are processed as original can be sent to Statute through CIS under suspend. They can stamp the case on CIS before you submit it for processing. **All other cases must be hand carried.**
2. If the case is a tax increase (or credit decrease) and the ASED is within 90 days, do the following:
3. Print the CIS case (only the first 10 pages are needed, or the pages most relevant to the case).
4. Print `TXMODA`, `IMFOLT`, and `ENMOD`.
5. Complete **Form 10959** (it is best to complete it on the screen and print 3 copies).
6. Attach the 3 copies of Form 10959, the CIS case, and the IDRS prints.