# Reecomm Vehicle Tools --- UI/UX & Development Specification

**Document purpose:** Single implementation reference for the six
buyer-side Vehicle Tools pages on Reecomm.

**Pages covered** 1. E-Challan Check 2. Complete RC Details 3. Vehicle
Finance & Hypothecation Check 4. Insurance Check 5. PUC & Fitness Check
6. Used Vehicle Price Estimator

**Platform:** Reecomm\
**Primary audience:** Vehicle owners, used-vehicle buyers and people
researching a vehicle before purchase.\
**Primary objective:** Provide genuinely useful vehicle utilities that
attract organic search traffic and create natural pathways into
Reecomm's vehicle marketplace and seller journey.

------------------------------------------------------------------------

# 1. Product-wide experience

## 1.1 Recommended information architecture

Place a compact **Vehicle Tools** section below the homepage Quick
Search, as previously planned.

The homepage section should introduce the utilities without overwhelming
the vehicle-search experience. Each tool opens its own dedicated,
indexable landing page.

  -----------------------------------------------------------------------------
  Tool                                Recommended URL
  ----------------------------------- -----------------------------------------
  E-Challan Check                     `/vehicle-tools/echallan-check`

  Complete RC Details                 `/vehicle-tools/rc-details`

  Finance Check                       `/vehicle-tools/finance-check`

  Insurance Check                     `/vehicle-tools/insurance-check`

  PUC & Fitness Check                 `/vehicle-tools/puc-fitness-check`

  Used Vehicle Price Estimator        `/vehicle-tools/used-vehicle-valuation`
  -----------------------------------------------------------------------------

Use canonical URLs, unique page titles and descriptions, one clear H1
per page, crawlable explanatory content and internal links between
related tools.

## 1.2 Shared page layout

Use the same design system across all six pages:

1.  **Header:** Reecomm logo, Buy, Sell and Vehicle Tools navigation.
2.  **Breadcrumb:** Home / Vehicle Tools / \[Current Tool\].
3.  **Hero:** Clear, search-intent-focused H1 and one short explanation.
4.  **Tool panel:** Main input or multi-step form, with primary CTA.
5.  **What you can check:** Short feature list.
6.  **How it works:** Three simple steps.
7.  **Results:** Clear, organised cards and statuses.
8.  **Helpful information:** Relevant educational content and FAQs.
9.  **Natural Reecomm connection:** Contextual marketplace or seller
    CTA.
10. **Footer:** Standard Reecomm footer and related tool links.

Do not force users to sign up before a basic lookup. If an optional
feature requires an account (for example, expiry reminders), request
registration only when the user chooses that feature.

## 1.3 Shared visual and interaction principles

-   Use a clean, modern automotive marketplace visual language.
-   Keep the lookup panel prominent and visually distinct from
    educational content.
-   Use a consistent input height, button style, border radius, spacing
    and status system.
-   Use clear labels, helper text and examples for registration-number
    inputs.
-   Make all forms keyboard accessible and mobile responsive.
-   Use a sticky bottom CTA on mobile only where it improves the task.
-   Show loading, success, partial-data, no-record and error states.
-   Do not present missing information as a negative result.
-   Display only fields returned by the API and permitted for
    disclosure.
-   Use real provider data in production; all sample data in this
    document is illustrative.
-   Never fabricate a successful lookup or valuation when the API fails.

## 1.4 Shared registration-number input behaviour

For pages that use a vehicle registration number:

-   Label: **Vehicle Registration Number**
-   Example placeholder: `e.g. GJ01AB1234`
-   Trim leading/trailing spaces and normalise case before lookup.
-   Validate the expected registration-number format, while allowing
    legitimate format variations supported by the provider.
-   Show a field-level validation message.
-   Disable duplicate submissions while a request is in progress.
-   Do not expose registration numbers or owner details in public URLs
    or analytics.
-   Do not assume every provider can search using the registration
    number alone. If additional verification is required, show a secure
    follow-up step.

## 1.5 Shared result and status conventions

Use explicit statuses, not ambiguous colour alone.

  -----------------------------------------------------------------------
  Status                              Meaning
  ----------------------------------- -----------------------------------
  Valid / Paid / Record found         Provider returned a matching
                                      positive status

  Expired / Unpaid                    Provider explicitly returned this
                                      status

  No record found                     Provider returned no matching
                                      record

  Not applicable                      The field or certificate does not
                                      apply to the vehicle

  Unavailable                         Provider did not supply the field
                                      or could not verify it

  Partial information                 Some fields were returned, others
                                      were not

  Unable to fetch                     Request failed; user can retry
  -----------------------------------------------------------------------

**Important:** "No record found" is not the same as "not applicable",
"unpaid", "loan closed" or "uninsured". Render each state according to
the source response.

## 1.6 Shared SEO and content rules

-   Each tool page must have a unique title, meta description and H1.
-   Keep the lookup tool near the top of the page.
-   Add concise, genuinely useful explanatory copy below the tool.
-   Add relevant FAQs based on the page's search intent.
-   Cross-link related Reecomm tools naturally.
-   Do not generate thin doorway pages or duplicate the same copy across
    all tools.
-   Do not index individual result pages, registration numbers, private
    reports or lookup query URLs.
-   Use structured data only when the page content meets the relevant
    search-engine requirements.
-   Do not promise "instant", "official", "complete" or "100% accurate"
    results unless the service can substantiate that claim.

## 1.7 Shared analytics

Track at minimum:

-   `vehicle_tool_page_view`
-   `vehicle_tool_search_submit`
-   `vehicle_tool_search_success`
-   `vehicle_tool_search_partial`
-   `vehicle_tool_no_record`
-   `vehicle_tool_search_error`
-   `vehicle_tool_result_view`
-   `vehicle_tool_related_tool_click`
-   `vehicle_tool_marketplace_click`

Add a `tool_name` property to identify the page. Where appropriate,
include non-sensitive properties such as vehicle type, city, result
state and API latency. Do not send registration numbers, owner names,
phone numbers, chassis numbers, policy numbers or other sensitive
identifiers to analytics.

