export type PolicyGroupId = "shopping" | "delivery-and-returns" | "care-and-assurance";

export type PolicySourceStatus = "complete" | "partial-from-terms-of-use" | "pending";

export type PolicyBlock =
  | { type: "paragraph"; text: string }
  | { type: "subheading"; label?: string; text: string }
  | { type: "list"; style: "unordered" | "ordered"; items: string[] }
  | { type: "table"; headers?: string[]; rows: string[][] };

export interface PolicySection {
  id: string;
  number?: string;
  heading: string;
  blocks: PolicyBlock[];
}

export interface PolicyDocument {
  id: string;
  slug: string;
  title: string;
  groupId: PolicyGroupId;
  sourceStatus: PolicySourceStatus;
  effectiveDate?: string;
  lastUpdated?: string;
  seoTitle: string;
  seoDescription: string;
  note?: string;
  noteLink?: { label: string; href: string };
  sections: PolicySection[];
}

export interface PolicyGroup {
  id: PolicyGroupId;
  title: string;
  policies: PolicyDocument[];
}

/**
 * Complete Privacy Policy sourced from "privacy policy ohiraa.docx" (23 sections).
 * Public-facing version: internal To be confirmed by OHIRAA markers and editorial draft notes
 * have been replaced with neutral confirmation phrasing. Full missing-item register
 * is maintained internally in docs/POLICY_COMPLIANCE_AUDIT.md.
 */
