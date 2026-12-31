import type { CollectionContentSection, CollectionFaqItem } from "./types";

export type CategorySeoTemplate = {
  id: string;
  label: string;
  shortDescription: string;
  seoContent: string;
  contentSections: CollectionContentSection[];
  faqItems: CollectionFaqItem[];
  relatedCollectionIds: string[];
};

/**
 * Editable editorial starter templates strictly aligned with OHIRAA's actual
 * catalogue and verified brand practices (no invented warranties or certifications).
 * Templates are ONLY loaded on explicit admin action and start as Draft for review.
 */
export const CATEGORY_SEO_TEMPLATES: Record<string, CategorySeoTemplate> = {
  rings: {
    id: "rings",
    label: "Rings",
    shortDescription:
      "Discover the OHIRAA collection of fine gold and lab-grown diamond rings, where timeless silhouettes meet contemporary refinement. Explore solitaire, eternity, fashion, Toi et Moi, and cocktail designs created to celebrate individuality and meaningful everyday moments.",
    seoContent:
      "<p>Every ring in the OHIRAA collection is thoughtfully proportioned to balance luminous sparkle with comfortable daily wear. Whether you are drawn to a poised solitaire silhouette, a sculptural statement band, or a dual-stone design rich in symbolism, each piece reflects refined detailing and enduring elegance.</p>",
    contentSections: [
      {
        id: "rings-about",
        type: "about",
        heading: "Explore Our Ring Collection",
        bodyHtml:
          "<p>Our ring edit brings together classic elegance and expressive modern forms across fine gold settings and lab-grown diamonds. From delicate stacking bands crafted for subtle layering to confident cocktail rings shaped for evening occasions, each silhouette is designed to feel personal and effortless.</p><p>Clean proportions, smooth inner profiles, and considered stone arrangements ensure every ring wears beautifully on its own or paired beside cherished favourites across changing seasons and milestones.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "rings-styles",
        type: "styles",
        heading: "Explore Different Ring Styles",
        bodyHtml:
          "<p>Choose a silhouette that mirrors your personal aesthetic and the moments you want to commemorate.</p>",
        enabled: true,
        order: 20,
        styles: [
          {
            id: "st-solitaire",
            label: "Solitaire Rings",
            description:
              "Clean, timeless single-stone designs that celebrate uninterrupted brilliance and poised simplicity.",
            href: "/rings/solitaire-rings",
          },
          {
            id: "st-eternity",
            label: "Eternity Bands",
            description:
              "Continuous rows of diamonds crafted for effortless stacking, anniversaries, and everyday radiance.",
            href: "/rings/eternity-bands",
          },
          {
            id: "st-fashion",
            label: "Fashion Rings",
            description:
              "Architectural textures and sculptural gold profiles created for distinctive day-to-evening styling.",
            href: "/rings/fashion-rings",
          },
          {
            id: "st-toi-et-moi",
            label: "Toi et Moi Rings",
            description:
              "Poetic two-stone compositions uniting complementary cuts in a balanced, contemporary setting.",
            href: "/rings/toi-et-moi-rings",
          },
          {
            id: "st-cocktail",
            label: "Cocktail Rings",
            description:
              "Expressive statement silhouettes designed to anchor evening dressing and celebratory occasions.",
            href: "/rings/cocktail-rings",
          },
        ],
      },
      {
        id: "rings-guide",
        type: "buying_guide",
        heading: "How to Choose Your Ring",
        bodyHtml:
          "<p>Consider how often you plan to wear your ring and which design details complement your hand. Start by choosing a preferred diamond shape and setting profile—lower profiles sit neatly for regular wear, while elevated or statement silhouettes create dramatic presence.</p><p>Select the metal tone that suits your wardrobe—such as yellow, white, or rose gold where available—and verify your US ring size before ordering. For personalised guidance, book a consultation with the OHIRAA concierge.</p>",
        enabled: true,
        order: 30,
      },
      {
        id: "rings-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>To preserve the finish of your ring, remove it before applying lotions, perfumes, or household cleaners, and avoid wearing it during strenuous activity. Store each ring separately in a soft pouch to prevent surface contact, and wipe gently with a clean, dry lint-free cloth after wear.</p>",
        enabled: true,
        order: 40,
      },
    ],
    faqItems: [
      {
        id: "faq-ring-1",
        question: "What styles of rings are available in this collection?",
        answer:
          "OHIRAA offers solitaire rings, eternity bands, fashion rings, Toi et Moi rings, and cocktail rings. You can browse each style directly through the subcategory filters and links above.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-ring-2",
        question: "How do I determine my ring size?",
        answer:
          "Measure the inner diameter of a ring that fits comfortably on the intended finger and compare it with a standard US ring size chart. If you are unsure between two sizes, our concierge team can help you find the right fit.",
        enabled: true,
        order: 20,
      },
      {
        id: "faq-ring-3",
        question: "Which ring style is best suited for everyday wear?",
        answer:
          "Low-profile solitaire rings, eternity bands, and smooth fashion bands are comfortable choices for regular wear because they sit close to the finger and pair effortlessly with other pieces.",
        enabled: true,
        order: 30,
      },
      {
        id: "faq-ring-4",
        question: "How should I care for my diamond ring at home?",
        answer:
          "Keep your ring away from harsh chemicals and store it in its own soft pouch. Clean it gently with warm water, mild soap, and a soft cloth, then pat dry thoroughly.",
        enabled: true,
        order: 40,
      },
      {
        id: "faq-ring-5",
        question: "Can I choose a different metal colour or purity?",
        answer:
          "Available metal colour and purity options vary by design and are listed directly on each product page. Use the Metal Color and Metal Purity filters to narrow down options in the catalogue.",
        enabled: true,
        order: 50,
      },
    ],
    relatedCollectionIds: ["earrings", "necklaces", "bracelets", "best-sellers"],
  },
  earrings: {
    id: "earrings",
    label: "Earrings",
    shortDescription:
      "Explore OHIRAA fine earrings crafted to frame the face with effortless light. From everyday diamond studs and sculpted huggie hoops to fluid drops and statement silhouettes, discover refined pairs designed for poised comfort from morning to evening.",
    seoContent:
      "<p>Balanced weight and thoughtful proportions define every pair of OHIRAA earrings. Designed to move gracefully and catch natural light from every angle, our earring edit transitions smoothly between minimal daily accents and elevated occasion wear.</p>",
    contentSections: [
      {
        id: "earrings-about",
        type: "about",
        heading: "Explore Our Earring Collection",
        bodyHtml:
          "<p>Our earring collection pairs timeless sparkle with modern sculptural ease. Whether you prefer the quiet brilliance of classic studs, the polished curve of gold hoops, or cascading evening drops, each pair is finished with close attention to symmetry, drape, and wearer comfort.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "earrings-styles",
        type: "styles",
        heading: "Explore Different Earring Styles",
        bodyHtml:
          "<p>Discover silhouettes suited to everyday styling, layered ear stacks, and formal occasions.</p>",
        enabled: true,
        order: 20,
        styles: [
          {
            id: "st-stud",
            label: "Stud Earrings",
            description:
              "Understated floral and solitaire studs designed for luminous, versatile daily wear.",
            href: "/earrings/stud-earrings",
          },
          {
            id: "st-hoops",
            label: "Hoops & Huggies",
            description:
              "Sculpted gold hoops and close-fitting diamond huggies ideal for solo wear or curated stacks.",
            href: "/earrings/hoops-huggies-earrings",
          },
          {
            id: "st-drop",
            label: "Drop & Dangle Earrings",
            description:
              "Graceful elongated designs that bring gentle movement and sparkle to evening looks.",
            href: "/earrings/drop-dangle-earrings",
          },
          {
            id: "st-cocktail-ear",
            label: "Cocktail & Statement Earrings",
            description:
              "Distinctive silhouettes crafted to anchor celebrations and tailored occasion dressing.",
            href: "/earrings/cocktail-statement-earrings",
          },
        ],
      },
      {
        id: "earrings-guide",
        type: "buying_guide",
        heading: "How to Choose Your Earrings",
        bodyHtml:
          "<p>Think about the proportions you enjoy wearing most. Compact studs and snug huggies offer lightweight comfort for long days, while drop and statement silhouettes draw focus to the jawline and neckline. Review each product's listed length, width, and fastening style before selecting your pair.</p>",
        enabled: true,
        order: 30,
      },
      {
        id: "earrings-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>Put earrings on after applying hairspray, fragrance, or skincare to keep surfaces luminous. Store pairs separately to prevent posts from bending or scratching, and gently wipe them dry with a soft lint-free cloth after each wear.</p>",
        enabled: true,
        order: 40,
      },
    ],
    faqItems: [
      {
        id: "faq-ear-1",
        question: "What earring styles are available at OHIRAA?",
        answer:
          "You can explore stud earrings, hoops and huggies, drop and dangle designs, and cocktail or statement silhouettes across the collection.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-ear-2",
        question: "Which earrings work best for everyday wear?",
        answer:
          "Lightweight diamond studs and close-fitting huggie hoops are comfortable everyday choices that transition easily between work, travel, and evening plans.",
        enabled: true,
        order: 20,
      },
      {
        id: "faq-ear-3",
        question: "How do I compare earring size and drop length?",
        answer:
          "Each product page lists available earring length and width measurements so you can compare proportions against a favourite pair at home.",
        enabled: true,
        order: 30,
      },
      {
        id: "faq-ear-4",
        question: "How should I clean and store my earrings?",
        answer:
          "Wipe earrings gently with a soft, dry cloth after wear and store each pair in its own pouch so delicate settings and backs stay protected.",
        enabled: true,
        order: 40,
      },
    ],
    relatedCollectionIds: ["rings", "necklaces", "bracelets", "bloom"],
  },
  necklaces: {
    id: "necklaces",
    label: "Necklaces",
    shortDescription:
      "Discover OHIRAA fine necklaces designed to drape gracefully along every neckline. Explore fluid diamond tennis strands, layered chains, luminous solitaire pendants, pearls, collars, and modern mangalsutras crafted for timeless versatility.",
    seoContent:
      "<p>From delicate everyday pendants to sculpted statement collars, our necklace collection celebrates fluid line work and luminous balance. Each piece is composed to shine effortlessly solo or layer harmoniously with complementary chain lengths.</p>",
    contentSections: [
      {
        id: "necklaces-about",
        type: "about",
        heading: "Explore Our Necklace Collection",
        bodyHtml:
          "<p>Our necklace edit unites classic diamond brilliance with refined contemporary styling. Designed for smooth articulation against the collarbone, each piece moves naturally with you across daily dressing, milestone celebrations, and evening wear.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "necklaces-styles",
        type: "styles",
        heading: "Explore Different Necklace Styles",
        bodyHtml:
          "<p>Find the right focal point and drape for every neckline and occasion.</p>",
        enabled: true,
        order: 20,
        styles: [
          {
            id: "st-n-tennis",
            label: "Tennis Necklaces",
            description: "Articulated strands of uniform brilliance suited to timeless occasion styling.",
            href: "/necklaces/tennis-necklaces",
          },
          {
            id: "st-n-layered",
            label: "Layered Necklaces",
            description: "Multi-strand compositions proportioned for effortless depth and texture.",
            href: "/necklaces/layered-necklaces",
          },
          {
            id: "st-n-pendant",
            label: "Solitaire Pendant Necklaces",
            description: "Refined focal diamonds suspended on slender fine chains for everyday polish.",
            href: "/necklaces/solitaire-pendant-necklaces",
          },
          {
            id: "st-n-initial",
            label: "Initial Pendant Necklaces",
            description: "Personal keepsake pendants suited to gifting and layered everyday styling.",
            href: "/necklaces/initial-pendant-necklaces",
          },
          {
            id: "st-n-pearl",
            label: "Pearl Necklaces",
            description: "Lustrous classic strands combining heritage elegance with fine gold clasps.",
            href: "/necklaces/pearl-necklaces",
          },
          {
            id: "st-n-mangal",
            label: "Mangalsutra",
            description: "Contemporary diamond mangalsutras honoring tradition with delicate everyday poise.",
            href: "/necklaces/mangalsutra",
          },
        ],
      },
      {
        id: "necklaces-guide",
        type: "buying_guide",
        heading: "How to Choose Your Necklace",
        bodyHtml:
          "<p>Consider both necklace length and pendant proportion in relation to your preferred necklines. Shorter collars and chokers frame open necklines closely, while 16–18 inch chains sit gracefully at the collarbone for pendants and layering. Check individual product pages for exact listed lengths and widths.</p>",
        enabled: true,
        order: 30,
      },
      {
        id: "necklaces-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>Fasten clasps before storing necklaces flat or hanging them individually to prevent tangling and kinks. Keep fine chains and pearls away from perfumes and moisture, wiping gently with a soft cloth before placing them back in a pouch.</p>",
        enabled: true,
        order: 40,
      },
    ],
    faqItems: [
      {
        id: "faq-neck-1",
        question: "What necklace lengths are typically available?",
        answer:
          "Available lengths vary by design—many pendant and layered styles are offered around 16 to 18 inches. Check each product page for exact measurement details.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-neck-2",
        question: "How can I layer necklaces without tangling?",
        answer:
          "Pair necklaces with distinct chain lengths and complementary weights—such as a shorter solitaire pendant with a slightly longer layered chain—and fasten clasps individually before storing.",
        enabled: true,
        order: 20,
      },
      {
        id: "faq-neck-3",
        question: "How should I care for pearl and diamond necklaces?",
        answer:
          "Apply fragrance before putting on your necklace. Wipe diamonds gently with a dry soft cloth and store pearls flat in a soft pouch away from sharper jewellery.",
        enabled: true,
        order: 30,
      },
      {
        id: "faq-neck-4",
        question: "Which necklace styles are suited for daily wear?",
        answer:
          "Solitaire pendants, initial pendants, and minimal mangalsutras offer refined lightness and versatile proportions for effortless everyday wear.",
        enabled: true,
        order: 40,
      },
    ],
    relatedCollectionIds: ["rings", "earrings", "bracelets", "grace"],
  },
  bracelets: {
    id: "bracelets",
    label: "Bracelets",
    shortDescription:
      "Explore OHIRAA fine bracelets designed for quiet movement and effortless stacking. Discover articulated diamond tennis bracelets, sculptural cuffs, sleek bangles, chain links, and delicate charm silhouettes finished in refined gold tones.",
    seoContent:
      "<p>Created to move seamlessly with every gesture, our bracelet collection balances articulated flexibility with polished architectural form. Wear a single piece for understated poise or build a curated wrist stack combining contrasting textures.</p>",
    contentSections: [
      {
        id: "bracelets-about",
        type: "about",
        heading: "Explore Our Bracelet Collection",
        bodyHtml:
          "<p>From timeless diamond tennis bracelets to sculptural gold cuffs and modern chain links, each piece in the OHIRAA bracelet edit is thoughtfully balanced for comfort, security, and luminous visual harmony.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "bracelets-styles",
        type: "styles",
        heading: "Explore Different Bracelet Styles",
        bodyHtml:
          "<p>Choose silhouettes suited to solo elegance or expressive layered stacks.</p>",
        enabled: true,
        order: 20,
        styles: [
          {
            id: "st-b-tennis",
            label: "Tennis Bracelets",
            description: "Articulated lines of radiant stones engineered to drape smoothly around the wrist.",
            href: "/bracelets/tennis-bracelets",
          },
          {
            id: "st-b-cuff",
            label: "Cuff Bracelets & Bangles",
            description: "Sculptural open cuffs and structured bangles with refined modern presence.",
            href: "/bracelets/cuff-bracelet-bangles",
          },
          {
            id: "st-b-chain",
            label: "Chain Bracelets",
            description: "Fluid polished link designs created for effortless everyday layering.",
            href: "/bracelets/chain-bracelets",
          },
          {
            id: "st-b-charm",
            label: "Charm Bracelets",
            description: "Delicate keepsake chains accented with luminous diamond motifs.",
            href: "/bracelets/charm-bracelets",
          },
        ],
      },
      {
        id: "bracelets-guide",
        type: "buying_guide",
        heading: "How to Choose Your Bracelet",
        bodyHtml:
          "<p>Measure snugly around your wrist bone with a soft tape and allow approximately 0.5 to 1 inch of ease for a comfortable drape on chain and tennis bracelets. Compare listed bracelet length and width specifications on each product page before selecting your preferred style and clasp feel.</p>",
        enabled: true,
        order: 30,
      },
      {
        id: "bracelets-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>Remove bracelets before typing heavily, exercising, or using household products. Store each bracelet separately so links and hinged bangles stay protected from abrasion, and gently buff with a soft dry cloth after wear.</p>",
        enabled: true,
        order: 40,
      },
    ],
    faqItems: [
      {
        id: "faq-br-1",
        question: "How do I find the right bracelet length?",
        answer:
          "Wrap a flexible measuring tape around your wrist bone and add 0.5 to 1 inch depending on whether you prefer a closer or slightly relaxed drape.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-br-2",
        question: "Can I stack different bracelet styles together?",
        answer:
          "Yes—pairing a structured bangle or cuff with a fluid tennis or chain bracelet creates balanced contrast. Leave slight space so surfaces do not rub excessively.",
        enabled: true,
        order: 20,
      },
      {
        id: "faq-br-3",
        question: "How should I care for my bracelet?",
        answer:
          "Fasten clasps before storing each piece individually in a soft pouch, keep away from water and chemicals, and polish gently with a clean lint-free cloth.",
        enabled: true,
        order: 30,
      },
      {
        id: "faq-br-4",
        question: "What bracelet designs are included in this collection?",
        answer:
          "The OHIRAA bracelet collection features tennis bracelets, cuff bracelets and bangles, chain bracelets, and charm bracelets.",
        enabled: true,
        order: 40,
      },
    ],
    relatedCollectionIds: ["rings", "necklaces", "earrings", "amore"],
  },
  pendants: {
    id: "pendants",
    label: "Pendants",
    shortDescription:
      "Explore OHIRAA pendant necklaces where refined focal stones meet delicate fine chains. Designed for understated everyday radiance, meaningful gifting, and effortless collarbone layering.",
    seoContent:
      "<p>A thoughtfully proportioned pendant brings quiet focus to any neckline. Choose classic solitaire sparkle or personal initial motifs designed to layer smoothly with other chains.</p>",
    contentSections: [
      {
        id: "pendants-about",
        type: "about",
        heading: "Explore Our Pendant Collection",
        bodyHtml:
          "<p>Our pendant necklaces celebrate minimalist proportion and effortless wearability. Each focal motif hangs cleanly at the collarbone, bringing subtle luminosity to tailored workwear and evening silhouettes alike.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "pendants-styles",
        type: "styles",
        heading: "Explore Pendant Styles",
        bodyHtml: "<p>Select a focal design suited to personal expression or thoughtful gifting.</p>",
        enabled: true,
        order: 20,
        styles: [
          {
            id: "st-p-solitaire",
            label: "Solitaire Pendant Necklaces",
            description: "Timeless single-diamond focal pendants suspended on fine chains.",
            href: "/necklaces/solitaire-pendant-necklaces",
          },
          {
            id: "st-p-initial",
            label: "Initial Pendant Necklaces",
            description: "Personal alphabet silhouettes tailored for layering and meaningful gifts.",
            href: "/necklaces/initial-pendant-necklaces",
          },
        ],
      },
      {
        id: "pendants-guide",
        type: "buying_guide",
        heading: "How to Choose Your Pendant",
        bodyHtml:
          "<p>Match pendant scale and chain drop to your neckline: delicate solitaire pendants sit beautifully on 16–18 inch chains for daily wear, while paired lengths create effortless layered dimension.</p>",
        enabled: true,
        order: 30,
      },
      {
        id: "pendants-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>Store pendants with the clasp fastened and chain laid flat to avoid knots. Keep away from perfumes and lotions, and wipe gently with a dry lint-free cloth after wear.</p>",
        enabled: true,
        order: 40,
      },
    ],
    faqItems: [
      {
        id: "faq-pend-1",
        question: "What pendant designs are available?",
        answer:
          "Browse solitaire pendant necklaces and initial pendant necklaces within our Necklaces collection.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-pend-2",
        question: "How do I pair a pendant with other necklaces?",
        answer:
          "Layer a shorter pendant with a slightly longer chain or layered necklace to maintain clear spacing between focal points.",
        enabled: true,
        order: 20,
      },
      {
        id: "faq-pend-3",
        question: "How should I care for a fine pendant chain?",
        answer:
          "Keep chains fastened when stored, separate them in soft pouches, and avoid wearing them while sleeping or exercising.",
        enabled: true,
        order: 30,
      },
    ],
    relatedCollectionIds: ["necklaces", "earrings", "bracelets", "best-sellers"],
  },
  bangles: {
    id: "bangles",
    label: "Bangles & Cuffs",
    shortDescription:
      "Discover OHIRAA sculptural cuffs and structured bangles crafted in refined gold silhouettes. Wear solo for clean architectural elegance or pair with delicate chain and tennis bracelets.",
    seoContent:
      "<p>Structured bangles and open cuffs introduce clean sculptural line work to the wrist. Balanced profiles ensure graceful everyday comfort and effortless pairing across your jewellery wardrobe.</p>",
    contentSections: [
      {
        id: "bangles-about",
        type: "about",
        heading: "Explore Our Bangle & Cuff Designs",
        bodyHtml:
          "<p>Our cuff and bangle edit highlights tactile gold contours and subtle pavé detailing. Each silhouette is designed to sit comfortably against the wrist while making a refined, modern statement.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "bangles-guide",
        type: "buying_guide",
        heading: "How to Choose the Right Fit",
        bodyHtml:
          "<p>Open cuffs slip gently over the narrowest side of the wrist, while hinged bangles offer an effortless tailored fit. Review product dimensions and styling photos before selecting your ideal silhouette.</p>",
        enabled: true,
        order: 20,
      },
      {
        id: "bangles-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>Avoid bending open cuffs repeatedly to preserve their shape. Store bangles separately in soft pouches and wipe gently with a dry cloth to maintain a luminous finish.</p>",
        enabled: true,
        order: 30,
      },
    ],
    faqItems: [
      {
        id: "faq-bng-1",
        question: "What is the difference between a cuff and a bangle?",
        answer:
          "A cuff features a sleek open silhouette that slips comfortably onto the side of the wrist, while a bangle forms a closed or hinged circle around the wrist.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-bng-2",
        question: "How should I care for gold bangles and cuffs?",
        answer:
          "Remove bangles before strenuous activity, keep them away from harsh chemicals, and store them individually to avoid surface marks.",
        enabled: true,
        order: 20,
      },
    ],
    relatedCollectionIds: ["bracelets", "rings", "necklaces", "earrings"],
  },
  "for-him": {
    id: "for-him",
    label: "For Him",
    shortDescription:
      "Explore OHIRAA For Him—architectural signet rings, structured gold links, fine dress watches, brooches, cufflinks, and formal shirt studs crafted for understated modern distinction.",
    seoContent:
      "<p>Designed with clean geometry and restrained finishes, the OHIRAA For Him collection elevates both tailored dressing and everyday essentials with enduring confidence.</p>",
    contentSections: [
      {
        id: "him-about",
        type: "about",
        heading: "Explore Our For Him Collection",
        bodyHtml:
          "<p>From heavyweight curb bracelets and architectural signet rings to formal cufflinks and lapel brooches, each piece balances crisp lines with timeless wearability.</p>",
        enabled: true,
        order: 10,
      },
      {
        id: "him-styles",
        type: "styles",
        heading: "Explore Men's Essentials",
        bodyHtml: "<p>Browse signature silhouettes crafted for everyday wear and formal occasions.</p>",
        enabled: true,
        order: 20,
        styles: [
          {
            id: "st-h-rings",
            label: "Men's Rings",
            description: "Signet rings and structured bands with clean architectural proportions.",
            href: "/for-him/rings",
          },
          {
            id: "st-h-chains",
            label: "Chains & Pendants",
            description: "Polished link chains and restrained tag pendants for versatile styling.",
            href: "/for-him/chains-pendants",
          },
          {
            id: "st-h-bracelets",
            label: "Men's Bracelets",
            description: "Structured link and bar bracelets suited to solo wear or watch pairings.",
            href: "/for-him/bracelets",
          },
          {
            id: "st-h-cufflinks",
            label: "Cufflinks",
            description: "Tailored finishing details designed to complement formal shirting.",
            href: "/for-him/cufflinks",
          },
        ],
      },
      {
        id: "him-care",
        type: "care",
        heading: "Craftsmanship and Jewellery Care",
        bodyHtml:
          "<p>Store rings, bracelets, and cufflinks in individual soft pouches to protect polished and brushed surfaces. Wipe gently with a clean, dry cloth after wear and avoid exposure to moisture or chemicals.</p>",
        enabled: true,
        order: 30,
      },
    ],
    faqItems: [
      {
        id: "faq-him-1",
        question: "What pieces are included in the For Him collection?",
        answer:
          "The collection includes rings, chains and pendants, bracelets, watches, brooches, cufflinks, and shirt studs and pins.",
        enabled: true,
        order: 10,
      },
      {
        id: "faq-him-2",
        question: "How do I choose the right ring or bracelet fit?",
        answer:
          "Check listed measurements on each product page or reach out to our concierge team for personalised sizing guidance.",
        enabled: true,
        order: 20,
      },
    ],
    relatedCollectionIds: ["rings", "bracelets", "necklaces", "best-sellers"],
  },
};

export function inferTemplateKey(slug: string, routePath: string): string {
  const lower = `${slug} ${routePath}`.toLowerCase();
  if (lower.includes("pendant")) return "pendants";
  if (lower.includes("bangle") || lower.includes("cuff")) return "bangles";
  if (lower.includes("for-him")) return "for-him";
  if (lower.includes("earring")) return "earrings";
  if (lower.includes("necklace") || lower.includes("mangalsutra") || lower.includes("choker")) return "necklaces";
  if (lower.includes("bracelet")) return "bracelets";
  return "rings";
}