------------------------------------------------------------------------

# 2. Service 01 --- E-Challan Check

## 2.1 Purpose

Allow users to check available traffic challan records using a vehicle
registration number, understand each challan and its payment status, and
continue to the relevant official payment service where supported.

**URL:** `/vehicle-tools/echallan-check`\
**Page title:** Check Vehicle E-Challan Online by Number \| Reecomm\
**H1:** Check Vehicle E-Challan Online

## 2.2 Hero and lookup content

**Hero heading:** Check Vehicle E-Challan Online

**Supporting copy:** Check available traffic challans for your vehicle
using its registration number. Review violation details, challan dates,
locations, amounts and payment status.

**Lookup card heading:** E-Challan Check

**Input label:** Vehicle Registration Number\
**Placeholder:** Enter vehicle number (e.g. DL1CAB1234)\
**Helper:** Enter your vehicle registration number to retrieve available
challan information.\
**Primary CTA:** Check Challans

Feature highlights: - Pending challan information - Violation details -
Challan date and location - Challan amount - Paid / unpaid status

**How it works** 1. Enter your vehicle registration number. 2. Submit
the challan lookup. 3. Review available challans and their payment
status.

## 2.3 Results wireframe and content

Show a result summary first, followed by individual challan cards. If
there are multiple challans, make each record independently readable.

**Summary** - Registration number - Total challans returned - Total
amount returned - Pending amount, only if reliably derived from returned
unpaid records - Paid and unpaid counts, only if supported by the
response

**Individual challan card** - Challan number - Challan date and time -
Violation / offence description - Challan location - Challan amount -
Status: Paid / Unpaid / Other provider status - Payment date, if
returned - Payment reference, if permitted and available - Official
payment action, only when a verified official payment destination or
supported provider flow exists

### Example result --- illustrative data

**Vehicle:** DL1CAB1234\
**Challans found:** 1

**Challan DL17924200831110804** - Date: 31 Aug 2020, 11:08 AM -
Violation: Violation of Mandatory Signs (One Way, No Right Turn) -
Location: TIRANGA CHOOK ZAKHIRA - Amount: ₹100 - Status: Paid

The supplied sample response reports `status: "Paid"` and
`challan_amount: "100"`. Do not show a "Pay Now" action for a challan
already marked Paid.

## 2.4 API field mapping

The supplied sample API response has this structure:

-   `status.code`
-   `status.type`
-   `status.message`
-   `data.rc_number`
-   `data.data[]`
-   `data.echallan_count`

Map each `data.data[]` record as follows:

  API field                       UI
  ------------------------------- ------------------------------------------
  `challan_no`                    Challan number
  `challan_date`                  Challan date and time
  `violation_details[].offence`   Violation description
  `violation_details[].penalty`   Penalty amount
  `challan_location`              Challan location
  `challan_amount`                Challan amount
  `status`                        Payment status
  `payment_date`                  Payment date, if present
  `transaction_ID`                Transaction reference, only if permitted
  `receipt_no`                    Receipt number, only if permitted
  `court_status`                  Court status, if relevant and returned
  `court_name`                    Court name, if relevant and returned

Use `echallan_count` for the count returned by the provider. Do not
assume every field will be populated; the sample includes many empty
strings.

## 2.5 Result states

-   **Records found:** Display the challan list.
-   **No challans returned:** "No challan records were returned for this
    vehicle."
-   **Partial response:** Display available records and mark missing
    fields as unavailable.
-   **Provider unavailable:** "We couldn't retrieve challan information
    right now. Please try again."
-   **Payment action:** Only display when the challan is unpaid and a
    verified payment route is available.

## 2.6 Official payment and safety requirements

The official payment link / flow is a product decision still to be
confirmed. Do not invent payment URLs or imply Reecomm collects challan
payments. Use a verified official government destination or an approved
provider integration. Clearly tell users they are leaving Reecomm if
redirected externally.

## 2.7 SEO

**Meta title:** Check Vehicle E-Challan Online by Number \| Reecomm\
**Meta description:** Check available vehicle traffic challans online
using your registration number. View violation details, challan amount,
date, location and payment status with Reecomm.

**Primary keyword:** Check e-challan online\
**Secondary keywords:** Vehicle challan check, traffic challan check by
vehicle number, pending challan check, challan status online.

**FAQs** 1. How can I check an e-challan using my vehicle number? 2. How
can I check pending traffic challans? 3. Where can I pay an unpaid
traffic challan? 4. How can I check whether a challan is paid? 5. What
should I do if challan details are incorrect?

## 2.8 Reecomm integration

**Heading:** Looking for Your Next Vehicle?

Explore used cars and bikes listed on Reecomm and connect with
automobile consultants.

**CTA:** Explore Used Vehicles

Keep this CTA below the result and useful information. Do not interrupt
the challan lookup or payment task.

## 2.9 Events

-   `echallan_page_view`
-   `echallan_search_submit`
-   `echallan_search_success`
-   `echallan_records_found`
-   `echallan_no_record`
-   `echallan_search_error`
-   `echallan_official_payment_click`
-   `echallan_marketplace_click`

## 2.10 Acceptance criteria

-   Registration-number validation and lookup.
-   Multiple challan records supported.
-   Correct date, offence, location, amount and status rendering.
-   Paid and unpaid records clearly distinguished.
-   Empty and partial fields handled safely.
-   Payment action shown only for eligible unpaid records and verified
    payment route.
-   Loading, no-record and API-error states.
-   Responsive desktop and mobile layouts.
-   SEO metadata, FAQs and analytics.

------------------------------------------------------------------------

# 3. Service 02 --- Complete RC Details

## 3.1 Purpose

Let users retrieve available vehicle registration information using a
registration number. Present technical information in organised sections
rather than a raw API dump.

**URL:** `/vehicle-tools/rc-details`\
**Page title:** Check Vehicle RC Details Online by Number \| Reecomm\
**H1:** Check Vehicle RC Details Online

## 3.2 Hero and lookup content

**Hero heading:** Check Vehicle RC Details Online