export const privacyPolicySections: PolicySection[] = [
  {
    "id": "privacy-policy-1",
    "number": "1",
    "heading": "INTRODUCTION AND SCOPE",
    "blocks": [
      {
        "type": "subheading",
        "label": "1.1",
        "text": "Our commitment to privacy"
      },
      {
        "type": "paragraph",
        "text": "OHIRAA (\"OHIRAA”, \"we\", \"our\" or \"us\") is a fine-jewellery brand providing fine-jewellery and services associated with fine-jewellery, such as jewellery with precious metal and natural/lab grown diamonds/gemstones. Privacy is very important to us. Our intention with personal data is collecting only relevant information provided by the user, explaining the use of said information, ensuring protection and keeping the information for as long as is reasonable or legally required."
      },
      {
        "type": "subheading",
        "label": "1.2",
        "text": "When this policy applies"
      },
      {
        "type": "paragraph",
        "text": "This Policy is applicable to personal data processed in connection with:"
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "visiting, browsing or using the website ohiraa.com and its features;",
          "viewing jewellery collections, product pages, images, editorial content or advertisements;",
          "making inquiries on products, request price/quote/recommendation;",
          "discussion of custom jewellery, modification of a design, personalization, size requests and manufacturing processes;",
          "communication via email, WhatsApp, telephone, SMS, websites forms, or any social media channels;",
          "setting up or using an OHIRAA account feature if applicable and using guest checkout facility;",
          "making, payment, delivery, return or exchange of orders or any other request assistance regarding your order;",
          "subscribing or engaging with marketing material and surveys and writing reviews;",
          "advertising, analytics, service providers and third-party digital platforms;"
        ]
      },
      {
        "type": "subheading",
        "label": "1.3",
        "text": "Third party services"
      },
      {
        "type": "paragraph",
        "text": "Our website or communications may contain links to third-party services, including social networks, payment services, shipping services or other websites outside our control. How those third parties collect or process personal information is controlled by their privacy policies. We do not have control over third-party independent entities' privacy practices. We advise reviewing their privacy policies prior to giving your information to them directly."
      },
      {
        "type": "subheading",
        "label": "1.4",
        "text": "No implied consent"
      },
      {
        "type": "paragraph",
        "text": "Your visit to the website and/or access to this Policy does not imply that you have granted consent for all the purposes and ways of usage of your information. We will separately seek your consent to processing that requires it through some special action of preference settings."
      }
    ]
  },
  {
    "id": "privacy-policy-2",
    "number": "2",
    "heading": "ABOUT US",
    "blocks": [
      {
        "type": "subheading",
        "label": "2.1",
        "text": "Responsible business"
      },
      {
        "type": "paragraph",
        "text": "This policy applies to our responsible business - the legal entity which runs OHIRAA and defines the purpose and ways of processing personal information, except the terminology of applicable law to you."
      },
      {
        "type": "table",
        "headers": [
          "Business detail",
          "Information about OHIRAA"
        ],
        "rows": [
          [
            "Brand name",
            "OHIRAA"
          ],
          [
            "Legal entity name",
            "To be confirmed by OHIRAA"
          ],
          [
            "Structure of the business",
            "Limited Liability Partnership (LLP)"
          ],
          [
            "LLPIN",
            "To be confirmed by OHIRAA"
          ],
          [
            "Registered office",
            "To be confirmed by OHIRAA"
          ],
          [
            "Country of incorporation",
            "India"
          ],
          [
            "URL of the official website",
            "To be confirmed by OHIRAA"
          ],
          [
            "Privacy email",
            "To be confirmed by OHIRAA"
          ],
          [
            "Customer support email",
            "To be confirmed by OHIRAA"
          ],
          [
            "Telephone/WhatsApp number",
            "To be confirmed by OHIRAA"
          ]
        ]
      },
      {
        "type": "subheading",
        "label": "2.2",
        "text": "Privacy-related requests and complaints"
      },
      {
        "type": "paragraph",
        "text": "If you have any inquiries, requests related to access/correction/deletion of your information or withdrawing consent, making an objection or a complaint regarding your privacy protection - feel free to contact us at the privacy email provided. Describe your request and provide necessary additional information."
      },
      {
        "type": "subheading",
        "label": "2.3",
        "text": "Grievance contact"
      },
      {
        "type": "paragraph",
        "text": "As per requirement of applicable law, OHIRAA appoints and publishes information about the Grievance officer, privacy representative and other contact person."
      },
      {
        "type": "table",
        "headers": [
          "Grievance detail",
          "Information"
        ],
        "rows": [
          [
            "Name/designation of the contact",
            "To be confirmed by OHIRAA"
          ],
          [
            "Contact via email",
            "To be confirmed by OHIRAA"
          ],
          [
            "Mailing Address",
            "To be confirmed by OHIRAA"
          ],
          [
            "Complaint Procedure / Time for Response",
            "To be confirmed by OHIRAA"
          ]
        ]
      }
    ]
  },
  {
    "id": "privacy-policy-3",
    "number": "3",
    "heading": "PERSONAL INFORMATION WE COLLECT",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Our personal information processing varies based on interactions with OHIRAA and we may not collect all types of personal information mentioned below for each individual person."
      },
      {
        "type": "subheading",
        "label": "3.1",
        "text": "Identity and Contact Information"
      },
      {
        "type": "paragraph",
        "text": "These details may include your name, email address, phone or WhatsApp number, mailing and delivery address, country, state, city, pin code and, if required, the language you prefer."
      },
      {
        "type": "subheading",
        "label": "3.2",
        "text": "Account and Profile Information"
      },
      {
        "type": "paragraph",
        "text": "If OHIRAA offers accounts services and you opt to use it, we will process account information such as identifiers and credentials, verification information, preferences and activities on the account. In case if you choose to make a guest purchase and make an inquiry without having an account, we may still process personal data for responding to your request or transaction."
      },
      {
        "type": "subheading",
        "label": "3.3",
        "text": "Inquiry, Product Preference and Quotation Information"
      },
      {
        "type": "paragraph",
        "text": "These details may include categories of jewellery you like; product names and URLs; setting and metal and its purity preferences; diamond/gemstone shapes, sizes; budget limits if you choose to provide us with it; comparison and questions and any other quotation information and preferred consultation"
      },
      {
        "type": "subheading",
        "label": "3.4",
        "text": "Reference Information About Custom Jewellery"
      },
      {
        "type": "paragraph",
        "text": "In case you are discussing custom jewellery and design issues, we will be able to process information about reference images, drawings or sketches, inspiring pictures, jewellery images, designs, finger and wrist size, necklace length, other needed measurements, metals and stones used, inscription and any other special requests, CAD files, design drafts, 3D renderings and any revisions, technical drawings and manufacturing information."
      },
      {
        "type": "subheading",
        "label": "3.5",
        "text": "Information about an Order and Delivery and Post Sales Services"
      },
      {
        "type": "paragraph",
        "text": "If you make an order and delivery request, we will be able to process information about specifications, quantity, order number, order date and its status, invoices, quotations or discounts provided, taxes, delivery person and his address, deliveries or shipments details, customs documents, cancellations requests, returned goods, exchange, repair or warranty and any other services rendered by us."
      },
      {
        "type": "subheading",
        "label": "3.6",
        "text": "Information about Payment"
      },
      {
        "type": "paragraph",
        "text": "Processing services of a third party can be used for processing payment credentials including payment cards or bank accounts and any other payment instruments directly through their services. OHIRAA gets information about payment status, transaction reference number, payment method, billing and refund details as well as any disputes, if any happen."
      },
      {
        "type": "subheading",
        "label": "3.7",
        "text": "Communications and Customer Service Information"
      },
      {
        "type": "paragraph",
        "text": "We may store emails and attachments, information from website forms, WhatsApp messages and attachments, SMS messages, call details for calls made to us and, where obtained in accordance with applicable law and with notice, a record of the call itself."
      },
      {
        "type": "paragraph",
        "text": "We may also store information about product inquiries, quotations, complaints, follow-ups, feedback, and our response thereto."
      },
      {
        "type": "subheading",
        "label": "3.8",
        "text": "Marketing and Preference Information"
      },
      {
        "type": "paragraph",
        "text": "This could include any newsletters or promotional subscriptions that you have opted into, along with consents, opt-outs, your preferred communication channels, delivery information for emails/SMSes, interactions with campaigns, product preferences, and responses to promotions along with dates of your preferences change."
      },
      {
        "type": "subheading",
        "label": "3.9",
        "text": "Device, Browser, and Website Usage Information"
      },
      {
        "type": "paragraph",
        "text": "When you visit our website, we, or our service provider, will automatically collect your IP address, browser type and version, device type, operating system, device/cookie identifiers, web pages visited, products looked at, search terms input on the website, referrer source, date and time of visits, time spent on pages, page activities and events, diagnostics, location derived from IP address, and similar technical and usage information."
      },
      {
        "type": "subheading",
        "label": "3.10",
        "text": "Social media, pictures, reviews and publicly available information"
      },
      {
        "type": "paragraph",
        "text": "In case of any interactions via social media, if you submit a review, post a picture or tag or any other kind of content, we may collect your profile name, publicly available profile information, comments, messages, contents and interactions from the platform. The contents may reveal you or some other individual. Your consent to send an inquiry picture shall be deemed to be the consent to use the picture for our advertisements."
      },
      {
        "type": "subheading",
        "label": "3.11",
        "text": "Transaction information, fraud prevention and legal information"
      },
      {
        "type": "paragraph",
        "text": "As necessary and within the law, we may process transaction verification information, identification information or any documentation, information about any suspicious activity, investigation information regarding any unauthorized activity, tax or accounting information, customs information, dispute information and other information for establishing, exercising or defending legal claims. We try to maintain the information collection as reasonable as possible."
      },
      {
        "type": "subheading",
        "label": "3.12",
        "text": "Information about other individuals"
      },
      {
        "type": "paragraph",
        "text": "You may give us any information about the gift recipient, the delivery recipient, the authorized representative or any other individual who is connected to the custom design. You must be entitled to do so and, if required, inform the individual about the reason behind collecting the information."
      },
      {
        "type": "subheading",
        "label": "3.13",
        "text": "Personal information which is Sensitive or falls in Special Category"
      },
      {
        "type": "paragraph",
        "text": "OHIRAA does not collect any sensitive personal information, including medical information, biometric, religious or political opinion, while seeking any normal query regarding our jewelry. Never provide us any such personal information unless we ask from you. In case you need any particular service through our company where any special category information may arise, any additional notification or consent, required by the applicable law will be made by OHIRAA."
      }
    ]
  },
  {
    "id": "privacy-policy-4",
    "number": "4",
    "heading": "HOW IS YOUR PERSONAL INFORMATION COLLECTED?",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Your personal information may be collected from the following sources:"
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Directly from you, such as when you fill out a form, inquire about services, request a quotation, create an account, purchase goods or services, sign up, contact us or submit designs;",
          "From you automatically using your device or web browser via server logs, cookies, pixels, web analytics and other technologies, where necessary;",
          "From our service providers who help us operate the Website, process payments, communicate with you, place your order, detect fraud or measure advertising effectiveness;",
          "From social networking sites and advertising networks when you interact with our pages or ads, as per the terms of that website and applicable laws;",
          "From someone acting on your behalf and/or providing recipient or representative information, with authorization; and",
          "From public and third party sources as allowed by law."
        ]
      }
    ]
  },
  {
    "id": "privacy-policy-5",
    "number": "5",
    "heading": "HOW IS YOUR PERSONAL INFORMATION USED?",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Your personal information will be used only for purposes relating to our business relationship with you and in accordance with the law as set forth in this Policy or another notice. This includes:"
      },
      {
        "type": "table",
        "headers": [
          "Purpose",
          "Information That May Be Collected"
        ],
        "rows": [
          [
            "Answer inquiries and give quotes",
            "Contact information, communications, product interest, preferences, and quotation history."
          ],
          [
            "Consultations and creating bespoke designs",
            "Image references, dimensions, design information, CAD files, approvals and communications."
          ],
          [
            "Creation and management of accounts",
            "Account identifiers, log in and verification credentials, preferences and account activities."
          ],
          [
            "Processing orders and payments",
            "Details about customer, billing, transactions, products and payment status."
          ],
          [
            "Delivery arrangements and customs clearance details",
            "Details about recipient, address, contact information, order and shipping and customs clearance documents."
          ],
          [
            "Providing customer services and post-sale support",
            "Details about order history, communications, complaints, replacements/repairs/exchanges and warranties."
          ],
          [
            "Sending requested service communications",
            "Contact information and order/inquiry details."
          ],
          [
            "Sending marketing communications",
            "Contact information, marketing preferences, consent details and campaign engagement details where authorized."
          ],
          [
            "Management and improvement of Website",
            "Device, browser, usage, diagnostics and analytics information."
          ],
          [
            "Measurement and improvement of advertising",
            "Advertising identifiers, Website events and campaign engagement information where authorized."
          ],
          [
            "OHIRAA, our customers and Website security",
            "Security logs, transaction information, authentication and suspicious activity information."
          ],
          [
            "Compliance with legal and regulatory obligations",
            "Tax, accounting, customs, consumer, regulatory and dispute information."
          ],
          [
            "Filing and defense of legal claims",
            "Communications, transaction information, design approvals and other relevant documentation."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Personal information will not be used for an alternative purpose that is incompatible with the purposes for which it was collected unless there is a lawful basis and any notice or consent required by applicable law is provided."
      }
    ]
  },
  {
    "id": "privacy-policy-6",
    "number": "6",
    "heading": "LEGAL BASIS FOR PROCESSING AND CONSENT",
    "blocks": [
      {
        "type": "subheading",
        "label": "6.1",
        "text": "Approach"
      },
      {
        "type": "paragraph",
        "text": "The legal basis for processing will depend on the applicable privacy law, type of information and purpose. Where the law requires consent, consent will be obtained prior to the processing. Where the law permits another basis, we will use the permitted basis for the processing and disclose it as appropriate."
      },
      {
        "type": "subheading",
        "label": "6.2",
        "text": "India"
      },
      {
        "type": "paragraph",
        "text": "Where the processing of digital personal data is governed by the Digital Personal Data Protection Act, 2023 and Digital Personal Data Protection Rules, 2025 of India, OHIRAA will process digital personal data on the basis of consent or legitimate use or other basis permitted by the Act, as applicable."
      },
      {
        "type": "subheading",
        "label": "6.3",
        "text": "European Economic Area and United Kingdom"
      },
      {
        "type": "paragraph",
        "text": "If the GDPR or UK GDPR applies, the relevant lawful basis for processing might be taking steps at your request in order to enter into a contract or perform a contract; legal obligation compliance; your consent; or legitimate interests or the legitimate interests of any third party, and such interests are not overriding your rights. In general, legitimate interests include website security, improving service, responding to queries made by the business, and defending against legal claims. The specific purpose of processing for each case will be disclosed to you."
      },
      {
        "type": "subheading",
        "label": "6.4",
        "text": "Other Countries/Regions"
      },
      {
        "type": "paragraph",
        "text": "In case other privacy legislation is applicable and includes, but is not limited to the USA, Canada, Australia, UAE, Saudi Arabia, Singapore, or Japan, we will follow the requirements of such legislation in respect of notice, consent, use, access, correction, deletion, opt out, transfer, and complaints procedure."
      },
      {
        "type": "subheading",
        "label": "6.5",
        "text": "Withdrawal of consent"
      },
      {
        "type": "paragraph",
        "text": "Where processing takes place on the basis of consent, you may withdraw consent as specified in any relevant notices. Withdrawal of consent will not affect processing that has taken place before the withdrawal is made in accordance with the law. We may continue to hold or process data on any other lawful basis applicable to us. We cannot provide our services without data which is required for fulfilling your request."
      }
    ]
  },
  {
    "id": "privacy-policy-7",
    "number": "7",
    "heading": "CUSTOM JEWELLERY, DESIGN MATERIAL AND CONFIDENTIALITY",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Some personal preference or confidential information which a person does not want to share in the public domain. It is meant to be used only for the purpose of the inquiry, consultation, quotation, design, approval and manufacturing."
      },
      {
        "type": "paragraph",
        "text": "Certain production information and design requirements will have to be shared in order to achieve the purpose of your request and therefore it has to be shared with our employees, contractors, CAD artists, manufacturing units, setters, suppliers and quality control partners. An example of such information may include a CAD drawing, stone specifications or approved design of the product to be manufactured."
      },
      {
        "type": "paragraph",
        "text": "The provision of an image, sketch, design concept or an image reference is not an endorsement to the publication of such images by us. Consents will be obtained where necessary in the use of any customer image that may be readily identifiable, any private design reference as well as any customer testimonial for promotional purposes. This policy will in no way affect the intellectual property rights issues, which will have to be sorted out either by the quote or order form or otherwise."
      }
    ]
  },
  {
    "id": "privacy-policy-8",
    "number": "8",
    "heading": "MARKETING COMMUNICATIONS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Marketing communications concerning our jewellery, collections, launches, promotions, events, or other news about OHIRAA can be delivered to you via email, WhatsApp or SMS to the extent permitted by applicable law and, where required, with your consent. Service communications concerning inquiries, quotes, orders, deliveries, payments, returns, security and customer services can also be delivered to you."
      },
      {
        "type": "paragraph",
        "text": "The following methods can be used for opting out from receiving promotional messages:"
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Through the unsubscribe link in the email, if provided;",
          "Through the STOP command or opting out from the instructions in an SMS, if available;",
          "Through the STOP command or contacting us via the relevant WhatsApp conversation, if available; or",
          "Contacting us at To be confirmed by OHIRAA."
        ]
      },
      {
        "type": "paragraph",
        "text": "Your opt-out request will be processed within the period set forth in applicable law. We may maintain a suppression list in order to process your opt-out request and prevent future marketing communications. Opting out from marketing does not prevent service communications."
      },
      {
        "type": "paragraph",
        "text": "In the case when marketing messages are delivered to you via third-party service provider, that third party is processing your information independently according to its own terms of use and privacy policy."
      }
    ]
  },
  {
    "id": "privacy-policy-9",
    "number": "9",
    "heading": "IN CASE WE DISCLOSE YOUR PERSONAL INFORMATION TO OTHERS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Your personal information will not be disclosed indiscriminately. Your personal information will be disclosed to the below mentioned types of recipient insofar as the disclosure is reasonable to the purposes specified in the Privacy Statement:"
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "OHIRAA Employees, Agents and other professionals to the extent of necessity in their capacity that require your personal information;",
          "hosting and IT service provider;",
          "service provider, providing payment gateway, bank, fraud prevention and payment processing;",
          "CAD design, manufacturing, settings, suppliers, producing, quality controlling and packaging providers for the purpose where such disclosure is necessary to make orders for the jewelry;",
          "courier, freight, insurance companies, custom brokers and delivery providers;",
          "Email, SMS, WhatsApp, CRM and customer services providers;",
          "advertising, analyzing, marketing and social media providers on the condition that all consents and opt-outs have been met;",
          "accountants, auditors, legal, insurance company, consultancy and other professional service providers;",
          "any government agency, regulator, court, police or any individual, to the extent that such disclosure is required under the relevant laws or protecting our interest and safety; and",
          "purchasers, investors, successor or professional"
        ]
      }
    ]
  },
  {
    "id": "privacy-policy-10",
    "number": "10",
    "heading": "THIRD PARTY SERVICE PROVIDERS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA makes use of or has plans to use some of the third-party service providers in order to manage the website as well as to process queries/orders. The list of the third-party services used together with the purposes of the processing would be as follows:"
      },
      {
        "type": "table",
        "headers": [
          "Service Provider / Service",
          "Purpose of processing"
        ],
        "rows": [
          [
            "Vercel",
            "Hosting, deployment, infrastructure and technical logs. Deployment regions and subprocessors will depend on the configuration and the provider."
          ],
          [
            "Payment gateway",
            "To be confirmed by OHIRAA. Processing of the payment credentials and transaction details/references sent by OHIRAA."
          ],
          [
            "Google Analytics",
            "Performance analysis and measurements of the website. Configuration and property depend on the data and consents."
          ],
          [
            "Meta Pixel / Meta Technologies",
            "Advertising and potentially audience targeting/measurement depending on the enablement. They can process the website events or device advertising identifier depending on the configuration."
          ],
          [
            "WhatsApp",
            "Communication if you contact us and we have your consent to communicate with you through messaging services. Meta and its service providers can process the messaging/account metadata depending on the terms."
          ],
          [
            "Email / SMS provider",
            "To be confirmed by OHIRAA."
          ],
          [
            "Partners in CAD/manufacturing",
            "To be confirmed by OHIRAA. They may get the designs, specification, measurements or other order details needed for making jewelry."
          ],
          [
            "Delivery/logistics partners",
            "To be confirmed by OHIRAA. They may get the information about the recipient, delivery address, contact details, shipment details and customs information needed for delivery."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Service providers may process your information on our behalf in accordance with our instructions or process the information independently for certain reasons in accordance with their own privacy policies. We ensure that the service providers meet certain requirements concerning confidentiality, security and data protection practices, when necessary. More information can be found in their privacy policies."
      }
    ]
  },
  {
    "id": "privacy-policy-11",
    "number": "11",
    "heading": "INTERNATIONAL DATA TRANSFERS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "As OHIRAA is based in India, they do have the ability to have customers in other countries. Therefore the personal information could be accessed, stored or processed in India and in whichever other country the above mentioned hosting, comms, payment gateway, analytics, ads, manufacturing, logistics or service providers are located including the country the provider and sub-contractor are based in."
      },
      {
        "type": "paragraph",
        "text": "Should there be an International Data Transfer then OHIRAA would make sure that the appropriate transfer mechanism is used. This could be consent, contract, adequacy, risk assessment, et al. Only what is required is transferred."
      },
      {
        "type": "paragraph",
        "text": "The Countries / Regions in which OHIRAA and its service providers may store or have access to the personal information are To be confirmed by OHIRAA."
      },
      {
        "type": "paragraph",
        "text": "Where the individual is in Australia OHIRAA will advise the individual of the overseas disclosure and the Country if applicable and practicable. OHIRAA will adhere to the laws relating to the transfer of information from the EU, UK, Saudi Arabia, UAE and any other Country that has legislation in place."
      }
    ]
  },
  {
    "id": "privacy-policy-12",
    "number": "12",
    "heading": "COOKIES, ANALYTICS AND ADVERTISING TECHNOLOGIES",
    "blocks": [
      {
        "type": "subheading",
        "label": "12.1",
        "text": "Cookies and other Technologies"
      },
      {
        "type": "paragraph",
        "text": "We use cookies, pixels, tags, SDK’s, local storage, server log files and other similar technologies that may be set by OHIRAA or a 3rd party service provider. The purpose of this is to remember your preferences, to make the site more secure and allow us to see how the site performs and measure the advertising."
      },
      {
        "type": "subheading",
        "label": "12.2",
        "text": "Categories"
      },
      {
        "type": "table",
        "headers": [
          "Category",
          "Purpose",
          "Choice"
        ],
        "rows": [
          [
            "Strictly necessary",
            "For core website functionality, security, network management, fraud prevention and the cart/session or preference function.",
            "This type of technology can be used where necessary to provide the site and when allowed by law."
          ],
          [
            "Preferences / functionality",
            "To remember things like language, region and enhance the user experience.",
            "This type of technology is only used when necessary and once you have chosen."
          ],
          [
            "Analytics / performance",
            "To see what pages you look at, the traffic and navigation and how the site is performing.",
            "We may use google analytics if enabled. Non-essential analytics are managed through the consent tool."
          ],
          [
            "Advertising / measurement",
            "Measurement To measure the campaign / conversion and for advertising / audience.",
            "We may use meta pixel if enabled."
          ]
        ]
      },
      {
        "type": "subheading",
        "label": "12.4",
        "text": "Google Analytics and Meta Pixel"
      },
      {
        "type": "paragraph",
        "text": "If Google Analytics is enabled we may get some info on how the site is used and what type of device is being used. If Meta Pixel or other Meta tools are enabled then they will get some info around events and the browser/device identifier and interaction. It all depends on what is collected and why by the settings and integration."
      }
    ]
  },
  {
    "id": "privacy-policy-13",
    "number": "13",
    "heading": "How long do we keep personal information?",
    "blocks": [
      {
        "type": "paragraph",
        "text": "We will hold personal information for as long as is required to fulfill the purposes for which it was collected, to provide the service that has been requested, to have adequate business records and to comply with any legal requirements. We might need to keep this information to resolve disputes, to enforce agreements and to establish, exercise or defend our legal rights. The time periods will vary according to the type of information and the relationship and any legal requirements."
      },
      {
        "type": "paragraph",
        "text": "Below is the record category that should be set by OHIRAA for the Retention Approach / Period"
      },
      {
        "type": "table",
        "headers": [
          "Record Category",
          "Retention Approach / Period"
        ],
        "rows": [
          [
            "Unconverted Product Enquiries and Quotations",
            "Keep whilst required to deal with the enquiry."
          ],
          [
            "Custom Design References, CAD’s and measurements",
            "To be confirmed by OHIRAA. Consideration needs to be taken into account for the following: Active Project, Approvals, Production, Warranties, Disputes and Design Confidentiality."
          ],
          [
            "Customer Accounts and Profiles",
            "Whilst the Account is open and then for To be confirmed by OHIRAA after close down. This can vary depending upon any Legal /Dispute Issues."
          ],
          [
            "Orders, Invoices, Taxation and Accounting Records",
            "For the Statutory period for the record in the relevant jurisdiction To be confirmed by OHIRAA."
          ],
          [
            "Payments, Refunds and Disputes",
            "For To be confirmed by OHIRAA or the Statutory, Payment Network or Dispute period."
          ],
          [
            "Marketing Consent / Suppression",
            "Whilst Marketing is happening and then for To be confirmed by OHIRAA after the withdrawal / opt out to show proof of consent."
          ],
          [
            "Cookies / Analytics ID",
            "Please confirm the periods as per the Cookie Policy To be confirmed by OHIRAA."
          ],
          [
            "Complaints, Security Incidents and Legal Claims",
            "For the period that is required to investigate, resolve, document and defend the issue / claim as required by Law."
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "We will endeavour to delete, destroy or de-identify any information that is no longer required by us unless we are obliged by law to keep it. We may hold back-ups for a short period as part of our normal disaster recovery processes."
      }
    ]
  },
  {
    "id": "privacy-policy-14",
    "number": "14",
    "heading": "DATA SECURITY AND INCIDENT MANAGEMENT",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA implements appropriate technical, organizational and administrative safeguards to prevent any loss, unauthorized access, misuse, modification or disclosure of personal information. These could include access controls, permission based roles, authentication, secure transmission, software updates, backup procedures, monitoring, confidentiality commitments and vendor security assessment depending on the system and service provider involved."
      },
      {
        "type": "paragraph",
        "text": "There is no website, network or data storage technique that can be considered 100% secure. You are advised to use unique passwords for those services which allow this facility and never to disclose these to others. If you have any concerns regarding the security of your account and personal information, please contact us at once."
      },
      {
        "type": "paragraph",
        "text": "In case of any personal-data breach, OHIRAA will conduct an investigation and manage the situation, take appropriate actions to reduce and limit the damage, keep necessary records and make required disclosures as per the law."
      },
      {
        "type": "paragraph",
        "text": "The following security practices have been adopted by OHIRAA: To be confirmed by OHIRAA."
      }
    ]
  },
  {
    "id": "privacy-policy-15",
    "number": "15",
    "heading": "YOUR PRIVACY RIGHTS AND OPTIONS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Depending on where you reside, depending on which privacy legislation governs the processing of personal data about you, you may exercise one or more of the following rights:"
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "the right to request that your personal information is processed, access a copy of such information,",
          "the right to ask us to correct or complete any inaccurate personal information;",
          "the right to ask us to delete or erase such information (unless there are legal retention requirements or other legal exceptions),",
          "the right to withdraw your consent for processing that relies upon consent,",
          "the right to object to or restrict processing,",
          "the right to request portability of personal information, if such option is allowed under applicable privacy law,",
          "the right to opt out of certain targeted advertising, sharing or sale of personal information,",
          "the right to file a complaint against OHIRAA and, if allowed, a relevant supervisor, and",
          "the right to appoint a third party or exercise other rights that apply to you under the governing privacy law."
        ]
      },
      {
        "type": "subheading",
        "label": "15.1",
        "text": "How to submit a request"
      },
      {
        "type": "paragraph",
        "text": "Submit your request to To be confirmed by OHIRAA or To be confirmed by OHIRAA. Your request should contain your name, contact information, the nature of the request, country or state where you live, and any additional information that would assist us in locating the relevant information. We may ask for further information in order to authenticate your identity or the authority of your authorized representative. Please do not include full card numbers, passwords or other identity documents where not required in a standard email message."
      },
      {
        "type": "subheading",
        "label": "15.2",
        "text": "Response and exceptions"
      },
      {
        "type": "paragraph",
        "text": "We will acknowledge, evaluate and respond to your request in accordance with the time requirements under applicable law. We can decline or restrict a request where there is a legal exception applicable, where we are unable to verify the requestor or where such request would otherwise impact the rights of another individual. Where we are unable to comply with a request we will explain the reason where applicable under the law. A request for deletion does not oblige us to delete records which we are legally obliged to retain or are entitled to retain for legal purposes."
      },
      {
        "type": "subheading",
        "label": "15.3",
        "text": "India specific rights"
      },
      {
        "type": "paragraph",
        "text": "Where the India DPDP framework applies and the relevant provisions thereof are in effect, individuals may have rights relating to access to information, correction and deletion, grievance redressal and nomination, depending upon the Act and Rules. OHIRAA shall provide the contact and procedure for requesting as required by the relevant provisions."
      },
      {
        "type": "subheading",
        "label": "15.4",
        "text": "EEA and UK rights"
      },
      {
        "type": "paragraph",
        "text": "Where GDPR or UK GDPR applies, you may also have the rights to object to processing, request restriction, get portable data, withdraw consent and complain to the competent data protection authority. Where the processing is based on legitimate interests, you may have the right to object, depending upon the applicable legal test."
      },
      {
        "type": "subheading",
        "label": "15.5",
        "text": "United States state privacy rights"
      },
      {
        "type": "paragraph",
        "text": "Some US state privacy laws grant rights to access, correct, delete or obtain a copy of your personal information, as well as opt out of certain processing for purposes of targeted advertising, sale or sharing. Such rights will only be applicable where the particular law applies to OHIRAA and the processing. We will provide any applicable state specific notice, request process, appeals process or opt out mechanism."
      }
    ]
  },
  {
    "id": "privacy-policy-16",
    "number": "16",
    "heading": "CHILDREN AND MINORS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA’s website and jewelry inquiry services are not meant for use by children. In case where consent from the parent or some other step is required in connection with the collection of personal information from a child, no such information from a child shall be collected by us unless such step is taken into account. As per the DPDP law of India, a child is normally considered to be a person who has not attained the age of 18 years. Some other laws may have different definitions of the terms “child” and “consent.”"
      },
      {
        "type": "paragraph",
        "text": "In case you think that the personal information of a child has been collected by OHIRAA when it should not have been, please contact us at To be confirmed by OHIRAA. Your request will be taken into consideration and appropriate action will be taken as per the applicable law. In case OHIRAA plans to provide any account or service to minors, this clause needs to be considered first."
      }
    ]
  },
  {
    "id": "privacy-policy-17",
    "number": "17",
    "heading": "AUTOMATED DECISION-MAKING AND PROFILING",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA may use analytics or advertising technologies to evaluate how sites are being used, to determine the effectiveness of advertisements or to evaluate the audience reached by such advertisements. Such processing activity may involve an automated analysis of online identifiers or interaction data. We do not intend to make decisions about you based on an automated process that could have a legal effect or an equivalent impact on you without further notice, legal basis and safeguards as required under applicable laws."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA will update this section if automated decisions producing legal or similarly significant effects are introduced."
      }
    ]
  },
  {
    "id": "privacy-policy-18",
    "number": "18",
    "heading": "CUSTOMER PHOTOGRAPHS, REVIEWS AND TESTIMONIALS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "You may submit to OHIRAA your reviews, testimonials, photos, videos, product photos or other data. The use of such data shall be limited to responding to you, providing you customer support or managing your services in relation to the submitted data. In respect of the use of personal data of customers in connection with marketing, advertising or promotions, OHIRAA will obtain all necessary consents or legal grounds prior to such use."
      },
      {
        "type": "paragraph",
        "text": "You should not upload material if you are not allowed to distribute it or upload material containing the personal data of other people unless you are legally permitted to do so. The uploaded material may become public according to their privacy policy."
      }
    ]
  },
  {
    "id": "privacy-policy-19",
    "number": "19",
    "heading": "\"DO NOT SELL OR SHARE\" AND TARGETED ADVERTISING",
    "blocks": [
      {
        "type": "paragraph",
        "text": "The Company OHIRAA does not have any intention to sell the personal data of an individual to the third party for any financial benefit. But there are certain activities such as marketing and analytics, which may require the disclosure of online identifiers, hardware data, or interaction with the website data of users to the advertising partner companies. Certain laws such as some US state laws consider such activities as “selling,” “sharing,” or targeted advertising even if they are not monetized. It all depends on the type of technology, data flow process, and legal terms."
      },
      {
        "type": "paragraph",
        "text": "If there is a privacy law that allows you to opt-out of selling, sharing, or targeted advertising, then we at OHIRAA will also allow you to opt out of them."
      },
      {
        "type": "paragraph",
        "text": "On some occasions, you will be able to control your preference for advertising cookies using the cookie preference tool."
      },
      {
        "type": "paragraph",
        "text": "Privacy / advertising opt-out link: To be confirmed by OHIRAA."
      }
    ]
  },
  {
    "id": "privacy-policy-20",
    "number": "20",
    "heading": "THIRD PARTY LINKS AND PLATFORMS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "There may be links on our website to third party websites, applications and platforms, in emails or in social media sites. These links are not an endorsement or control of their privacy policies by OHIRAA. The third parties will collect your information as per their privacy policy once you leave our site and interact with the third party platform."
      }
    ]
  },
  {
    "id": "privacy-policy-21",
    "number": "21",
    "heading": "BUSINESS TRANSACTIONS",
    "blocks": [
      {
        "type": "paragraph",
        "text": "If OHIRAA engages in any reorganization, consolidation, merger, acquisition, financing, asset sale, or any other form of business transaction, your personal information can be disclosed to any prospective or actual counter-parties and their professional advisors in appropriate confidentiality and legal arrangements. In case of change in ownership or control, your personal information can be transferred to the successor under the law. We will notify you in accordance with the applicable laws."
      }
    ]
  },
  {
    "id": "privacy-policy-22",
    "number": "22",
    "heading": "CHANGES TO THIS PRIVACY POLICY",
    "blocks": [
      {
        "type": "paragraph",
        "text": "This Policy may be changed by us in case of any changes to our services, website, service providers, data processing operations, or changes in law. The modified Policy will be published on our website and a new \"Last Updated\" date will be provided. You will be notified in case of any significant change to the way we process your personal information. It is recommended that you review this Policy from time to time."
      }
    ]
  },
  {
    "id": "privacy-policy-23",
    "number": "23",
    "heading": "OHIRAA CONTACT",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Considering the issues that arise while dealing with privacy concerns, it is suggested that you should make contact with the following:"
      },
      {
        "type": "table",
        "headers": [
          "Contact",
          "Information"
        ],
        "rows": [
          [
            "Legal Entity",
            "To be confirmed by OHIRAA"
          ],
          [
            "Email for Privacy",
            "To be confirmed by OHIRAA"
          ],
          [
            "Customer Service Email",
            "To be confirmed by OHIRAA"
          ],
          [
            "Phone & WhatsApp number",
            "To be confirmed by OHIRAA"
          ],
          [
            "Legal Office address",
            "To be confirmed by OHIRAA"
          ],
          [
            "Grievance Officer",
            "To be confirmed by OHIRAA"
          ]
        ]
      },
      {
        "type": "paragraph",
        "text": "Please let us know where do you stay in which country/state so that we can fulfill our obligations in respect of your request."
      }
    ]
  }
];

