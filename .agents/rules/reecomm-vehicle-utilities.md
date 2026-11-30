# Reecomm Vehicle Utilities & Hero Integration Rules

## 1. Hero Filter Bar Structure
- The Hero search component incorporates 4 top tabs: Cars, Bikes, Consultants, and Vehicle Tools.
- Maintain Reecomm liquid glass / dark glassmorphic styling (`backdrop-blur-2xl`, translucent borders, blue accents) instead of flat white cards.
- Quick links to the 6 vehicle tools must appear directly below the search container.

## 2. 6 Vehicle Tools Endpoints & Contracts
1. `/vehicle-tools/e-challan-check`: E-Challan check by vehicle registration number. Must support violator, offence, penalty, court, and status.
2. `/vehicle-tools/rc-details`: Full RC lookup including owner (masked), vehicle specs, registration RTO, validity, and hypothecation status.
3. `/vehicle-tools/finance-check`: Hypothecation check, bank NOC guidance, loan closure checklist.
4. `/vehicle-tools/insurance-check`: Policy validity, insurer, expiry alerts.
5. `/vehicle-tools/puc-fitness-check`: PUC certificate & fitness validity.
6. `/vehicle-tools/used-vehicle-valuation`: Multi-step resale price estimator (Car/Bike -> details -> usage/condition -> city -> price range).

## 3. SEO & Conversion Guardrails
- Landing pages have unique meta titles, descriptions, FAQs, and how-to guides.
- Results pages for individual registration numbers must NOT be publicly indexed.
- Seamless contextual CTA to explore vehicles or list as a seller.