**Supporting copy:** Get available vehicle registration details,
specifications, registration information and validity details using your
vehicle number.

**Lookup card heading:** Vehicle RC Lookup\
**Input:** Vehicle Registration Number\
**Placeholder:** Enter vehicle number (e.g. GJ01AB1234)\
**CTA:** Get RC Details

Feature highlights: - Vehicle information - Registration date and RTO -
Vehicle class and fuel type - Registration validity - Available
insurance and PUC information - Registered hypothecation information,
where available

**How it works** 1. Enter your vehicle registration number. 2. Retrieve
available RC information. 3. Review your vehicle details in an organised
report.

## 3.3 Result screen

**Top summary** - Registration number - Make / model, if returned -
Variant, if returned - Vehicle type / class - Fuel type - Manufacturing
year, if returned

**Section A --- Registration information** - Registration date -
Registration state - RTO name / code - Vehicle class - Registration
category - RC validity

**Section B --- Vehicle specifications** - Manufacturer - Model -
Variant - Fuel type - Manufacturing year - Other provider-returned
specifications

**Section C --- Validity and compliance** - Insurance validity, if
returned - PUC validity, if returned - Fitness validity, where
applicable and returned

**Section D --- Finance record** - Hypothecation record status -
Financier name, if returned - Termination record, if returned

Do not show sensitive owner details by default. Do not display an owner
name, address, phone number, chassis number or engine number unless the
provider is authorised to disclose it and the product has a clear,
lawful need.

## 3.4 Dummy result example

All values below are for UI demonstration only:

-   Registration number: GJ01AB1234
-   Registration date: 15 June 2021
-   RTO: Ahmedabad
-   State: Gujarat
-   Vehicle class: LMV
-   Manufacturer: Maruti Suzuki
-   Model: Swift
-   Variant: VXI
-   Fuel: Petrol
-   Manufacturing year: 2021
-   RC validity: 14 June 2036
-   Insurance validity: 14 June 2027
-   PUC validity: 30 October 2026
-   Hypothecation: Not recorded

For a "not recorded" hypothecation response, explain that this does not
independently prove there is no loan or outstanding liability.

## 3.5 Proposed normalised API contract

This is a proposed frontend contract, not an actual provider response:

``` json
{
  "status": {
    "code": 200,
    "type": "success",
    "message": "RC details fetched successfully"
  },
  "data": {
    "rc_number": "GJ01AB1234",
    "registration_date": "2021-06-15",
    "registration_state": "Gujarat",
    "rto_name": "Ahmedabad",
    "vehicle_class": "LMV",
    "registration_type": "Private",
    "manufacturer": "Maruti Suzuki",
    "model": "Swift",
    "variant": "VXI",
    "fuel_type": "Petrol",
    "manufacturing_year": 2021,
    "rc_validity": "2036-06-14",
    "insurance": {
      "validity": "2027-06-14"
    },
    "puc": {
      "validity": "2026-10-30"
    },
    "fitness": {
      "validity": null,
      "applicable": false
    },
    "hypothecation": {
      "status": "Not recorded",
      "financier": null
    },
    "last_updated": "2026-11-25"
  }
}
```

## 3.6 Result states

-   Details retrieved.
-   No matching registration record.
-   Partial information returned.
-   Some fields unavailable.
-   Provider request failed.
-   Additional verification required, if provider requires it.

Render only fields actually returned. Do not infer vehicle model, owner
count, finance status or validity.

## 3.7 SEO

**Meta title:** Check Vehicle RC Details Online by Number \| Reecomm\
**Meta description:** Check available vehicle RC details online using
your registration number. Find vehicle specifications, RTO, registration
date and validity information with Reecomm.

**Primary keyword:** Check vehicle RC details online\
**Secondary keywords:** Vehicle details by number, RC information,
vehicle registration details, RTO details by vehicle number.

**FAQs** 1. How can I check RC details online? 2. Can I check vehicle
details using a registration number? 3. How can I find my vehicle
registration date? 4. Can I check vehicle finance information through
RC? 5. Why are some RC details unavailable?

## 3.8 Reecomm integration

**Heading:** Found the Vehicle Details? Explore Your Next Vehicle.

Looking for a used car or bike? Discover available vehicles and connect
with automobile consultants on Reecomm.

**CTA:** Explore Vehicles

## 3.9 Events

-   `rc_page_view`
-   `rc_search_submit`
-   `rc_search_success`
-   `rc_search_error`
-   `rc_partial_result`
-   `rc_result_view`
-   `rc_report_download`
-   `rc_marketplace_click`

## 3.10 Acceptance criteria

-   Registration input and validation.
-   RC API integration.
-   Organised result sections.
-   Dynamic field rendering.
-   Partial response handling.
-   No-record and API-error states.
-   Mobile responsive.
-   Privacy-safe data display.
-   Optional print/download only if permitted.
-   SEO and analytics.

------------------------------------------------------------------------

# 4. Service 03 --- Vehicle Finance & Hypothecation Check

## 4.1 Purpose

Help users understand available finance-related registration records,
registered hypothecation and financier details, plus the general NOC and
hypothecation-removal process.

**URL:** `/vehicle-tools/finance-check`\
**Page title:** Check Vehicle Finance & Hypothecation Online \| Reecomm\
**H1:** Check Vehicle Finance & Hypothecation Details Online

**Critical product distinction:** RC hypothecation information does not
establish whether a loan is currently active, the outstanding amount or
whether all lender obligations have been fulfilled. Those facts require
confirmation from an authorised lender.

## 4.2 Hero and lookup content

**Hero heading:** Check Vehicle Finance & Hypothecation Details Online

**Supporting copy:** Check available finance records, registered
hypothecation and financier information using your vehicle registration
number.

**Lookup card heading:** Vehicle Finance Check\
**Input:** Vehicle Registration Number\
**Placeholder:** Enter vehicle number (e.g. GJ01AB1234)\
**CTA:** Check Finance Details

Feature highlights: - Hypothecation record - Financier / bank name,
where available - Termination record - Loan closure and NOC guidance