/**
 * Complete Terms of Use sourced from "TERMS OF USE.docx" (all 26 sections).
 * Preserved verbatim from the supplied document.
 */
export const termsOfUseSections: PolicySection[] = [
  {
    "id": "terms-of-use-1",
    "number": "1",
    "heading": "Acceptance of Terms",
    "blocks": [
      {
        "type": "paragraph",
        "text": "By using OHIRAA's website, it is implied that you have gone through these terms and conditions along with all the relevant policies related to the website. All users who access the site are bound by these Terms and Conditions, which also include visitors, potential clients and even people making requests for quotations via WhatsApp or email."
      },
      {
        "type": "paragraph",
        "text": "Enquiries, quotations and purchases will be bound by mutually agreed product specifications, commercial terms and payment terms. In case you disagree with these terms and conditions, you should avoid using the website."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA reserves the right to amend these terms in compliance with the law and publish it on the website. Continued use after publication means acceptance of these amended terms, where legally permitted."
      }
    ]
  },
  {
    "id": "terms-of-use-2",
    "number": "2",
    "heading": "Purpose Of Website",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA site was developed in order to introduce their collection of jewelry along with product details and design. It allows visitors to see everything that OHIRAA has and to get some information about the company. Besides, visitors can contact the company regarding some inquiries about the items and ordering process."
      },
      {
        "type": "paragraph",
        "text": "I believe that the main purpose of this website is informational and promotional. Nothing that is posted on the website can be considered an offer to make any sale. It looks like there is some need to agree on availability and on some other issues. Specifications in some cases seem to be rather vague regarding orders."
      }
    ]
  },
  {
    "id": "terms-of-use-3",
    "number": "3",
    "heading": "Eligibility for Usage",
    "blocks": [
      {
        "type": "paragraph",
        "text": "By using the website of OHIRAA, you declare and acknowledge that you are of legal competence to form a binding contract according to the law applicable to you. Anyone below the age of 18 can visit and surf through the website only when accompanied by their parent or legal guardian. Nevertheless, if anyone uses the services of the website on behalf of a minor then the parent or legal guardian will be responsible for that."
      },
      {
        "type": "paragraph",
        "text": "Through the usage of the website, you declare and acknowledge that the information you provide us is accurate, complete and current."
      }
    ]
  },
  {
    "id": "terms-of-use-4",
    "number": "4",
    "heading": "Accuracy of Information",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA takes reasonable steps to ensure that the information made available on its Website, including product descriptions, images, diamond details, pricing and any other relevant information, is accurate, comprehensive and up to date. Nevertheless, occasional typographical errors, discrepancies, inaccuracies or outdated information may be present. OHIRAA reserves the right to correct, modify or update such information as it sees fit from time to time, as per the applicable law."
      },
      {
        "type": "paragraph",
        "text": "Despite the best efforts on our side to describe our jewellery in a very accurate way, it may be difficult to avoid small variations in the visual appearance, colouring, proportions, finish or any other characteristics of the products. Images and illustrations of jewellery presented on our website serve as an illustration rather than precise reflection of the jewellery's details."
      },
      {
        "type": "paragraph",
        "text": "The customer should check all relevant product specifications, including diamond details, carat weight, metal details, dimensions and quotations with OHIRAA before placing an order. Should there be any discrepancy between general information on the website and the information obtained in the course of the order placement procedure, the specifications and terms of the commercial transaction confirmed at the time of the order placement will prevail."
      }
    ]
  },
  {
    "id": "terms-of-use-5",
    "number": "5",
    "heading": "Product Representation",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA makes an effort to represent its products by providing appropriate images, descriptions and representations so that the customers have an understanding of what we offer. It could however be noted that there could be slight variations between the image provided and the actual product due to factors like lighting, photography and screen resolution."
      },
      {
        "type": "paragraph",
        "text": "Images and representations are meant to be informative for the customer only and may not be providing an exact idea of size, shape, colour and brilliance of the actual product. In certain cases, it is also required that the products are customized as per the needs of the customers."
      },
      {
        "type": "paragraph",
        "text": "It is recommended that customers should read the product information and clear their doubts regarding the product features before ordering it. The product shall be manufactured in accordance with the agreed specification and design."
      }
    ]
  },
  {
    "id": "terms-of-use-6",
    "number": "6",
    "heading": "Lab-Grown Diamonds Information",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA provides jewellery with lab-grown diamonds. Lab-grown diamonds are produced in controlled laboratory conditions and by utilizing technological processes with the same chemical, physical and optical characteristics as natural diamonds. They only differ in origin, since natural diamonds are made in the earth, but lab-grown diamonds are made technologically."
      },
      {
        "type": "paragraph",
        "text": "Unless it is mentioned in any other way, diamonds used in OHIRAA products will be lab-grown diamonds. Relevant product descriptions, product specifications, invoices and other documents should mention whether they are natural diamonds or not."
      },
      {
        "type": "paragraph",
        "text": "Customer is advised to look into the product details and clarify whether they are natural diamonds or lab-grown diamonds. OHIRAA will try to provide the information and documentation according to industry norms and standards."
      }
    ]
  },
  {
    "id": "terms-of-use-7",
    "number": "7",
    "heading": "Product Availability",
    "blocks": [
      {
        "type": "paragraph",
        "text": "All designs and products available at the OHIRAA online store are available subject to product availability and may be available depending on inventory available, manufacturing capabilities or requirements of the individual customer. The availability of the products at the website does not guarantee availability, manufacture or delivery of the product."
      },
      {
        "type": "paragraph",
        "text": "Since some of the designs can be made to order or customized depending on the preference of the customer, availability of the product, time taken for manufacture and fulfilment of the order will differ. OHIRAA reserves the right to change, suspend, limit or remove any product or design from its website without prior notice."
      },
      {
        "type": "paragraph",
        "text": "Customers are advised to contact OHIRAA for verification of product availability, possibility of manufacture and time required for manufacture and delivery. An order placed is only deemed to be made after mutual agreement of all terms relating to the product ordered."
      }
    ]
  },
  {
    "id": "terms-of-use-8",
    "number": "8",
    "heading": "Product Specifications",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA is committed to providing clear and relevant information about the specifications of our jewellery, including the shape of the diamond, weight in carats, colour, clarity, quantity of diamonds, material of the metal, purity of the metal, dimensions and all other specifications of the product."
      },
      {
        "type": "paragraph",
        "text": "Product specifications will differ as per the design, size and customisation requirement of the manufacturing process. Any variation in the product specification will be informed to the client before order confirmation, if at all required."
      },
      {
        "type": "paragraph",
        "text": "The responsibility lies with the customer to go through the product specification details and confirm their requirements before making the purchase decision. OHIRAA urges clients to get any clarifications for technical specifications of the product which are not explicitly mentioned in the website."
      },
      {
        "type": "paragraph",
        "text": "Final product specifications will be as per the specifications agreed upon during the order confirmation process."
      }
    ]
  },
  {
    "id": "terms-of-use-9",
    "number": "9",
    "heading": "Pricing & Quotations",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA will show prices of products on its website or will give prices using various channels of communication like WhatsApp and emails. The prices or quotations will be according to the required product specifications, availability, and other business requirements."
      },
      {
        "type": "paragraph",
        "text": "Prices of products may differ depending on the attributes of the diamond used, carat weight, type of metal used, market prices, specifications, customization, cost of manufacturing, and others. OHIRAA will have the right to make any adjustments to the prices or quotes displayed as it pleases according to the existing law."
      },
      {
        "type": "paragraph",
        "text": "In case the website has no prices of products shown, then the customer may contact OHIRAA to obtain quotations. These quotations shall be valid during the stipulated period by OHIRAA and subject to modification after that period."
      },
      {
        "type": "paragraph",
        "text": "The purchase price will include the purchase price of the product inclusive of the applicable taxes, shipping costs, and other charges that will be communicated to the client prior to the confirmation of the order. The enquiries and quotations will not constitute order confirmation unless there is an agreement between the parties on the product specifications, purchase price, payment terms, and others."
      }
    ]
  },
  {
    "id": "terms-of-use-10",
    "number": "10",
    "heading": "Inquiry and Communication",
    "blocks": [
      {
        "type": "paragraph",
        "text": "The customers of our company can utilize any communication method available at the website of OHIRAA. These may include inquiry forms, WhatsApp, e-mail, and other ways, which will be used to make inquiries about information, prices, availability, customization, and other assistance related to our jewelry products."
      },
      {
        "type": "paragraph",
        "text": "The customers of our company have to provide correct, complete, and current information during their inquiries and communications with OHIRAA. All preferences, requirements, and specifications have to be set or checked before buying our jewelry products."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA will be very willing to make a prompt reply to any inquiry. However, the time period required for a reply to any inquiry will vary depending on the type of inquiries and OHIRAA's working hours. Making an inquiry does not mean making an order."
      },
      {
        "type": "paragraph",
        "text": "Our customers should behave in a polite manner during their communication with OHIRAA. The personal information received during the process of communication will be protected according to the Privacy Policy and Data Protection Act of OHIRAA."
      }
    ]
  },
  {
    "id": "terms-of-use-11",
    "number": "11",
    "heading": "Order Confirmation",
    "blocks": [
      {
        "type": "paragraph",
        "text": "A query, discussion about the product, quote request or interest in the product will not be considered as an order. An order is confirmed after both OHIRAA and its customers agree on all aspects related to the order including the design of the product, diamonds specifications, metal specifics, customization requirement, pricing, payment terms and delivery times."
      },
      {
        "type": "paragraph",
        "text": "Confirmation can be provided through written communication, e-mail, WhatsApp messages and other forms of communication channels as mutually agreed by both OHIRAA and its customers. It is important that customers review and confirm the details of the product and the business terms before making payments."
      },
      {
        "type": "paragraph",
        "text": "Depending on the type of order and the payment conditions agreed upon, OHIRAA may demand a deposit or full payment. Only after the payment terms and confirmation are met, OHIRAA will proceed to production and order processing."
      }
    ]
  },
  {
    "id": "terms-of-use-12",
    "number": "12",
    "heading": "Customization and Made to Order Products",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA can produce customised and made to order jewellery pieces as per the individual preference of the customer. This is in relation to all the modifications required for the design, cutting of the diamond, weight, metal, size, settings, dimensions or other specifications which have been mutually agreed upon."
      },
      {
        "type": "paragraph",
        "text": "Prior to the manufacture of the product, it becomes the responsibility of the customer to find out the design, product specifications, price and other related information about the product. The manufacturing of the customized or made to order product will be done on the basis of the agreed specifications."
      },
      {
        "type": "paragraph",
        "text": "Since customization of the Jewellery involves tailoring of the product to meet individual needs, any changes requested once the design has been approved or production has started might not always be possible and will lead to additional charges. Any change made will also require the consent of OHIRAA."
      },
      {
        "type": "paragraph",
        "text": "There may be some differences in craftsmanship and dimensions in the process of manufacturing but without compromising on the specifications and quality."
      },
      {
        "type": "paragraph",
        "text": "Customization, cancellation, returns and refunds of made to order products will be done according to OHIRAA policies."
      }
    ]
  },
  {
    "id": "terms-of-use-13",
    "number": "13",
    "heading": "Payments Terms",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Payments to be made for purchasing goods through OHIRAA shall be in accordance with payment terms mutually agreed by OHIRAA and the client at the time of order confirmation. Depending on nature of the goods, amount of order and customizing of the order if any, OHIRAA may require full payment, partial payment or prepayment before commencing production/processing of the order."
      },
      {
        "type": "paragraph",
        "text": "Payment must be made via officially approved methods by OHIRAA and it will be entirely the client's responsibility to make sure that all the information given is correct and the full payment made."
      },
      {
        "type": "paragraph",
        "text": "An order cannot be considered as ready for production/processing until OHIRAA receives the required payment. The outstanding balance should be cleared as agreed before shipping the product unless otherwise agreed between OHIRAA and the client."
      },
      {
        "type": "paragraph",
        "text": "Any tax, shipping costs, transaction costs and other costs involved should be agreed before making payment. OHIRAA will not take responsibility for any delay resulting from any error or failure in payment made."
      },
      {
        "type": "paragraph",
        "text": "Any payments, refunds and adjustments should be in accordance with OHIRAA's policy."
      }
    ]
  },
  {
    "id": "terms-of-use-14",
    "number": "14",
    "heading": "Modification and Cancellation of Orders",
    "blocks": [
      {
        "type": "paragraph",
        "text": "All requests for modification and/or cancellation of an order must be communicated to OHIRAA as early as possible through the designated channels of communication. All modification and cancellation requests will be determined based on the current status of the order, the nature of the product and the approval from OHIRAA."
      },
      {
        "type": "paragraph",
        "text": "Modification and cancellation requests for changes in the design, specifications of the diamonds used, metal specifications, size and any other special/customized requirements may entail additional costs, new quotes and revised delivery estimates. Certain modifications and/or cancellation after the commencement of production or completion of production may not be possible."
      },
      {
        "type": "paragraph",
        "text": "For customized and made-to-order jewellery, there may be some conditions for a request for cancellation of order due to the personal nature of the product and incurred costs. Any applicable cancellation costs, refunds and/or deductions will be advised in accordance with the policies of OHIRAA and consumer protection law."
      },
      {
        "type": "paragraph",
        "text": "In case OHIRAA finds it impossible to fulfil the order due to unforeseen circumstances, product unavailability, problems with payment and other valid reasons, OHIRAA reserves the right to cancel the order."
      }
    ]
  },
  {
    "id": "terms-of-use-15",
    "number": "15",
    "heading": "Delivery and Shipping",
    "blocks": [
      {
        "type": "paragraph",
        "text": "It is the policy of OHIRAA to endeavour to process, pack and ship all confirmed orders within the expected timeline communicated to the client. The expected timelines for delivery can vary based on the availability of the product, production needs, customization, destination, the availability of the courier and other factors beyond our control."
      },
      {
        "type": "paragraph",
        "text": "The expected delivery timelines will be communicated as guides only, except where OHIRAA agrees in writing to deliver the goods on those specified days. Relevant delivery information will be communicated by OHIRAA once the order has been shipped."
      },
      {
        "type": "paragraph",
        "text": "It is the responsibility of the client to give accurate delivery information such as the full name of the recipient, the delivery address and contacts. Additional costs or delays arising out of inaccurate or incomplete delivery information may be at the expense of the client, subject to relevant laws."
      },
      {
        "type": "paragraph",
        "text": "The cost of delivery and any additional fees will be communicated to the client prior to confirmation of the order. Customers should examine the order delivered to them and inform OHIRAA of any delivery related concerns such as damage to the order."
      }
    ]
  },
  {
    "id": "terms-of-use-16",
    "number": "16",
    "heading": "International Orders and Customs",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA may process orders made by customers who are in various countries depending on the availability of products, mode of shipment and compliance with relevant laws. Orders which will be processed internationally will have to comply with the laws of the country from where they will originate as well as where they will reach."
      },
      {
        "type": "paragraph",
        "text": "It is the responsibility of the customers making orders internationally to understand the laws governing imports of goods, taxes, duties, tariffs and other charges unless specifically exempted from the same by OHIRAA. These charges vary depending on the destination of the order and applicable regulations."
      }
    ]
  },
  {
    "id": "terms-of-use-17",
    "number": "17",
    "heading": "Returns, Refunds and Exchanges",
    "blocks": [
      {
        "type": "paragraph",
        "text": "It is within the reasonable ability of OHIRAA to provide all the required shipping and product documentation for international shipping. However, the clearing of customs, obtaining of permits for importation, and delivery process might be subject to regulations of the concerned authorities."
      },
      {
        "type": "paragraph",
        "text": "International delivery times might differ depending on customs checks, other regulatory processes, shipping issues, or any other reasons that are outside the reasonable control of OHIRAA. The customer must provide all the required information and documentation for the process of clearing of customs."
      },
      {
        "type": "paragraph",
        "text": "All the requests for returns, refunds and exchanges will be processed in accordance with the applicable return, refund, and exchange policy of OHIRAA as set out on the website. It is recommended that customers read the relevant policy prior to placing an order."
      },
      {
        "type": "paragraph",
        "text": "The eligibility of a refund or exchange may depend on the nature of the product, its condition, reason and terms of the policy. Customers have to make OHIRAA aware of this matter within the time frame mentioned along with all the relevant information and documentation."
      },
      {
        "type": "paragraph",
        "text": "Products may need to be returned in their original form and packing and certificates, wherever necessary. Jewellery which is found damaged, tampered, misused and/or repaired without permission may be inspected and assessed in accordance with the terms of the policy and law."
      },
      {
        "type": "paragraph",
        "text": "Products which are custom-made and made-to-order may be subject to different terms of return, refund and exchange owing to their special nature. But nothing herein contained shall affect the rights of customers in respect of such defective, damaged, wrongly supplied or misrepresented products."
      }
    ]
  },
  {
    "id": "terms-of-use-18",
    "number": "18",
    "heading": "Quality of Products and Certification",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA will try to observe proper quality standards in all its jewellery collections with regard to material, diamond specification, craftsmanship, and quality of the finished product."
      },
      {
        "type": "paragraph",
        "text": "Product specification with regard to diamond specifications, such as carat weight, colour, clarity, and cut shall be disclosed to customers where possible based on the product specification and certification documentation. Any certificate, grading report or any other document provided in this regard should relate to the diamond/jewellery item concerned."
      },
      {
        "type": "paragraph",
        "text": "It is advisable for the customer to evaluate the information provided regarding the product and the certifications available. Availability and type of certification depend on the diamond, product specification and applicable requirement. OHIRAA will not claim a product as being certified independently without availability of the necessary certificate."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA will try to make sure that the products delivered comply with the specification agreed upon."
      }
    ]
  },
  {
    "id": "terms-of-use-19",
    "number": "19",
    "heading": "Care & Maintenance of Jewellery",
    "blocks": [
      {
        "type": "paragraph",
        "text": "As per the policy of OHIRAA, it is very crucial for customers to care for their jewellery properly so that its looks can be maintained. The jewellery should always be kept away from any types of hard chemicals, perfumes, make-up products, lotions, cleaning agents, moisture, and anything else that could be harmful to the material or finishing of jewellery."
      },
      {
        "type": "paragraph",
        "text": "The jewellery needs to be taken off in case there is any risk of any type of impacts, pressures, rubbing or any sort of harm to jewellery. The jewellery should always be stored carefully in a place free from moisture and dirt."
      },
      {
        "type": "paragraph",
        "text": "The jewellery needs to be professionally cleaned and inspected regularly so that the quality of jewellery remains the same. All kinds of repairs and re-sizing must only be performed by the experts."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA will not be responsible for any damages and deterioration because of improper handling and poor maintenance of jewellery."
      }
    ]
  },
  {
    "id": "terms-of-use-20",
    "number": "20",
    "heading": "Intellectual Property Rights",
    "blocks": [
      {
        "type": "paragraph",
        "text": "All material on the OHIRAA website, including but not limited to brand names, trademarks, trade dress, jewelry designs, product images, photos, graphics, text, descriptions, layout, and other material, is the property of OHIRAA or used under proper licence, and is thus protected by relevant intellectual property laws."
      },
      {
        "type": "paragraph",
        "text": "No part of the website or the material contained therein may be copied, reproduced, modified, distributed, published, displayed, or used for any commercial purpose without the express prior written permission of OHIRAA or the relevant rights holder."
      },
      {
        "type": "paragraph",
        "text": "The customers and website users have the right to use the website material only for personal and non-commercial use. Any other usage, reproduction, imitation or distribution of OHIRAA's intellectual property is strictly prohibited."
      },
      {
        "type": "paragraph",
        "text": "Nothing herein should be construed as conferring any ownership rights, licenses or permissions over OHIRAA's intellectual property, save for those explicitly authorized in writing. OHIRAA retains the right to pursue all appropriate legal remedies in case of any unauthorised use or violation of intellectual property rights."
      }
    ]
  },
  {
    "id": "terms-of-use-21",
    "number": "21",
    "heading": "Prohibited Activities",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA's website should be used exclusively by visitors and customers for lawful activities that will not jeopardize the security, integrity and availability of the website. Any activity which is likely to affect OHIRAA, business operations, the website or other users adversely is expressly forbidden."
      },
      {
        "type": "paragraph",
        "text": "Users shall not:"
      },
      {
        "type": "list",
        "style": "unordered",
        "items": [
          "Engage in any form of misrepresentation by providing false, misleading or fraudulent information on website forms and other communication channels.",
          "Misuse the website for illegal, deceitful or unauthorized purposes.",
          "Try to gain unauthorized access to the website, its systems, servers and/or data.",
          "Upload any virus or other type of harmful program.",
          "Copy, reproduce or distribute website content and/or images without obtaining authorization.",
          "Engage in any action which disrupts the website in any way.",
          "Scrape information from the website using automated tools or bots."
        ]
      },
      {
        "type": "paragraph",
        "text": "OHIRAA reserves the right to limit or terminate website access and take legal action as it deems appropriate, subject to law."
      }
    ]
  },
  {
    "id": "terms-of-use-22",
    "number": "22",
    "heading": "Third Party Links and Services",
    "blocks": [
      {
        "type": "paragraph",
        "text": "Our OHIRAA website may include links to third party websites, platforms or services which are meant for customer convenience such as payment gateway services, shippers and other external resources. These third-party websites and services operate independently of OHIRAA and have their own terms and conditions of service."
      },
      {
        "type": "paragraph",
        "text": "We do not own or control these third-party platforms, and we do not warrant the accuracy, availability, reliability or safety of the content, service and operation of these third parties. The access to or use of any third-party website or service is solely at your discretion and in accordance with the terms and policies of that third party."
      },
      {
        "type": "paragraph",
        "text": "We shall not be liable for any loss, damage or inconvenience resulting from your use of any third-party website or service, except where the law does not allow us to disclaim liability."
      }
    ]
  },
  {
    "id": "terms-of-use-23",
    "number": "23",
    "heading": "Limitation of Liability",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA makes reasonable efforts to ensure that its website, product information, and services are correct and accessible. Nonetheless, to the extent permitted by law, OHIRAA will not be liable for any interruptions or disruptions in access to its website or the content and services provided through it due to events that cannot be reasonably controlled by OHIRAA."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA will not be liable for any indirect or incidental or consequential loss suffered by any person or entity arising from the use or the inability to use the website or information provided on it."
      },
      {
        "type": "paragraph",
        "text": "Customers are solely responsible for reviewing and verifying all relevant specifications, designs, quotations, and commercial terms of products prior to ordering them. OHIRAA will not be liable for any misunderstanding due to information that was not discussed or agreed upon prior to order confirmation."
      },
      {
        "type": "paragraph",
        "text": "No provision in the Terms shall serve to exclude or restrict liability where the same is not legally permissible under any relevant legislation, including but not limited to liability for acts of fraud, gross negligence, negligence (where relevant), product defect or statutory consumer protection rights."
      },
      {
        "type": "paragraph",
        "text": "Liability for OHIRAA arising from any confirmed order will be determined based on the agreed terms of the order and relevant legislation."
      }
    ]
  },
  {
    "id": "terms-of-use-24",
    "number": "24",
    "heading": "Privacy and Data Protection",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA places high value on the privacy of its web site visitors and clients, and therefore strives to handle any personal information that is collected or otherwise obtained with utmost integrity and security. Such personal information as collected via the web site, inquiry forms, WhatsApp, emails or any other means of communication could include but is not limited to names, addresses, delivery addresses, preferences in products and any other information voluntarily shared by the client."
      },
      {
        "type": "paragraph",
        "text": "This information could be collected, used and processed for the purpose of answering inquiries, supplying product information and quotations, processing orders, communicating with clients, making deliveries, providing after-sales services among other reasons."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA may disclose personal information to third party service providers such as communication tools, payment service providers, couriers and logistics companies and other third-party service providers where necessary."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA strives to use reasonable efforts to safeguard personal information against any form of unauthorized access, usage, disclosure, alteration or destruction. However, it is never possible for an electronic transmission or storage process to be entirely secure."
      },
      {
        "type": "paragraph",
        "text": "Personal information will be stored only for as long as reasonably necessary for the intended purpose of its collection, or as required by law."
      },
      {
        "type": "paragraph",
        "text": "Customer rights with respect to access, correction, withdrawal of consent, or deletion of personal information may exist in accordance with relevant laws."
      },
      {
        "type": "paragraph",
        "text": "For further details about the collection, usage, retention, disclosure and security of personal information, please see the OHIRAA Privacy Policy, which is posted on our web site."
      }
    ]
  },
  {
    "id": "terms-of-use-25",
    "number": "25",
    "heading": "Changes and Updates",
    "blocks": [
      {
        "type": "paragraph",
        "text": "OHIRAA may, at its discretion and without limitation to any applicable laws, amend, revise, update, or discontinue any part of its Website, including its content, product description, design, services, features, and these Terms of Use."
      },
      {
        "type": "paragraph",
        "text": "Revisions to these Terms will be reflected on the Website along with the new date of effectiveness where required. The customers and visitors of the Website are advised to check these Terms from time to time for any changes."
      },
      {
        "type": "paragraph",
        "text": "The revised Terms will become effective from the date of publication or the effective date that OHIRAA specifies, whichever is later."
      },
      {
        "type": "paragraph",
        "text": "Any changes to a confirmed order, agreed specification of the product, or existing business relationship will need to be made separately and will depend on mutual agreement when necessary. Changes to these Terms will not automatically affect any confirmed orders or agreements already made."
      },
      {
        "type": "paragraph",
        "text": "Neither OHIRAA nor its affiliates will be liable for any failure to review the updated website or Terms, except as required by law."
      }
    ]
  },
  {
    "id": "terms-of-use-26",
    "number": "26",
    "heading": "Governing Law and Jurisdiction",
    "blocks": [
      {
        "type": "paragraph",
        "text": "These terms of service and any dispute or matter arising out of or relating to the use of OHIRAA website, its products/services will be governed by and construed in accordance with the laws of India, without reference to any rules of conflicts of laws."
      },
      {
        "type": "paragraph",
        "text": "Any dispute, claim or difference arising out of or in relation to these terms, website or transactions with OHIRAA will be subject to the exclusive jurisdiction of the competent courts at Surat, Gujarat, India as per applicable law."
      },
      {
        "type": "paragraph",
        "text": "OHIRAA and its customers will make efforts to settle any disputes by discussion and communication in good faith, as far as it is reasonable."
      },
      {
        "type": "paragraph",
        "text": "This clause shall not limit or prejudice any rights of the customer under applicable laws."
      }
    ]
  }
];

