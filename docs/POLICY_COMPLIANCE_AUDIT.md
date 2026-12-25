# OHIRAA Policy Compliance Audit (Internal)

Authoritative supplied documents:
- `e:\OHIRA others\TERMS OF USE.docx` (26 sections; no effective date)
- `e:\OHIRA others\privacy policy ohiraa.docx` (23 sections; no effective date)

---

## 1. Missing Information Requiring Company Confirmation
Removed from public `[FILL IN: ...]` display in `src/lib/policies.ts` and tracked here for legal/business completion:

### Privacy Policy (`privacy policy ohiraa.docx`)
- **Section 2.1 (Responsible Business):**
  - Full registered LLP name (as shown in MCA records)
  - LLP Identification Number (LLPIN)
  - Full registered office address
  - Official website URL
  - Privacy email address
  - Customer support email address
  - Telephone / WhatsApp number (+ country code)
- **Section 2.3 (Grievance Officer):**
  - Name / designation of Grievance Officer
  - Email address(es) of contact point
  - Mailing address (if different from registered office)
  - Complaint procedure / response timeline
- **Section 8 (Marketing Opt-Out):** Privacy / customer support email address
- **Section 10 (Third-Party Service Providers):** Payment gateway name, email/SMS provider names, CAD/manufacturing partner names or categories, delivery/logistics providers (also verify whether Google Analytics and Meta Pixel are actually deployed)
- **Section 11 (International Data Transfers):** Confirmed countries/regions list after reviewing vendor terms
- **Section 13 (Retention Periods):** Retention periods for custom design references/CADs, closed accounts, orders/invoices/tax records, payments/refunds/disputes, marketing consent/suppression, and cookies/analytics IDs
- **Section 14 (Data Security):** Specific implemented security measures confirmed by IT/developer
- **Section 15.1 (Data Requests):** Privacy email address and optional privacy request form URL
- **Section 16 (Children & Minors):** Privacy email address
- **Section 17 (Automated Decision-Making):** Confirmation of whether automated fraud/eligibility/pricing decisions have legal or equivalent effects
- **Section 19 (Do Not Sell or Share):** Opt-out URL or legal rationale if not required
- **Section 23 (OHIRAA Contact):** Legal entity name, privacy email, customer service email, phone & WhatsApp number, registered office address, grievance officer name/designation & email

### Internal Draft Notes Removed from Public Display
- Section 2.3: `"Please fill in all fields:"`
- Section 7: `"OH IRAA OPERATIONAL CHECK — Establish the actual manufacturers, the CAD services and production partners that customer information will be shared with."`
- Section 12.4: `"Prior to going live OHIRAA needs to ensure that any non-essential Cookies and Advertising Tags..."`
- Section 19: `"Prior to publishing this Privacy Policy, OHIRAA needs to first determine whether there is any data collected by Meta Pixel..."`

---

## 2. Source Document Inconsistencies Requiring Legal Review
1. **Privacy Policy internal contradiction on customer photos & consent:**
   - **Section 3.10** states: *"Your consent to send an inquiry picture shall be deemed to be the consent to use the picture for our advertisements."*
   - **Section 1.4** (*No implied consent*), **Section 7** (*"The provision of an image... is not an endorsement to the publication of such images by us"*), and **Section 18** (*"OHIRAA will obtain all necessary consents or legal grounds prior to such use"*) contradict deemed consent.
2. **Privacy Policy Section 9 last bullet:** Truncated at `"purchasers, investors, successor or professional"`.
3. **Privacy Policy Section 12 numbering:** Jumps from `12.2` directly to `12.4` (`12.3` missing).
4. **Terms of Use Section 17 misplaced paragraphs:** First two paragraphs under *Returns, Refunds and Exchanges* discuss *international shipping documentation & customs clearance* (belong under Section 16).
5. **Terms of Use Section 2, paragraph 2:** Contains tentative/draft first-person phrasing (*"I believe that the main purpose..."*, *"It looks like there is some need..."*, *"Specifications in some cases seem to be rather vague..."*).
6. **Terms of Use Section 10:** References *"Privacy Policy and Data Protection Act of OHIRAA"*.
7. **Missing standalone policies:** Terms & Conditions, Free & Secure Shipping, Return Policy (exact return window/days), Lifetime Exchange (percentages/valuation), Cancellation Policy (charges/deadlines), Refund & Return (timelines), Authenticity & Warranty (warranty duration/coverage).
8. **Missing effective / last updated dates** on both documents.
9. **Footer contact details needing confirmation:** `support@ohira.com` (one `a` vs domain `ohiraa.com`), `+91 98725686910` (11 digits after `+91`), `Surat - 304510` (verify Surat PIN code).

---

## 3. Unsupported Claims Removed from Public Storefront
- `chrome.tsx`: Removed `"Complimentary Insured Delivery"` and `"Lifetime Exchange & Buyback Assurance — Certified Brilliance"` from header announcement bar.
- `cart-context.tsx`: Removed `"Complimentary insured delivery across India on orders over $160"` and `"Complimentary signature gift box & 30-day effortless returns"` from cart drawer promos; wired strictly to `POLICY_SUMMARIES`.
- `checkout-page.tsx`: Removed `"Complimentary insured delivery"` and `"Delivery: Complimentary"`; replaced with `"Confirmed with order"` referencing `POLICY_SUMMARIES.shipping`.
- `eternal-solis-product.tsx`: Removed `"Complimentary insured delivery"`, `"7-day effortless returns"`, `"lifetime exchange"`, and `"FREE 30-DAY RETURNS ... complimentary pickup"` accordions; replaced with centralized `POLICY_SUMMARIES.shipping` & `POLICY_SUMMARIES.returns` + deep links to `/policies`.
- `home-sections.tsx`: Removed `"Lifetime exchange & buyback"`, `"7-day return policy"`, `"Complimentary Delivery"`, `"Free Worldwide Shipping"`, `"Easy Returns & Lifetime Care"`, and unsupported `"BIS hallmarked and carries a unique HUID number"` FAQ claim.
- `journal-articles.ts`: Removed `"7-day return policy"`, `"lifetime exchange and buyback"`, `"complimentary insured delivery"`, and `"complimentary delivery"` claims.
- `product-attributes.ts`: Removed `"complimentary"` from `"complimentary sizing check"`.