**How it works** 1. Enter your vehicle registration number. 2. Retrieve
available hypothecation information. 3. Review the record and understand
the next steps.

## 4.3 Result screen

**Vehicle identification** - Registration number

**Hypothecation information** - Record status: Registered / No record
returned / Unavailable - Financier name, where returned - Termination
record status - Termination date, where returned

**Loan information** - Loan status: only from an authorised lender
source - Outstanding amount: only from an authorised lender source -
Loan closure date: only when verified

Show a persistent clarification:

"An RC hypothecation record indicates a registered finance-related
interest. It does not independently confirm whether a loan is currently
active or the outstanding loan amount. Contact the financier to verify
loan status and closure."

## 4.4 Dummy result example

-   Registration number: GJ01AB1234
-   Hypothecation: Registered
-   Financier: ABC Bank Ltd.
-   Termination record: Not found
-   Loan outstanding: Not available

Do not label this result "Loan Active". A missing termination record is
not proof of an active loan.

## 4.5 Proposed API contract

``` json
{
  "status": {
    "code": 200,
    "type": "success",
    "message": "Finance details fetched successfully"
  },
  "data": {
    "rc_number": "GJ01AB1234",
    "hypothecation": {
      "is_registered": true,
      "financier_name": "ABC Bank Ltd.",
      "termination_record": false,
      "termination_date": null
    },
    "loan_details": {
      "loan_status": null,
      "outstanding_amount": null,
      "loan_closure_date": null
    },
    "last_updated": "2026-11-25"
  }
}
```

This is a proposed normalised schema, not an actual API response.

## 4.6 Guidance content --- how to remove hypothecation

1.  **Close the vehicle loan:** Confirm all dues and foreclosure
    requirements with the financier.
2.  **Obtain the NOC:** Request the lender's No Objection Certificate
    and applicable closure documents.
3.  **Apply for termination:** Submit the prescribed application and
    documents through the relevant RTO process.
4.  **Verify the updated RC:** Confirm that the registration record
    reflects the updated hypothecation status.

Requirements can vary by state, RTO and case. Present this as general
guidance, not a guarantee of a specific process.

## 4.7 Result states

-   Hypothecation record found.
-   No hypothecation record returned.
-   Termination record available.
-   Finance information unavailable.
-   Partial record returned.
-   Authorised lender verification required for loan status.

## 4.8 SEO

**Meta title:** Check Vehicle Finance & Hypothecation Online \| Reecomm\
**Meta description:** Check available vehicle finance and hypothecation
details online. Find registered financier information and understand
loan closure and NOC requirements with Reecomm.

**Primary keyword:** Vehicle finance check online\
**Secondary keywords:** Check hypothecation status, vehicle loan
details, hypothecation removal, vehicle NOC.

**FAQs** 1. What is hypothecation in a vehicle RC? 2. How can I check
vehicle finance details online? 3. Does hypothecation mean the vehicle
loan is active? 4. How can I remove hypothecation from my RC? 5. What is
an NOC in vehicle finance? 6. Can I sell a vehicle with hypothecation
registered?

## 4.9 Reecomm integration

**Heading:** Planning to Buy a Financed Used Vehicle?

Understand available finance records and ensure the required
documentation is verified before purchase.

**CTA:** Explore Used Vehicles

## 4.10 Events

-   `finance_page_view`
-   `finance_search_submit`
-   `finance_search_success`
-   `finance_record_found`
-   `finance_no_record`
-   `finance_search_error`
-   `finance_guidance_view`
-   `finance_marketplace_click`

## 4.11 Acceptance criteria

-   Registration input and validation.
-   Finance / RC data integration.
-   Hypothecation and termination shown separately.
-   Financier shown only if returned.
-   Loan status and outstanding amount never inferred.
-   NOC and removal guidance included.
-   Loading, partial, no-record and error states.
-   Responsive layout, SEO and analytics.

------------------------------------------------------------------------

# 5. Service 04 --- Insurance Check

## 5.1 Purpose

Let users check available vehicle insurance information, insurer, policy
type and expiry details using a registration number.

**URL:** `/vehicle-tools/insurance-check`\
**Page title:** Check Vehicle Insurance Validity Online \| Reecomm\
**H1:** Check Vehicle Insurance Validity Online

## 5.2 Hero and lookup content

**Hero heading:** Check Vehicle Insurance Validity Online

**Supporting copy:** Find available vehicle insurance information,
policy details and expiry dates using your vehicle registration number.

**Lookup card heading:** Vehicle Insurance Check\
**Input:** Vehicle Registration Number\
**Placeholder:** Enter vehicle number (e.g. GJ01AB1234)\
**CTA:** Check Insurance

Feature highlights: - Insurance status - Insurance provider - Policy
expiry date - Policy type, where available

**How it works** 1. Enter your vehicle registration number. 2. Retrieve
available insurance records. 3. Review policy information and expiry
details.

## 5.3 Result screen

**Insurance report** - Registration number - Status: Valid / Expired /
Unavailable / Unknown - Insurance provider - Policy type - Policy start
date, if returned - Policy expiry date, if returned

### Dummy result example

-   Registration number: GJ01AB1234
-   Provider: ABC General Insurance
-   Policy type: Comprehensive
-   Start date: 15 June 2026
-   Expiry date: 14 June 2027
-   Status: Valid

All values are illustrative. Do not expose a complete policy number
unless the provider permits it and there is a legitimate need.

## 5.4 Proposed API contract

``` json
{
  "status": {
    "code": 200,
    "type": "success",
    "message": "Insurance details fetched successfully"
  },
  "data": {
    "rc_number": "GJ01AB1234",
    "insurance": {
      "provider": "ABC General Insurance",
      "policy_number": null,
      "policy_type": "Comprehensive",
      "start_date": "2026-06-15",
      "expiry_date": "2027-06-14",
      "status": "Valid"
    },
    "last_updated": "2026-11-25"
  }
}
```

## 5.5 Result states

-   **Valid:** Display provider, policy type and expiry.
-   **Expired:** Clearly state that the returned policy record is
    expired; advise user to confirm current coverage with the insurer.