export interface PolicyNavLink {
  id: string;
  title: string;
  anchor: string;
  sourceDocument: string;
  sourceSection: string;
}

export interface PolicyNavGroup {
  id: PolicyGroupId;
  title: string;
  links: PolicyNavLink[];
}

/**
 * Navigation groups derived strictly from the two supplied company documents:
 * - privacy policy ohiraa.docx (23 sections)
 * - TERMS OF USE.docx (26 sections)
 *
 * Topic links point directly to the corresponding section inside Terms of Use
 * so legal text is never duplicated across separate policy blocks.
 */
export const policyNavGroups: PolicyNavGroup[] = [
  {
    id: "shopping",
    title: "Legal Policies",
    links: [
      {
        id: "privacy-policy",
        title: "Privacy Policy",
        anchor: "privacy-policy",
        sourceDocument: "privacy policy ohiraa.docx",
        sourceSection: "Sections 1–23",
      },
      {
        id: "terms-of-use",
        title: "Terms of Use",
        anchor: "terms-of-use",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Sections 1–26",
      },
    ],
  },
  {
    id: "delivery-and-returns",
    title: "Delivery & Returns",
    links: [
      {
        id: "shipping-and-delivery",
        title: "Shipping & Delivery",
        anchor: "terms-of-use-15",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 15",
      },
      {
        id: "international-orders-and-customs",
        title: "International Orders & Customs",
        anchor: "terms-of-use-16",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 16",
      },
      {
        id: "returns-refunds-and-exchanges",
        title: "Returns, Refunds & Exchanges",
        anchor: "terms-of-use-17",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 17",
      },
      {
        id: "order-modification-and-cancellation",
        title: "Order Modification & Cancellation",
        anchor: "terms-of-use-14",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 14",
      },
    ],
  },
  {
    id: "care-and-assurance",
    title: "Product Information & Care",
    links: [
      {
        id: "lab-grown-diamonds",
        title: "Lab-Grown Diamonds Information",
        anchor: "terms-of-use-6",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 6",
      },
      {
        id: "product-quality-and-certification",
        title: "Product Quality & Certification",
        anchor: "terms-of-use-18",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 18",
      },
      {
        id: "jewellery-care-and-maintenance",
        title: "Jewellery Care & Maintenance",
        anchor: "terms-of-use-19",
        sourceDocument: "TERMS OF USE.docx",
        sourceSection: "Section 19",
      },
    ],
  },
];