-   **No record:** No matching insurance record was returned.
-   **Unavailable:** Provider could not retrieve insurance information.
-   **Partial:** Display available fields and mark others unavailable.

An unavailable record must never be presented as proof that a vehicle is
uninsured.

## 5.6 Educational content

**Third-party insurance:** Covers eligible third-party liabilities
arising from an insured vehicle accident. It does not cover damage to
the user's own vehicle.

**Comprehensive insurance:** Combines third-party liability cover with
own-damage coverage, subject to policy terms, exclusions and conditions.

Actual coverage depends on the individual policy and add-ons.

## 5.7 Optional expiry reminder

1.  User selects **Set Expiry Reminder**.
2.  User signs in or provides the minimum contact detail required.
3.  User chooses reminder timing.
4.  User gives explicit consent.
5.  Reecomm sends a reminder using a supported notification channel.

This must remain optional and must not block a basic insurance lookup.

## 5.8 SEO

**Meta title:** Check Vehicle Insurance Validity Online \| Reecomm\
**Meta description:** Check vehicle insurance validity online using your
registration number. Find available insurer details, policy information
and expiry dates with Reecomm.

**Primary keyword:** Check vehicle insurance online\
**Secondary keywords:** Car insurance validity check, vehicle insurance
expiry check, insurance details by vehicle number.

**FAQs** 1. How can I check vehicle insurance validity online? 2. How
can I check car insurance expiry by registration number? 3. Can I check
the insurance provider using a vehicle number? 4. What is the difference
between third-party and comprehensive insurance? 5. What should I do if
my vehicle insurance has expired?

## 5.9 Reecomm integration

**Heading:** Looking for Your Next Vehicle?

Before purchasing a used vehicle, review the available insurance
information and explore cars and bikes listed on Reecomm.

**CTA:** Explore Used Vehicles

## 5.10 Events

-   `insurance_page_view`
-   `insurance_search_submit`
-   `insurance_search_success`
-   `insurance_expired_result`
-   `insurance_no_record`
-   `insurance_search_error`
-   `insurance_reminder_click`
-   `insurance_marketplace_click`

## 5.11 Acceptance criteria

-   Registration input and validation.
-   Insurance API integration.
-   Provider and policy details displayed where available.
-   Valid, expired, unavailable and partial states.
-   Optional expiry reminder flow.
-   No unsupported insurance status claims.
-   Responsive UI, SEO and analytics.

------------------------------------------------------------------------

# 6. Service 05 --- PUC & Fitness Check

## 6.1 Purpose

Help users check available Pollution Under Control (PUC) certificate and
vehicle fitness information. Keep both checks on one landing page but
display them as separate result cards.

**URL:** `/vehicle-tools/puc-fitness-check`\
**Page title:** Check Vehicle PUC & Fitness Certificate Online \|
Reecomm\
**H1:** Check Vehicle PUC & Fitness Certificate Status

## 6.2 Hero and lookup content

**Hero heading:** Check Vehicle PUC & Fitness Certificate Status

**Supporting copy:** Check available pollution certificate and vehicle
fitness information using your vehicle registration number.

**Lookup card heading:** Vehicle Compliance Check\
**Input:** Vehicle Registration Number\
**Placeholder:** Enter vehicle number (e.g. GJ01AB1234)\
**CTA:** Check PUC & Fitness

Feature highlights: - PUC certificate status - PUC expiry date - Fitness
certificate status - Fitness validity, where applicable

**How it works** 1. Enter your vehicle registration number. 2. Retrieve
available PUC and fitness records. 3. Review certificate validity and
renewal guidance.

## 6.3 Result screen

Display two independent cards.

**PUC Certificate** - Availability - Certificate number, if returned -
Test date, if returned - Valid-until date, if returned - Status

**Fitness Certificate** - Applicability - Record availability -
Certificate number, if returned - Valid-until date, if returned -
Status - Vehicle category, if returned

### Dummy result example

**PUC** - Certificate number: PUC123456789 - Test date: 20 Nov 2026 -
Valid until: 20 May 2027 - Status: Valid

**Fitness** - Status: Valid - Valid until: 14 June 2027 - Applicability:
Applicable

All values are illustrative. Do not apply one universal fitness validity
rule to every vehicle category.

## 6.4 Proposed API contract

``` json
{
  "status": {
    "code": 200,
    "type": "success",
    "message": "Vehicle compliance details fetched"
  },
  "data": {
    "rc_number": "GJ01AB1234",
    "puc": {
      "available": true,
      "certificate_number": "PUC123456789",
      "test_date": "2026-11-20",
      "valid_until": "2027-05-20",
      "status": "Valid"
    },
    "fitness": {
      "applicable": true,
      "available": true,
      "certificate_number": "FIT123456",
      "valid_until": "2027-06-14",
      "status": "Valid"
    },
    "last_updated": "2026-11-25"
  }
}
```

This is a proposed normalised contract, not an actual provider response.

## 6.5 Result states

-   Valid certificate.
-   Expired certificate.
-   No record returned.
-   Not applicable to vehicle category.
-   Information unavailable.
-   Partial response.
-   Provider error.

Do not treat a missing PUC or fitness record as proof of non-compliance
without confirming what the source response means.

## 6.6 Renewal guidance

**How to renew / update PUC information** - Follow the applicable
authorised PUC testing process. - Complete the required test at an
authorised centre. - Retain the certificate and verify the updated
record.

**How to renew / update fitness information** - Check the applicable
vehicle category and current requirements. - Follow the relevant
government / RTO process. - Complete inspection or testing where
required. - Verify the updated registration record.

Requirements and validity can vary by vehicle category, state and
applicable regulations. Keep guidance general unless the current
official requirements have been verified.

## 6.7 Official service links

-   PUC services: https://puc.parivahan.gov.in/puc/
-   Vehicle services: https://vahan.parivahan.gov.in/vahanservice/

Open official services in a clear external-navigation flow. Do not imply
Reecomm itself issues certificates.

## 6.8 SEO

**Meta title:** Check PUC & Fitness Certificate Online \| Reecomm\
**Meta description:** Check available vehicle PUC and fitness
certificate details online. Find certificate validity, expiry
information and renewal guidance with Reecomm.

**Primary keyword:** Check PUC status online\
**Secondary keywords:** PUC validity check, PUC expiry date, vehicle
fitness certificate check.

**FAQs** 1. How can I check PUC validity online? 2. How can I check my
PUC certificate expiry date? 3. What is a vehicle fitness certificate?
4. Which vehicles require a fitness certificate? 5. What should I do if
my PUC certificate has expired? 6. How can I renew my vehicle fitness
certificate?

## 6.9 Reecomm integration

**Heading:** Getting Ready to Sell Your Vehicle?

Get your vehicle documents organised before listing your car or bike.

**CTA:** Sell Your Vehicle

## 6.10 Events

-   `puc_fitness_page_view`
-   `puc_fitness_search_submit`
-   `puc_fitness_search_success`
-   `puc_result_valid`
-   `puc_result_expired`
-   `fitness_result_valid`
-   `fitness_result_expired`
-   `puc_fitness_no_record`
-   `puc_fitness_search_error`
-   `official_portal_click`
-   `puc_fitness_marketplace_click`

## 6.11 Acceptance criteria

-   Registration input and validation.
-   PUC and fitness data integration.
-   Separate result cards.
-   Applicable / not applicable distinction.
-   Valid, expired, unavailable and partial states.
-   Additional secure verification if required by provider.
-   Official portal links.
-   Responsive layout, SEO and analytics.

------------------------------------------------------------------------

# 7. Service 06 --- Used Vehicle Price Estimator

## 7.1 Purpose

Let users estimate the market value of a used car or bike based on
vehicle details, usage, condition and location. Connect owners to the
seller journey and buyers to comparable Reecomm listings.

**URL:** `/vehicle-tools/used-vehicle-valuation`\
**Page title:** Used Car & Bike Valuation Online --- Estimate Resale
Price \| Reecomm\
**H1:** Used Car & Bike Valuation Online

**Product objective:** This is the most commercially connected utility.
The estimate should be useful in its own right; selling and browsing
actions should follow naturally from the result.

## 7.2 Hero content

**Hero heading:** Find Out What Your Used Vehicle Could Be Worth

**Supporting copy:** Get an estimated market value for your car or bike
based on its model, age, kilometres driven, condition and location.

**Primary CTA:** Get Vehicle Valuation\
**Supporting note:** Free estimate · No sign-up required

Add a clear disclaimer: "The estimate is indicative, not a guaranteed
selling price or formal vehicle appraisal."

## 7.3 Multi-step form

Use a multi-step form instead of showing all fields at once. Show
progress, preserve answers when going back and allow users to edit
previous steps.

### Step 1 --- Vehicle type

Question: **What do you want to value?**

Options: - Car - Bike

The selected type determines the catalogue and relevant fields.

### Step 2 --- Vehicle details

  Field                Input                           Required
  -------------------- ------------------------------- -----------------------------
  Brand                Searchable dropdown             Yes
  Model                Dependent searchable dropdown   Yes
  Variant              Dependent dropdown              Where available
  Manufacturing year   Dropdown                        Yes
  Fuel type            Dropdown                        Where applicable
  Transmission         Dropdown                        Where applicable
  Engine capacity      Dropdown                        For bikes, where applicable

Do not show car-specific fields on the bike flow or vice versa.

### Step 3 --- Usage and condition

  Field               Input                                  Required
  ------------------- -------------------------------------- ----------
  Kilometres driven   Numeric input                          Yes
  Vehicle condition   Single-select cards                    Yes
  Previous owners     Dropdown                               Optional
  Accident history    Yes / No / Not sure                    Optional
  Service history     Available / Not available / Not sure   Optional

Condition options: - **Excellent:** Very well maintained, minimal
wear. - **Good:** Normal wear, mechanically sound. - **Average:**
Visible wear; minor repairs may be needed. - **Needs Repairs:**
Noticeable issues or repairs required.

### Step 4 --- Location

  Field   Input                 Required
  ------- --------------------- ----------
  State   Dropdown              Yes
  City    Searchable dropdown   Yes

Location helps account for differences in local market supply and
demand.

**Form actions:** Back / Continue / Get My Estimate

Do not make phone number, email or account creation mandatory for a
basic estimate. Ask for contact details only if the user requests a
consultant callback or another feature that genuinely needs them.

## 7.4 Valuation result screen

Show the estimated range before lengthy explanations.

### Dummy result example

**Your estimated vehicle value:** ₹4.20 lakh -- ₹4.70 lakh\
**Estimated midpoint:** ₹4.45 lakh\
**Confidence:** Medium

Vehicle summary: - Example car / model / variant - Year: 2022 - Driven:
35,000 km - Condition: Good - Location: Example city

These numbers are illustrative only and must never be shown as a real
estimate in production.

### Result sections

1.  **Estimated price range:** Low, midpoint and high estimate.
2.  **Vehicle summary:** User-submitted vehicle details.
3.  **Comparable vehicles:** Similar Reecomm listings, where available.
4.  **Price factors:** Explain the main positive and negative factors.
5.  **Estimate information:** Date generated, data coverage and
    confidence level.

For comparable listings, show: - Vehicle name, model and variant -
Manufacturing year - Kilometres driven - Asking price - Location -
Listing link

Do not label listing prices as actual transaction prices. If Reecomm
only has asking-price data, state that clearly.

## 7.5 Valuation engine requirements

Do not build the estimator as a simple depreciation calculator and
present the result as a market valuation.

Use, where available: - Vehicle catalogue data: brand, model, variant,
year, fuel and transmission. - Market data: comparable vehicles and,
where available, completed-sale prices. - User inputs: kilometres,
condition, ownership and service history. - Location: city-level demand
and supply. - Vehicle-specific adjustments: accident history,
documentation and other relevant factors.