/**
 * Only the two authoritative company documents are rendered as full policies.
 * No duplicate excerpts, unsupported policies, or internal notes are published.
 */
export const policyGroups: PolicyGroup[] = [
  {
    id: "shopping",
    title: "Legal Policies",
    policies: [
      {
        id: "privacy-policy",
        slug: "privacy-policy",
        title: "Privacy Policy",
        groupId: "shopping",
        sourceStatus: "complete",
        seoTitle: "Privacy Policy | OHIRAA",
        seoDescription: "Read how OHIRAA collects, uses, stores, protects and shares personal information.",
        sections: privacyPolicySections,
      },
      {
        id: "terms-of-use",
        slug: "terms-of-use",
        title: "Terms of Use",
        groupId: "shopping",
        sourceStatus: "complete",
        seoTitle: "Terms of Use | OHIRAA",
        seoDescription: "Read the complete Terms of Use governing access to OHIRAA, enquiries, orders, shipping, certification and legal terms.",
        sections: termsOfUseSections,
      },
    ],
  },
];

export const allPolicies: PolicyDocument[] = policyGroups.flatMap((group) => group.policies);

export const allPolicyNavLinks: PolicyNavLink[] = policyNavGroups.flatMap((group) => group.links);

export const policySlugByTitle: Record<string, string> = Object.fromEntries(
  allPolicyNavLinks.map((link) => [link.title, link.anchor])
);