**Data distinction** - Completed transaction prices are evidence of
realised market value. - Listing prices show seller asking prices, not
final transaction values. - Depreciation models can provide a baseline,
but must not be presented as transaction-backed market value.

If Reecomm initially has only listing data, label the output as an
**estimated asking-price range based on comparable listings**.

### Confidence and insufficient-data rules

  -----------------------------------------------------------------------
  Data situation                      Behaviour
  ----------------------------------- -----------------------------------
  Strong comparable data              Show range with high confidence

  Limited comparable data             Show wider range and medium / low
                                      confidence

  No reliable comparables             Do not generate a misleading number

  Rare / discontinued variant         Offer consultant-assisted
                                      evaluation

  Missing optional inputs             Calculate only if supported;
                                      disclose limitations
  -----------------------------------------------------------------------

Never invent a valuation simply to ensure every user receives a number.

## 7.6 Proposed valuation API

**Endpoint:** `POST /api/v1/vehicle-valuation/estimate`

Supporting catalogue endpoints, if needed: -
`GET /api/v1/vehicle-catalogue/brands?type=car` -
`GET /api/v1/vehicle-catalogue/models?brand=Hyundai` -
`GET /api/v1/vehicle-catalogue/variants?model=Creta` -
`GET /api/v1/vehicle-valuation/comparables?valuation_id=VAL123456`

### Request example

``` json
{
  "vehicle_type": "car",
  "brand": "Hyundai",
  "model": "Creta",
  "variant": "SX",
  "manufacturing_year": 2022,
  "fuel_type": "petrol",
  "transmission": "manual",
  "kilometres_driven": 35000,
  "condition": "good",
  "previous_owners": 1,
  "accident_history": "no",
  "service_history": "available",
  "location": {
    "state": "Gujarat",
    "city": "Ahmedabad"
  }
}
```

### Response example

``` json
{
  "success": true,
  "data": {
    "valuation_id": "VAL123456",
    "vehicle": {
      "vehicle_type": "car",
      "brand": "Hyundai",
      "model": "Creta",
      "variant": "SX",
      "year": 2022
    },
    "valuation": {
      "currency": "INR",
      "estimated_low": 420000,
      "estimated_high": 470000,
      "estimated_midpoint": 445000,
      "confidence": "medium",
      "valuation_basis": "comparable_listing_data"
    },
    "market_data": {
      "comparable_count": 18,
      "data_coverage": "moderate",
      "last_updated": "2026-11-25"
    },
    "price_factors": [
      {
        "factor": "kilometres_driven",
        "impact": "negative",
        "description": "Mileage considered in the estimate"
      },
      {
        "factor": "service_history",
        "impact": "positive",
        "description": "Service records may improve buyer confidence"
      }
    ],
    "comparable_listings": [],
    "generated_at": "2026-11-25T12:00:00+05:30"
  }
}
```

All values are dummy examples. Production values must be calculated from
actual supported data.

## 7.7 Result-page conversion strategy

### Primary CTA --- vehicle owner

**Heading:** Want to Sell Your Vehicle?

Get your vehicle in front of potential buyers on Reecomm.

**CTA:** Sell Your Vehicle

Continue to the existing Reecomm seller journey.

### Secondary CTA --- buyer

**Heading:** Looking to Buy a Similar Vehicle?

Explore comparable cars and bikes listed on Reecomm.

**CTA:** Explore Similar Vehicles

### Optional assisted route

For low-confidence estimates, offer **Request a Consultant Evaluation**.
Do not promise a guaranteed price or instant purchase offer.

## 7.8 SEO

**Meta title:** Used Car & Bike Valuation Online --- Estimate Resale
Price \| Reecomm\
**Meta description:** Estimate your used car or bike's market value
online. Check resale value based on model, year, kilometres, condition
and city with Reecomm.

**Primary keywords:** Used car valuation, used bike valuation.\
**Secondary keywords:** Used vehicle price calculator, used car resale
value, second hand car price, second hand bike price, vehicle valuation
online.

**FAQs** 1. Is Reecomm's vehicle valuation free? 2. How is the resale
value of a used car calculated? 3. Can I check the value of my used
bike? 4. Does kilometres driven affect resale value? 5. Is the online
valuation the final selling price? 6. Can I sell my vehicle through
Reecomm after checking its value?

### Supporting content

**What Determines Your Vehicle's Resale Value?**

-   Vehicle age: Manufacturing year helps establish vehicle age and
    depreciation.
-   Kilometres driven: Mileage indicates how extensively the vehicle has
    been used.
-   Vehicle condition: Mechanical and physical condition can influence
    resale value.
-   Ownership history: Previous ownership can affect buyer confidence.
-   Local market demand: Demand and availability of similar vehicles can
    influence pricing.
-   Model and variant: Variants, features, fuel types and transmissions
    can have different resale values.

**How Does Reecomm's Vehicle Valuation Work?** 1. Select car or bike. 2.
Enter vehicle details, usage and condition. 3. Select location. 4. Get
an indicative estimated market value.

**Is the Estimated Price Guaranteed?**

No. The online estimate is an indicative market reference based on
available vehicle and market data. The final selling price may differ
after physical inspection, document verification, buyer negotiation and
market assessment.

## 7.9 Events

-   `valuation_page_view`
-   `valuation_step_started`
-   `valuation_step_completed`
-   `valuation_submit`
-   `valuation_success`
-   `valuation_insufficient_data`
-   `valuation_error`
-   `valuation_result_view`
-   `valuation_comparable_click`
-   `valuation_sell_cta_click`
-   `valuation_marketplace_click`
-   `valuation_consultant_click`

Do not send registration numbers or personal information into analytics.

## 7.10 UI states

-   Initial vehicle type selection.
-   Loading / calculating estimate.
-   Successful estimate.
-   Low-confidence estimate.
-   Insufficient market data.
-   API error / retry.
-   Invalid input.
-   No comparable listings.

## 7.11 Acceptance criteria

-   Car and bike selection.
-   Dependent brand / model / variant catalogue.
-   Relevant fields shown for each vehicle type.
-   Form validation and back navigation preserving values.
-   Estimate range and midpoint returned when supported.
-   Confidence and data coverage displayed.
-   No fabricated estimate for insufficient data.
-   Comparable listings relevant to vehicle and location.
-   Asking prices distinguished from transaction prices.
-   Sell and Explore CTAs.
-   Analytics and responsive design.
-   SEO-indexable landing page; individual valuation results must not be
    indexed.

## 7.12 Phased delivery

**Phase 1 --- MVP** - Car and bike valuation forms. - Vehicle catalogue
integration. - Reecomm listing-based comparables. - Indicative price
range. - Basic confidence indicator. - Sell and Explore CTAs.

**Phase 2 --- Improved valuation engine** - Actual transaction data,
where available. - Better condition and ownership adjustments. - More
granular city-level pricing. - Consultant-assisted inspection. -
Improved confidence scoring and valuation history.

------------------------------------------------------------------------

# 8. Cross-tool navigation and natural conversion

## 8.1 Related-tool links

Add small contextual links between relevant pages. Avoid a large
unrelated grid inside every result.

  Current page      Related tool
  ----------------- --------------------------------
  E-Challan         RC Details
  RC Details        Finance Check, Insurance Check
  Finance Check     RC Details
  Insurance Check   RC Details, PUC & Fitness
  PUC & Fitness     RC Details, Insurance Check
  Valuation         RC Details, Finance Check

## 8.2 Contextual Reecomm CTAs

  Tool              Best-fit CTA
  ----------------- ----------------------------------------------
  E-Challan         Explore Used Vehicles
  RC Details        Explore Vehicles
  Finance Check     Explore Used Vehicles
  Insurance Check   Explore Used Vehicles
  PUC & Fitness     Sell Your Vehicle
  Price Estimator   Sell Your Vehicle / Explore Similar Vehicles

Use existing Reecomm routes and preserve the user's context where
technically appropriate. Do not invent routes; confirm them with the
product team.

## 8.3 Conversion principles

-   Complete the user's requested task before presenting a commercial
    CTA.
-   Do not interrupt results with popups.
-   Do not force login for free lookups.
-   Make seller conversion strongest on the valuation and PUC / fitness
    journeys.
-   Make buyer marketplace conversion strongest on RC, finance and
    insurance journeys.
-   Measure CTA clicks and downstream completed actions, not just page
    views.

------------------------------------------------------------------------

# 9. Privacy, security and compliance requirements

These tools may process vehicle registration details and information
associated with vehicle owners. Treat the data as sensitive operational
information.

1.  Confirm provider permissions, lawful purpose and permitted fields
    before exposing any response.
2.  Minimise collection and display of personal information.
3.  Do not show masked or unmasked owner names, addresses, phone
    numbers, chassis numbers or engine numbers unless explicitly
    authorised and necessary.
4.  Never put registration numbers, owner details or lookup responses in
    public URLs.
5.  Do not send personal or vehicle identifiers to analytics,
    advertising pixels or public logs.
6.  Apply access control, rate limiting, abuse prevention and secure
    transport.
7.  Define retention and deletion rules for lookup logs and generated
    reports.
8.  Do not expose API keys or provider credentials in frontend code.
9.  Use server-side API calls for provider integrations.
10. Clearly distinguish provider-returned facts, calculated summaries
    and general educational guidance.
11. Do not represent Reecomm as a government portal or lender.
12. Make external payment and government links clearly identifiable.

------------------------------------------------------------------------

# 10. Suggested implementation sequence

## Phase A --- Shared foundation

-   Shared Vehicle Tools navigation and page template.
-   Registration input component.
-   API loading / error / partial / no-record states.
-   Result card and status components.
-   SEO metadata and analytics foundation.
-   Privacy and logging rules.

## Phase B --- Lookup tools

1.  E-Challan Check.
2.  Complete RC Details.
3.  Finance & Hypothecation Check.
4.  Insurance Check.
5.  PUC & Fitness Check.

The order can change based on API readiness and provider permissions.

## Phase C --- Valuation

-   Vehicle catalogue.
-   Multi-step form.
-   Valuation engine.
-   Comparable listing integration.
-   Confidence and insufficient-data logic.
-   Seller and buyer conversion journeys.

## Phase D --- QA and launch

-   Test success, no-record, partial and provider-failure responses.
-   Verify every field against real provider payloads.
-   Test desktop, tablet and mobile.
-   Validate SEO metadata, canonical URLs and indexing rules.
-   Verify analytics events and downstream conversions.
-   Security and privacy review.
-   Test all official external links.

------------------------------------------------------------------------

# 11. Open decisions before production

These are intentionally marked as decisions, not assumed capabilities.

  -----------------------------------------------------------------------
  Decision                            Owner / dependency
  ----------------------------------- -----------------------------------
  E-Challan official payment route    Product / provider

  RC API fields and permitted         API provider / compliance
  disclosure                          

  Owner details policy                Product / legal

  Insurance data source and field     API provider
  coverage                            

  PUC lookup requirements, including  API provider
  chassis verification                

  Fitness data availability by        API provider
  vehicle category                    

  Lender-authorised loan status       Finance partner
  verification                        

  Vehicle catalogue source            Product / engineering

  Valuation data source and           Product / data / engineering
  methodology                         

  Comparable listing matching rules   Marketplace / engineering

  Report download and retention       Product / compliance
  policy                              

  Reminder delivery channel and       Product / engineering
  consent                             
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 12. Definition of done

A Vehicle Tool page is ready to launch only when:

-   The landing page matches the shared Reecomm design system.
-   The hero, lookup / form, result, helpful content and relevant CTA
    are implemented.
-   Real API capability and field mapping are confirmed.
-   No dummy data is exposed as a real result.
-   All relevant states are implemented and tested.
-   Privacy and provider permissions are reviewed.
-   SEO metadata and internal links are in place.
-   Analytics events are verified.
-   Mobile and desktop QA is complete.
-   The downstream Reecomm action works end to end.

**Product principle:** Reecomm Vehicle Tools should first solve the
user's problem. The marketplace connection should be a useful next step,
not an interruption.