export function getPolicyBySlug(slug: string): PolicyDocument | undefined {
  return allPolicies.find((policy) => policy.slug === slug);
}

export type PolicyApprovalStatus = "draft" | "approved" | "pending_confirmation";

export interface PolicySummaryItem {
  id: string;
  policyType:
    | "shipping"
    | "international-shipping"
    | "returns"
    | "cancellation"
    | "customization"
    | "certification"
    | "care";
  title: string;
  slug: string;
  shortSummary: string;
  sourceDocument: string;
  sourceSection: string;
  sourceVersion: string;
  approvalStatus: PolicyApprovalStatus;
  href: string;
  linkLabel: string;
}

/**
 * Centralized policy summaries derived strictly from "TERMS OF USE.docx".
 * Links directly to the exact Terms of Use section anchor with zero duplication.
 */
export const POLICY_SUMMARIES: Record<PolicySummaryItem["policyType"], PolicySummaryItem> = {
  shipping: {
    id: "summary-shipping",
    policyType: "shipping",
    title: "Shipping & Delivery",
    slug: "terms-of-use-15",
    shortSummary:
      "Confirmed orders are processed, packed and shipped within the expected timeline communicated prior to order confirmation. Delivery timelines are guides only (unless agreed in writing) and vary by availability, production, customisation, destination and courier. Delivery charges and any additional fees are communicated prior to order confirmation.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Section 15",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-15",
    linkLabel: "Read Shipping & Delivery",
  },
  "international-shipping": {
    id: "summary-international-shipping",
    policyType: "international-shipping",
    title: "International Orders & Customs",
    slug: "terms-of-use-16",
    shortSummary:
      "International orders depend on availability, shipment mode and compliance with origin and destination laws. Applicable import taxes, duties, tariffs and other charges remain the customer's responsibility unless specifically exempted by OHIRAA.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Section 16",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-16",
    linkLabel: "Read International Orders & Customs",
  },
  returns: {
    id: "summary-returns",
    policyType: "returns",
    title: "Returns, Refunds & Exchanges",
    slug: "terms-of-use-17",
    shortSummary:
      "Returns, refunds and exchanges are processed in accordance with OHIRAA's applicable policy and depend on the product's nature, condition and reporting timeline. Products may need to be returned in original form with packing and certificates. Custom-made and made-to-order pieces may carry different terms, without affecting statutory rights for defective, damaged, wrongly supplied or misrepresented goods.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Section 17",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-17",
    linkLabel: "Read Returns, Refunds & Exchanges",
  },
  cancellation: {
    id: "summary-cancellation",
    policyType: "cancellation",
    title: "Order Modification & Cancellation",
    slug: "terms-of-use-14",
    shortSummary:
      "Modification and cancellation requests must be communicated promptly and are assessed based on order status, product nature and OHIRAA's approval. Changes after production begins or completes may not be possible and may incur additional costs or revised timelines, subject to consumer protection law.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Section 14",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-14",
    linkLabel: "Read Order Modification & Cancellation",
  },
  customization: {
    id: "summary-customization",
    policyType: "customization",
    title: "Customization & Made-to-Order Products",
    slug: "terms-of-use-12",
    shortSummary:
      "Customised and made-to-order jewellery is produced to mutually agreed specifications. Changes after design approval or production start may not always be possible and may involve additional charges. Returns, cancellations and refunds follow OHIRAA's applicable policies.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Section 12",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-12",
    linkLabel: "Read Customization & Made-to-Order Terms",
  },
  certification: {
    id: "summary-certification",
    policyType: "certification",
    title: "Product Quality & Certification",
    slug: "terms-of-use-18",
    shortSummary:
      "Unless stated otherwise, OHIRAA diamonds are lab-grown diamonds. Availability and type of certification or grading report depend on the specific diamond, product specification and applicable requirement. OHIRAA does not claim a product is independently certified without the corresponding certificate.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Sections 6 & 18",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-18",
    linkLabel: "Read Product Quality & Certification",
  },
  care: {
    id: "summary-care",
    policyType: "care",
    title: "Jewellery Care & Maintenance",
    slug: "terms-of-use-19",
    shortSummary:
      "Keep jewellery away from harsh chemicals, perfumes, cosmetics, lotions, cleaning agents and moisture. Remove pieces during impact risk, store carefully in a dry, clean place, and have cleaning, inspection, resizing and repairs handled by experts.",
    sourceDocument: "TERMS OF USE.docx",
    sourceSection: "Section 19",
    sourceVersion: "Supplied Draft (no effective date)",
    approvalStatus: "pending_confirmation",
    href: "/policies#terms-of-use-19",
    linkLabel: "Read Jewellery Care & Maintenance",
  },
};
