"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useCart } from "./cart-context";
import { formatUsd } from "@/lib/currency";
import { POLICY_SUMMARIES } from "@/lib/policies";
import { CarouselArrow } from "@/components/carousel-arrow";
import PeekRating from "./peek-rating";
import {
  collectionCatalogs,
  findProductBySlug,
  getProductBreadcrumbItems,
  getProductPrimaryHierarchy,
  resolveProductJewelleryType,
} from "@/lib/collection-catalogs";
import {
  buildProductDetailRows,
  getProductSizeSelectorConfig,
  getSizingGuideText,
} from "@/lib/product-attributes";
import { getProductHref } from "@/lib/subcategory-routes";
import styles from "./product-pages.module.css";

const eternalSolisGalleries: Record<string, { src: string; alt: string }[]> = {
  Gold: [
    { src: "/assets/products/eternal-solis/gold-1.jpg", alt: "Eternal Solis Ring in 18K Yellow Gold, three-quarter view" },
    { src: "/assets/products/eternal-solis/gold-2.jpg", alt: "Eternal Solis Ring in 18K Yellow Gold, gallery angle view" },
    { src: "/assets/products/eternal-solis/gold-3.jpg", alt: "Eternal Solis Ring in 18K Yellow Gold, side profile view" },
    { src: "/assets/products/eternal-solis/gold-4.jpg", alt: "Eternal Solis Ring in 18K Yellow Gold, top-down view" },
  ],
  Silver: [
    { src: "/assets/products/eternal-solis/silver-1.jpg", alt: "Eternal Solis Ring in Silver, three-quarter view" },
    { src: "/assets/products/eternal-solis/silver-2.jpg", alt: "Eternal Solis Ring in Silver, gallery angle view" },
    { src: "/assets/products/eternal-solis/silver-3.jpg", alt: "Eternal Solis Ring in Silver, side profile view" },
    { src: "/assets/products/eternal-solis/silver-4.jpg", alt: "Eternal Solis Ring in Silver, top-down view" },
  ],
  "Rose Gold": [
    { src: "/assets/products/eternal-solis/rose-1.jpg", alt: "Eternal Solis Ring in 18K Rose Gold, three-quarter view" },
    { src: "/assets/products/eternal-solis/rose-2.jpg", alt: "Eternal Solis Ring in 18K Rose Gold, gallery angle view" },
    { src: "/assets/products/eternal-solis/rose-3.jpg", alt: "Eternal Solis Ring in 18K Rose Gold, side profile view" },
    { src: "/assets/products/eternal-solis/rose-4.jpg", alt: "Eternal Solis Ring in 18K Rose Gold, top-down view" },
  ],
};

const defaultGallery = eternalSolisGalleries.Gold;

const metals = [
  { name: "Gold", filter: "none" },
  { name: "Silver", filter: "saturate(0) brightness(1.06)" },
  { name: "Rose Gold", filter: "hue-rotate(-18deg) saturate(1.12)" },
];

const purities = ["9KT", "12KT", "14KT", "18KT"];
const clarities = ["VVS", "VS"];

interface CustomerStory {
  id: string;
  date: string;
  displayDate: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  photo?: {
    src: string;
    alt: string;
  };
}

const ratingLabels = ["Poor", "Fair", "Good", "Great", "Superb"];

const customerStories: CustomerStory[] = [
  {
    id: "ananya-r",
    date: "SAMPLE REVIEW · 10 Jan 2026",
    displayDate: "January 10, 2026",
    author: "Ananya R.",
    rating: 5,
    title: "My DREAM ring!",
    body: "The finish is lovely and the ring feels comfortable for everyday wear. I love how simple and radiant the solitaire looks in natural sunlight—the detailing is even more beautiful in person.",
    photo: {
      src: "/assets/reviews/review-01.jpg",
      alt: "Customer photo by Ananya R. wearing the solitaire gold ring at the beach",
    },
  },
  {
    id: "mira-s",
    date: "SAMPLE REVIEW · 02 Jan 2026",
    displayDate: "January 2, 2026",
    author: "Mira S.",
    rating: 5,
    title: "Elegant and timeless",
    body: "A delicate design with a beautiful shine. It arrived carefully packed in the presentation box and made a wonderful keepsake gift.",
    photo: {
      src: "/assets/reviews/review-02.jpg",
      alt: "Customer photo by Mira S. showing the gold ring inside a wooden presentation box",
    },
  },
  {
    id: "rhea-p",
    date: "SAMPLE REVIEW · 27 Dec 2025",
    displayDate: "December 27, 2025",
    author: "Rhea P.",
    rating: 5,
    title: "A lovely everyday piece",
    body: "Minimal, graceful and easy to style. Took this on our trip and could not stop admiring how the gold band catches the daylight.",
    photo: {
      src: "/assets/reviews/review-03.jpg",
      alt: "Customer photo by Rhea P. wearing the ring against a mountain canyon view",
    },
  },
  {
    id: "kavya-m",
    date: "SAMPLE REVIEW · 19 Dec 2025",
    displayDate: "December 19, 2025",
    author: "Kavya M.",
    rating: 5,
    title: "Craftsmanship beyond expectations",
    body: "The prong work is remarkably neat and the slim profile sits effortlessly on the finger without catching on clothing. Truly timeless.",
    photo: {
      src: "/assets/reviews/review-04.jpg",
      alt: "Customer photo by Kavya M. showing the ring centered in its dark wood gift box",
    },
  },
  {
    id: "naina-d",
    date: "SAMPLE REVIEW · 11 Dec 2025",
    displayDate: "December 11, 2025",
    author: "Naina D.",
    rating: 5,
    title: "Sparkles in every light",
    body: "I wanted something refined and understated, and this ring exceeded every expectation. The warmth of the 18KT gold pairs so well with the diamond.",
    photo: {
      src: "/assets/reviews/review-05.jpg",
      alt: "Customer photo by Naina D. wearing the gold solitaire ring near garden roses",
    },
  },
  {
    id: "ishita-v",
    date: "SAMPLE REVIEW · 03 Dec 2025",
    displayDate: "December 3, 2025",
    author: "Ishita V.",
    rating: 4,
    title: "Pairs effortlessly with a band",
    body: "Stacks smoothly next to a plain gold band with zero gap. Lightweight and comfortable from morning to evening.",
    photo: {
      src: "/assets/reviews/review-06.jpg",
      alt: "Customer photo by Ishita V. wearing the solitaire ring stacked with a gold band",
    },
  },
  {
    id: "meera-k",
    date: "SAMPLE REVIEW · 24 Nov 2025",
    displayDate: "November 24, 2025",
    author: "Meera K.",
    rating: 5,
    title: "Understated luxury",
    body: "Delicate proportions with serious brilliance. Friends keep asking where it is from whenever we meet for coffee.",
    photo: {
      src: "/assets/reviews/review-07.jpg",
      alt: "Customer photo by Meera K. wearing the ring while holding an espresso cup",
    },
  },
  {
    id: "sana-t",
    date: "SAMPLE REVIEW · 15 Nov 2025",
    displayDate: "November 15, 2025",
    author: "Sana T.",
    rating: 4,
    title: "Clean setting and great packaging",
    body: "Love the side-profile gallery and warm suede box. Sizing was spot-on right out of the box.",
    photo: {
      src: "/assets/reviews/review-08.jpg",
      alt: "Customer photo by Sana T. showing the side profile of the ring in a suede box",
    },
  },
];

function renderStars(rating: number) {
  return `${"★".repeat(rating)}${"☆".repeat(Math.max(0, 5 - rating))}`;
}

interface SelectOption {
  value: string;
  label: string;
}

function ThemedSelect({
  id,
  labelId,
  options,
  value,
  onChange,
  variant = "field",
}: {
  id: string;
  labelId: string;
  options: SelectOption[];
  value: string;
  onChange: (nextValue: string) => void;
  variant?: "field" | "inline";
}) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(0, options.findIndex((option) => option.value === value)),
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const activeOption = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  const toggleMenu = () => {
    setOpen((prev) => {
      if (!prev) {
        const currentIndex = options.findIndex((option) => option.value === value);
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
      }
      return !prev;
    });
  };

  const selectAt = (index: number) => {
    const chosen = options[index];
    if (!chosen) return;
    onChange(chosen.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        const currentIndex = options.findIndex((option) => option.value === value);
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
        setOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        const currentIndex = options.findIndex((option) => option.value === value);
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
        setOpen(true);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if (event.key === "Home" && open) {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End" && open) {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
      return;
    }

    if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      selectAt(highlightedIndex);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`${styles.themedSelect} ${variant === "inline" ? styles.themedSelectInline : styles.themedSelectField}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`${styles.themedSelectTrigger} ${open ? styles.themedSelectTriggerOpen : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={`${labelId} ${id}`}
        onClick={toggleMenu}
      >
        <span>{activeOption?.label}</span>
        <svg
          className={`${styles.themedSelectChevron} ${open ? styles.themedSelectChevronOpen : ""}`}
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className={styles.themedSelectMenu}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                className={`${styles.themedSelectOption} ${isSelected ? styles.themedSelectOptionSelected : ""} ${isHighlighted ? styles.themedSelectOptionActive : ""}`}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectAt(index)}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const reviewSortOptions: SelectOption[] = [
  { value: "highest", label: "Highest Rating" },
  { value: "lowest", label: "Lowest Rating" },
  { value: "recent", label: "Most Recent" },
  { value: "oldest", label: "Oldest" },
];

export function EternalSolisProduct({ selectedSlug }: { selectedSlug?: string }) {
  const activeProduct = findProductBySlug(selectedSlug);
  const { categorySlug } = getProductPrimaryHierarchy(activeProduct);
  const activeCollectionSlug = categorySlug ?? "rings";
  const activeCollectionCatalog = collectionCatalogs[activeCollectionSlug];
  const jewelleryType = resolveProductJewelleryType(activeProduct);
  const sizeSelector = getProductSizeSelectorConfig(
    jewelleryType,
    activeProduct.variantOptions,
    activeProduct.specifications,
  );
  const supportsDiamondClarity =
    jewelleryType === "ring" ||
    jewelleryType === "necklace" ||
    jewelleryType === "bracelet" ||
    jewelleryType === "earring";
  const availableMetals = activeProduct.variantOptions?.metalColors?.length
    ? metals.filter((item) => activeProduct.variantOptions!.metalColors!.includes(item.name))
    : metals;
  const displayMetals = availableMetals.length ? availableMetals : metals;
  const availablePurities = activeProduct.variantOptions?.metalPurities?.length
    ? activeProduct.variantOptions.metalPurities
    : purities;
  const availableClarities = activeProduct.variantOptions?.diamondClarities?.length
    ? activeProduct.variantOptions.diamondClarities
    : clarities;
  const breadcrumbItems = getProductBreadcrumbItems(activeProduct);
  const isEternalSolis = activeProduct.slug === "eternal-solis-ring";
  const recommendedProducts = activeCollectionCatalog.filter((item) => item.slug !== activeProduct.slug).slice(0, 8);

  const goldValue = Math.round(activeProduct.price * 0.48);
  const diamondValue = Math.round(activeProduct.price * 0.34);
  const makingCharges = Math.round(activeProduct.price * 0.12);
  const gst = activeProduct.price - goldValue - diamondValue - makingCharges;
  const breakdownRows = [
    ["Gold value", formatUsd(goldValue)],
    ["Diamond price after 5% discount", formatUsd(diamondValue)],
    ["Making charges", formatUsd(makingCharges)],
    ["GST (3%)", formatUsd(gst)],
  ];

  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [isDraggingGallery, setIsDraggingGallery] = useState(false);
  const [galleryDragOffset, setGalleryDragOffset] = useState(0);
  const galleryDragRef = useRef<{ pointerId: number; startX: number; width: number } | null>(null);
  const galleryWheelCooldownRef = useRef(0);
  const [metal, setMetal] = useState("Gold");
  const [size, setSize] = useState("5");
  const [purity, setPurity] = useState("18KT");
  const [clarity, setClarity] = useState("VVS");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const toggleAccordion = (key: string) =>
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submittedReviews, setSubmittedReviews] = useState<CustomerStory[]>([]);
  const [draftRating, setDraftRating] = useState(5);
  const [draftAuthor, setDraftAuthor] = useState("");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);
  const [draftPhotoName, setDraftPhotoName] = useState("");
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewSort, setReviewSort] = useState("highest");
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [activeReviewIndex, setActiveReviewIndex] = useState<number | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [canScrollRecPrev, setCanScrollRecPrev] = useState(false);
  const [canScrollRecNext, setCanScrollRecNext] = useState(true);
  const photoTrackRef = useRef<HTMLDivElement>(null);
  const recTrackRef = useRef<HTMLDivElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const writeModalRef = useRef<HTMLDivElement>(null);
  const writeTriggerRef = useRef<HTMLButtonElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const allStories = useMemo(() => [...submittedReviews, ...customerStories], [submittedReviews]);
  const allPhotoStories = useMemo(
    () => allStories.filter((story): story is CustomerStory & { photo: NonNullable<CustomerStory["photo"]> } => Boolean(story.photo)),
    [allStories],
  );
  const averageRating = useMemo(() => {
    const total = allStories.reduce((sum, item) => sum + item.rating, 0);
    return (total / allStories.length).toFixed(1);
  }, [allStories]);

  const sortedStories = useMemo(() => [...allStories].sort((a, b) => {
    const dateA = new Date(a.date.split("·")[1].trim()).getTime();
    const dateB = new Date(b.date.split("·")[1].trim()).getTime();
    if (reviewSort === "oldest") return dateA - dateB;
    if (reviewSort === "highest") return b.rating - a.rating || dateB - dateA;
    if (reviewSort === "lowest") return a.rating - b.rating || dateB - dateA;
    return dateB - dateA;
  }), [allStories, reviewSort]);

  const visibleStories = showAllReviews ? sortedStories : sortedStories.slice(0, 3);
  const activeModalReview = activeReviewIndex !== null ? allPhotoStories[activeReviewIndex] : null;

  const updateTrackControls = useCallback(
    (
      track: HTMLDivElement | null,
      setPrev: (value: boolean) => void,
      setNext: (value: boolean) => void,
    ) => {
      if (!track) return;
      setPrev(track.scrollLeft > 4);
      setNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
    },
    [],
  );

  const updateRailControls = useCallback(
    () => updateTrackControls(photoTrackRef.current, setCanScrollPrev, setCanScrollNext),
    [updateTrackControls],
  );

  const updateRecControls = useCallback(
    () => updateTrackControls(recTrackRef.current, setCanScrollRecPrev, setCanScrollRecNext),
    [updateTrackControls],
  );

  useEffect(() => {
    const syncAllTracks = () => {
      updateRailControls();
      updateRecControls();
    };
    syncAllTracks();
    window.addEventListener("resize", syncAllTracks);
    return () => window.removeEventListener("resize", syncAllTracks);
  }, [updateRailControls, updateRecControls]);

  const scrollTrack = (track: HTMLDivElement | null, direction: -1 | 1, factor: number) => {
    if (!track) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = Math.max(220, Math.round(track.clientWidth * factor));
    track.scrollBy({ left: direction * step, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const scrollPhotoRail = (direction: -1 | 1) => scrollTrack(photoTrackRef.current, direction, 0.6);
  const scrollRecommendations = (direction: -1 | 1) => scrollTrack(recTrackRef.current, direction, 0.78);

  const closeReviewModal = useCallback(() => {
    setActiveReviewIndex(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const stepReviewModal = useCallback((direction: -1 | 1) => {
    setActiveReviewIndex((prev) => {
      if (prev === null || allPhotoStories.length === 0) return null;
      return (prev + direction + allPhotoStories.length) % allPhotoStories.length;
    });
  }, [allPhotoStories.length]);

  const closeWriteModal = useCallback(() => {
    setReviewOpen(false);
    requestAnimationFrame(() => {
      writeTriggerRef.current?.focus();
    });
  }, []);

  const openWriteModal = () => {
    setDraftRating(5);
    setDraftAuthor("");
    setDraftTitle("");
    setDraftBody("");
    setDraftPhoto(null);
    setDraftPhotoName("");
    setIsDraggingPhoto(false);
    setDraftError("");
    setReviewSubmitted(false);
    setReviewOpen(true);
  };

  const handlePhotoFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setDraftError("Please upload an image file (JPG, PNG, or WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDraftError("Please choose an image smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftPhoto(reader.result);
        setDraftPhotoName(file.name);
        setDraftError("");
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!reviewOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    writeModalRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeWriteModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [reviewOpen, closeWriteModal]);

  useEffect(() => {
    if (activeReviewIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalCloseRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeReviewModal();
      if (event.key === "ArrowLeft") stepReviewModal(-1);
      if (event.key === "ArrowRight") stepReviewModal(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeReviewIndex, closeReviewModal, stepReviewModal]);

  const gallery = isEternalSolis
    ? (eternalSolisGalleries[metal] ?? eternalSolisGalleries.Gold)
    : activeCollectionSlug === "rings"
      ? [
          { src: `/assets/${activeProduct.image}`, alt: `${activeProduct.name}, front view` },
          ...defaultGallery.filter((item) => item.src !== `/assets/${activeProduct.image}`).slice(0, 3),
        ]
      : [{ src: `/assets/${activeProduct.image}`, alt: `${activeProduct.name}, front view` }];

  const selectGalleryImage = useCallback((nextIndex: number) => {
    setActiveImage(Math.max(0, Math.min(gallery.length - 1, nextIndex)));
    setZoomed(false);
  }, [gallery.length]);

  const handleGalleryPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    galleryDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      width: event.currentTarget.clientWidth || 1,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDraggingGallery(true);
    setGalleryDragOffset(0);
  };

  const handleGalleryPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = galleryDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const rawDelta = event.clientX - drag.startX;
    const atStartEdge = activeImage === 0 && rawDelta > 0;
    const atEndEdge = activeImage === gallery.length - 1 && rawDelta < 0;
    setGalleryDragOffset(atStartEdge || atEndEdge ? rawDelta * 0.28 : rawDelta);
  };

  const handleGalleryPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = galleryDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Pointer capture may already be released on cancel.
    }
    const deltaX = event.clientX - drag.startX;
    const threshold = Math.min(72, drag.width * 0.16);
    if (event.type === "pointerup" && Math.abs(deltaX) >= threshold) {
      if (deltaX < 0 && activeImage < gallery.length - 1) {
        selectGalleryImage(activeImage + 1);
      } else if (deltaX > 0 && activeImage > 0) {
        selectGalleryImage(activeImage - 1);
      }
    }
    galleryDragRef.current = null;
    setIsDraggingGallery(false);
    setGalleryDragOffset(0);
  };

  const handleGalleryWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 24) return;
    const now = Date.now();
    if (now - galleryWheelCooldownRef.current < 360) return;
    galleryWheelCooldownRef.current = now;
    if (event.deltaX > 0 && activeImage < gallery.length - 1) {
      selectGalleryImage(activeImage + 1);
    } else if (event.deltaX < 0 && activeImage > 0) {
      selectGalleryImage(activeImage - 1);
    }
  };

  const activeFilter = isEternalSolis ? "none" : (metals.find((item) => item.name === metal)?.filter ?? "none");
  const effectiveSize = sizeSelector
    ? (sizeSelector.options.includes(size) ? size : sizeSelector.options[0])
    : undefined;
  const sizeSelectOptions: SelectOption[] = sizeSelector
    ? sizeSelector.options.map((value) => ({
        value,
        label: `${sizeSelector.prefix}${value}${sizeSelector.suffix}`,
      }))
    : [];
  const selectedVariantSummary = [
    metal,
    purity,
    supportsDiamondClarity ? clarity : null,
    sizeSelector && effectiveSize ? `${sizeSelector.prefix}${effectiveSize}${sizeSelector.suffix}` : null,
  ].filter(Boolean) as string[];
  const productDetailRows = buildProductDetailRows(
    jewelleryType,
    activeProduct.specifications,
    {
      metal_color: metal,
      metal_purity: purity,
      diamond_clarity: supportsDiamondClarity ? clarity : undefined,
      ...(sizeSelector && effectiveSize ? { [sizeSelector.key]: effectiveSize } : {}),
    },
  );
  const sizingGuideCopy = getSizingGuideText(jewelleryType);
  const sizeVariantIdSegment = sizeSelector && effectiveSize
    ? `-${sizeSelector.key}-${effectiveSize.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
    : "";
  const cartVariantId = [
    activeProduct.slug,
    metal.toLowerCase().replaceAll(" ", "-"),
    purity.toLowerCase(),
    supportsDiamondClarity ? clarity.toLowerCase() : null,
  ].filter(Boolean).join("-") + sizeVariantIdSegment;

  return (
    <main className={`${styles.page} ${styles.productPage}`}>
      <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          return (
            <Fragment key={`${item.path}-${index}`}>
              {index > 0 && <span>›</span>}
              {isLast ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link href={item.path}>{item.name}</Link>
              )}
            </Fragment>
          );
        })}
      </nav>

      <section className={styles.productDetail}>
        <div className={styles.galleryLayout}>
          <div className={styles.thumbnails} aria-label="Product images">
            {gallery.map((image, index) => (
              <button
                type="button"
                key={index}
                onClick={() => selectGalleryImage(index)}
                aria-label={`View image ${index + 1}`}
                aria-pressed={activeImage === index}
                className={activeImage === index ? styles.activeThumbnail : ""}
              >
                <Image src={image.src} alt="" fill sizes="72px" style={{ filter: activeFilter }} />
              </button>
            ))}
          </div>

          <div
            className={`${styles.heroProductImage} ${isDraggingGallery ? styles.heroProductImageDragging : ""}`}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={`${activeProduct.name} image gallery`}
            onPointerDown={handleGalleryPointerDown}
            onPointerMove={handleGalleryPointerMove}
            onPointerUp={handleGalleryPointerEnd}
            onPointerCancel={handleGalleryPointerEnd}
            onWheel={handleGalleryWheel}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                selectGalleryImage(activeImage + 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                selectGalleryImage(activeImage - 1);
              }
            }}
          >
            <div
              className={styles.heroProductTrack}
              style={{
                transform: `translate3d(calc(-${activeImage * 100}% + ${galleryDragOffset}px), 0, 0)`,
                transition: isDraggingGallery ? "none" : "transform 0.42s cubic-bezier(0.22, 0.72, 0.2, 1)",
              }}
            >
              {gallery.map((image, index) => (
                <div className={styles.heroProductSlide} key={index}>
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    priority={index === 0}
                    draggable={false}
                    sizes="(max-width: 700px) 90vw, 48vw"
                    style={{
                      filter: activeFilter,
                      transform: zoomed && activeImage === index ? "scale(1.22)" : "scale(1)",
                      transition: "transform 0.35s ease",
                    }}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              className={styles.zoomButton}
              aria-label={zoomed ? "Reset image zoom" : "Zoom product image"}
              aria-pressed={zoomed}
              onClick={() => setZoomed((prev) => !prev)}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6" />
              </svg>
            </button>
            <div className={styles.heroGalleryDots} aria-label="Choose product angle">
              {gallery.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  className={activeImage === index ? styles.heroGalleryDotActive : ""}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={activeImage === index}
                  onClick={() => selectGalleryImage(index)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.productInfo}>
          <h1>{activeProduct.name}</h1>
          <p className={styles.productDescription}>
            The {activeProduct.name} embodies timeless elegance with its smooth, radiant curves and delicate silhouette. Designed to complement any style, this refined piece is perfect for both everyday wear and special moments, making it a versatile addition to your jewelry collection.
          </p>
          <p className={styles.detailPrice}>{formatUsd(activeProduct.price)}</p>

          <fieldset className={styles.optionGroup}>
            <legend>Metal Color: <strong>{metal}</strong></legend>
            <div className={styles.metalOptions}>
              {displayMetals.map((item) => {
                const swatchSrc = isEternalSolis
                  ? (eternalSolisGalleries[item.name]?.[0]?.src ?? `/assets/${activeProduct.image}`)
                  : `/assets/${activeProduct.image}`;
                const swatchFilter = isEternalSolis ? "none" : item.filter;
                return (
                  <button
                    key={item.name}
                    className={metal === item.name ? styles.selectedMetal : ""}
                    type="button"
                    aria-label={item.name}
                    aria-pressed={metal === item.name}
                    onClick={() => setMetal(item.name)}
                  >
                    <Image
                      src={swatchSrc}
                      alt=""
                      width={48}
                      height={48}
                      style={{ filter: swatchFilter }}
                    />
                  </button>
                );
              })}
            </div>
          </fieldset>

          {sizeSelector && effectiveSize && (
            <div className={styles.optionGroup}>
              <label id={`${sizeSelector.key}-label`} htmlFor={`${sizeSelector.key}-select`} className={styles.optionLabel}>
                {sizeSelector.label}: <strong>{sizeSelector.prefix}{effectiveSize}{sizeSelector.suffix}</strong>
              </label>
              <ThemedSelect
                id={`${sizeSelector.key}-select`}
                labelId={`${sizeSelector.key}-label`}
                options={sizeSelectOptions}
                value={effectiveSize}
                onChange={setSize}
                variant="field"
              />
            </div>
          )}

          <fieldset className={styles.optionGroup}>
            <legend>Metal Purity: <strong>{purity}</strong></legend>
            <div className={styles.sizeOptions}>
              {availablePurities.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={purity === item ? styles.selectedSize : ""}
                  aria-pressed={purity === item}
                  onClick={() => setPurity(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>

          {supportsDiamondClarity && (
            <fieldset className={styles.optionGroup}>
              <legend>Diamond Clarity: <strong>{clarity}</strong></legend>
              <div className={styles.sizeOptions}>
                {availableClarities.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={clarity === item ? styles.selectedSize : ""}
                    aria-pressed={clarity === item}
                    onClick={() => setClarity(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className={styles.purchaseRow}>
            <div className={styles.quantity} aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button
              type="button"
              className={styles.addToCart}
              onClick={() => {
                addItem(
                  {
                    id: cartVariantId,
                    name: activeProduct.name,
                    price: activeProduct.price,
                    image: gallery[0].src,
                    variant: selectedVariantSummary.join(" · "),
                    filter: activeFilter,
                  },
                  quantity,
                );
                setAdded(true);
              }}
            >
              {added ? "ADDED TO CART ✓" : "ADD TO CART"}
            </button>
            <a
              className={styles.whatsapp}
              href={`https://wa.me/?text=${encodeURIComponent(
                `Hi OHIRAA, I would like to inquire about the ${activeProduct.name} (${selectedVariantSummary.join(" · ")}) — ${formatUsd(activeProduct.price)}.`,
              )}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Inquire about ${activeProduct.name} on WhatsApp`}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="#25D366" />
                <path d="M16.2 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1-.1.2-.6.7-.7.9-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.2-1.5-.1-.2 0-.3.1-.4.1-.1.2-.3.3-.4.1-.1.1-.2.2-.3.1-.1 0-.3 0-.4-.1-.1-.5-1.2-.7-1.6-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9 0 1.1.8 2.2.9 2.3.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z" fill="#fff" />
              </svg>
              <span>WhatsApp</span>
            </a>
          </div>
          {added && <p className={styles.cartNotice} role="status">{activeProduct.name} ({selectedVariantSummary.join(", ")}) has been added to your cart.</p>}

          <p className={styles.detailsHeading}>Description &amp; Details</p>
          <div className={styles.accordions}>
            {[
              {
                key: "product-details",
                id: undefined,
                title: "PRODUCT DETAILS",
                content: (
                  <dl>
                    {productDetailRows.map((row) => (
                      <div key={row.key}><dt>{row.label}</dt><dd>{row.value}</dd></div>
                    ))}
                  </dl>
                ),
              },
              {
                key: "shipping",
                id: undefined,
                title: POLICY_SUMMARIES.shipping.title.toUpperCase(),
                content: (
                  <>
                    <p>{POLICY_SUMMARIES.shipping.shortSummary}</p>
                    <p><Link href={POLICY_SUMMARIES.shipping.href}>{POLICY_SUMMARIES.shipping.linkLabel} →</Link></p>
                  </>
                ),
              },
              {
                key: "size-guide",
                id: "size-guide",
                title: "SIZING GUIDE",
                content: <p>{sizingGuideCopy}</p>,
              },
              {
                key: "returns",
                id: undefined,
                title: POLICY_SUMMARIES.returns.title.toUpperCase(),
                content: (
                  <>
                    <p>{POLICY_SUMMARIES.returns.shortSummary}</p>
                    <p><Link href={POLICY_SUMMARIES.returns.href}>{POLICY_SUMMARIES.returns.linkLabel} →</Link></p>
                  </>
                ),
              },
              {
                key: "customization",
                id: undefined,
                title: POLICY_SUMMARIES.customization.title.toUpperCase(),
                content: (
                  <>
                    <p>{POLICY_SUMMARIES.customization.shortSummary}</p>
                    <p><Link href={POLICY_SUMMARIES.customization.href}>{POLICY_SUMMARIES.customization.linkLabel} →</Link></p>
                  </>
                ),
              },
            ].map((item) => {
              const isOpen = Boolean(openAccordions[item.key]);
              const panelId = `product-accordion-${item.key}`;
              return (
                <div
                  key={item.key}
                  id={item.id}
                  className={`${styles.accordionItem} ${isOpen ? styles.accordionItemOpen : ""}`}
                >
                  <button
                    type="button"
                    className={styles.accordionTrigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleAccordion(item.key)}
                  >
                    <span>{item.title}</span>
                    <span className={styles.accordionPlus} aria-hidden="true">+</span>
                  </button>
                  <div id={panelId} className={styles.accordionPanel} role="region">
                    <div className={styles.accordionPanelInner}>{item.content}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <section className={styles.priceBreakdown} aria-label="Price Breakdown">
            <h2>Price Breakdown</h2>
            {breakdownRows.map(([label, amount]) => (
              <div key={label}><span>{label}</span><span>{amount}</span></div>
            ))}
            <div className={styles.breakdownTotal}><strong>Total</strong><strong>{formatUsd(activeProduct.price)}</strong></div>
            <p className={styles.breakdownNote}>*Illustrative product price breakdown. Final amounts may vary with selected metal, size and current market rates.</p>
          </section>
        </div>
      </section>

      <section className={styles.reviews} id="reviews">
        <div className={styles.reviewsTop}>
          <div className={styles.ratingScore}>
            <h2>Reviews</h2>
            <p className={styles.ratingLine}><strong>{averageRating}</strong><span className={styles.starRow} aria-label={`${averageRating} out of 5 stars`}>★★★★★</span><span className={styles.ratingCount}>({allStories.length})</span></p>
            <small>Prototype rating · {allStories.length} {allStories.length === 1 ? "review" : "reviews"}</small>
          </div>
          <div className={styles.photoRail} aria-label="Customer photo gallery">
            <div
              ref={photoTrackRef}
              className={styles.photoRailTrack}
              onScroll={updateRailControls}
            >
              {allPhotoStories.map((story, index) => (
                <button
                  key={story.id}
                  type="button"
                  className={styles.photoThumbBtn}
                  aria-label={`View customer review photo by ${story.author}`}
                  onClick={(event) => {
                    lastTriggerRef.current = event.currentTarget;
                    setActiveReviewIndex(index);
                  }}
                >
                  <Image
                    src={story.photo.src}
                    alt={story.photo.alt}
                    fill
                    unoptimized={story.photo.src.startsWith("data:")}
                    sizes="(max-width: 640px) 104px, 130px"
                  />
                </button>
              ))}
            </div>
            {canScrollPrev && (
              <CarouselArrow
                type="button"
                className={`${styles.photoRailArrow} ${styles.photoRailPrev}`}
                direction="previous"
                aria-label="Previous customer photos"
                onClick={() => scrollPhotoRail(-1)}
              />
            )}
            {canScrollNext && (
              <CarouselArrow
                type="button"
                className={`${styles.photoRailArrow} ${styles.photoRailNext}`}
                direction="next"
                aria-label="Next customer photos"
                onClick={() => scrollPhotoRail(1)}
              />
            )}
          </div>
        </div>

        <div className={styles.reviewSortRow}>
          <label id="review-sort-label" htmlFor="review-sort">Sort:</label>
          <ThemedSelect
            id="review-sort"
            labelId="review-sort-label"
            options={reviewSortOptions}
            value={reviewSort}
            onChange={setReviewSort}
            variant="inline"
          />
        </div>

        <div className={styles.storiesHeader}>
          <h3>Customer reviews</h3>
          <button
            ref={writeTriggerRef}
            type="button"
            className={styles.writeReviewBtn}
            aria-haspopup="dialog"
            aria-expanded={reviewOpen}
            onClick={openWriteModal}
          >
            Write a review
          </button>
        </div>

        <div className={styles.reviewList}>
          {visibleStories.map((story) => (
            <article className={styles.reviewCard} key={story.id}>
              <div className={styles.reviewEntryTop}>
                <div>
                  <p className={styles.starRow} aria-label={`${story.rating} out of 5 stars`}>{renderStars(story.rating)}</p>
                  <p className={styles.reviewAuthor}>{story.author}<span>Sample review · {activeProduct.name}</span></p>
                </div>
                <time className={styles.reviewMeta}>{story.date.split("·")[1].trim()}</time>
              </div>
              <div className={styles.reviewEntryMain}>
                <div className={styles.reviewEntryCopy}>
                  <h4>{story.title}</h4>
                  <p className={styles.reviewBody}>{story.body}</p>
                </div>
                {story.photo && (
                  <button
                    type="button"
                    className={styles.reviewEntryPhoto}
                    aria-label={`Open full review photo by ${story.author}`}
                    onClick={(event) => {
                      const storyIndex = allPhotoStories.findIndex((item) => item.id === story.id);
                      if (storyIndex >= 0) {
                        lastTriggerRef.current = event.currentTarget;
                        setActiveReviewIndex(storyIndex);
                      }
                    }}
                  >
                    <Image
                      src={story.photo.src}
                      alt={story.photo.alt}
                      fill
                      unoptimized={story.photo.src.startsWith("data:")}
                      sizes="(max-width: 640px) 68px, 84px"
                    />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
        {sortedStories.length > 3 && (
          <button
            type="button"
            className={styles.viewMoreReviews}
            onClick={() => setShowAllReviews((prev) => !prev)}
          >
            {showAllReviews ? "Show fewer reviews" : `View all ${sortedStories.length} reviews`}
          </button>
        )}
        <p className={styles.reviewFootnote}>Sample reviews and rating shown for prototype presentation.</p>
      </section>

      {activeModalReview && (
        <div
          className={styles.reviewModalBackdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeReviewModal();
          }}
        >
          <div className={styles.reviewModalShell}>
            <CarouselArrow
              type="button"
              className={`${styles.reviewModalNav} ${styles.reviewModalPrev}`}
              direction="previous"
              appearance="on-image"
              aria-label="Previous customer review photo"
              onClick={() => stepReviewModal(-1)}
            />

            <div
              className={styles.reviewModalCard}
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-modal-title"
            >
              <button
                ref={modalCloseRef}
                type="button"
                className={styles.reviewModalClose}
                aria-label="Close review photo window"
                onClick={closeReviewModal}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <div className={styles.reviewModalMedia}>
                <Image
                  src={activeModalReview.photo!.src}
                  alt={activeModalReview.photo!.alt}
                  fill
                  unoptimized={activeModalReview.photo!.src.startsWith("data:")}
                  sizes="(max-width: 640px) 92vw, 440px"
                  priority
                />
              </div>
              <div className={styles.reviewModalBody}>
                <p className={styles.reviewModalAuthor}>{activeModalReview.author}</p>
                <p className={styles.reviewModalStars} aria-label={`${activeModalReview.rating} out of 5 stars`}>
                  {renderStars(activeModalReview.rating)}
                </p>
                <h3 id="review-modal-title" className={styles.reviewModalTitle}>{activeModalReview.title}</h3>
                <p className={styles.reviewModalText}>{activeModalReview.body}</p>
                <time className={styles.reviewModalDate}>{activeModalReview.displayDate}</time>
              </div>
            </div>

            <CarouselArrow
              type="button"
              className={`${styles.reviewModalNav} ${styles.reviewModalNext}`}
              direction="next"
              appearance="on-image"
              aria-label="Next customer review photo"
              onClick={() => stepReviewModal(1)}
            />
          </div>
        </div>
      )}

      {reviewOpen && (
        <div
          className={styles.reviewModalBackdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeWriteModal();
          }}
        >
          <div
            ref={writeModalRef}
            tabIndex={-1}
            className={styles.writeModalCard}
            role="dialog"
            aria-modal="true"
            aria-labelledby="write-review-modal-title"
          >
            <aside className={styles.writeModalAside}>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label="Upload a photo of your jewellery piece"
                onChange={(event) => {
                  handlePhotoFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />

              <div className={styles.writeModalPiece}>
                <p className={styles.writeModalAsideLabel}>REVIEWING PIECE</p>
                <p className={styles.writeModalPieceName}>{activeProduct.name}</p>
                <p className={styles.writeModalPieceMeta}>{metal} · {purity} · {clarity}</p>
              </div>

              <div className={styles.writeUploadSection}>
                {draftPhoto ? (
                  <div className={styles.writeUploadPreviewWrap}>
                    <div className={styles.writeModalThumb}>
                      <Image
                        src={draftPhoto}
                        alt={draftPhotoName || `Uploaded photo for ${activeProduct.name}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 64px, 180px"
                      />
                    </div>
                    <div className={styles.writeUploadActions}>
                      <button
                        type="button"
                        className={styles.writeUploadTextBtn}
                        onClick={() => photoInputRef.current?.click()}
                      >
                        Change photo
                      </button>
                      <button
                        type="button"
                        className={styles.writeUploadTextBtn}
                        onClick={() => {
                          setDraftPhoto(null);
                          setDraftPhotoName("");
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={`${styles.writeUploadDropzone} ${isDraggingPhoto ? styles.writeUploadDropzoneActive : ""}`}
                    onClick={() => photoInputRef.current?.click()}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setIsDraggingPhoto(false);
                      handlePhotoFile(event.dataTransfer.files?.[0]);
                    }}
                  >
                    <span className={styles.writeUploadIcon} aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 16l4.6-4.6a2 2 0 012.8 0L16 16" />
                        <path d="M14 14l1.6-1.6a2 2 0 012.8 0L20 14" />
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <circle cx="8.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                    <strong>Add your photo</strong>
                    <small>Drop image or browse</small>
                  </button>
                )}

                <p className={styles.writeModalAsideNote}>
                  Optional · JPG, PNG or WEBP (max 5 MB)
                </p>
              </div>
            </aside>

            <div className={styles.writeModalMain}>
              <div className={styles.writeModalTop}>
                <div>
                  <p className={styles.writeModalEyebrow}>CLIENT IMPRESSION</p>
                  <h3 id="write-review-modal-title" className={styles.writeModalTitle}>Write a review</h3>
                </div>
                <button
                  type="button"
                  className={styles.writeModalClose}
                  aria-label="Close write a review dialog"
                  onClick={closeWriteModal}
                >
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              {reviewSubmitted ? (
                <div className={styles.writeModalSuccess} role="status">
                  <p className={styles.starRow} aria-label={`${draftRating} out of 5 stars`}>
                    {renderStars(draftRating)}
                  </p>
                  <h4>Thank you for your review</h4>
                  <p>Your rating and feedback have been added to the preview list below.</p>
                  <button type="button" className={styles.writeSubmitBtn} onClick={closeWriteModal}>
                    Done
                  </button>
                </div>
              ) : (
                <form
                  className={styles.writeModalForm}
                  onSubmit={(event) => {
                    event.preventDefault();
                    const author = draftAuthor.trim();
                    const title = draftTitle.trim();
                    const body = draftBody.trim();
                    if (draftRating < 1) {
                      setDraftError("Please select a star rating.");
                      return;
                    }
                    if (!author || !body) {
                      setDraftError("Please enter your name and review.");
                      return;
                    }
                    const now = new Date();
                    const shortDate = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
                    const fullDate = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
                    setSubmittedReviews((prev) => [
                      {
                        id: `user-${Date.now()}`,
                        date: `PREVIEW REVIEW · ${shortDate}`,
                        displayDate: fullDate,
                        author,
                        rating: draftRating,
                        title: title || `${ratingLabels[draftRating - 1]} piece`,
                        body,
                        ...(draftPhoto
                          ? {
                              photo: {
                                src: draftPhoto,
                                alt: `Customer photo by ${author} for ${activeProduct.name}`,
                              },
                            }
                          : {}),
                      },
                      ...prev,
                    ]);
                    setDraftError("");
                    setReviewSubmitted(true);
                  }}
                >
                  <div className={styles.writeRatingRow}>
                    <div className={styles.writeRatingHeader}>
                      <span className={styles.writeRatingLabel}>Overall rating</span>
                      <span className={styles.writeRatingValue}>
                        {draftRating > 0 ? `${ratingLabels[draftRating - 1]} (${draftRating}/5)` : "Select rating"}
                      </span>
                    </div>
                    <div className={styles.writeRatingStars}>
                      <PeekRating
                        value={draftRating}
                        count={5}
                        shape="star"
                        labels={ratingLabels}
                        activeColor="#c09044"
                        idleColor="#d8cdc2"
                        tipColor="#310b18"
                        tipTextColor="#fff8ed"
                        size={28}
                        lift={6}
                        magnify={1.15}
                        riseDuration={320}
                        popScale={1.3}
                        showTip
                        allowClear
                        ariaLabel="Rate this jewellery piece"
                        onChange={(next) => {
                          setDraftRating(next);
                          setDraftError("");
                        }}
                      />
                    </div>
                  </div>

                  <div className={styles.writeFieldRow}>
                    <label className={styles.writeField}>
                      <span>Name</span>
                      <input
                        type="text"
                        value={draftAuthor}
                        onChange={(event) => {
                          setDraftAuthor(event.target.value);
                          setDraftError("");
                        }}
                        placeholder="Aanya M."
                        maxLength={60}
                      />
                    </label>

                    <label className={styles.writeField}>
                      <span>Headline</span>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(event) => setDraftTitle(event.target.value)}
                        placeholder="Timeless everyday sparkle"
                        maxLength={90}
                      />
                    </label>
                  </div>

                  <label className={styles.writeField}>
                    <span>Review</span>
                    <textarea
                      rows={3}
                      value={draftBody}
                      onChange={(event) => {
                        setDraftBody(event.target.value);
                        setDraftError("");
                      }}
                      placeholder="Share how the setting, fit, and finish feel in wear."
                      maxLength={500}
                    />
                  </label>

                  {draftError && (
                    <p className={styles.writeModalError} role="alert">{draftError}</p>
                  )}

                  <div className={styles.writeModalFooter}>
                    <span className={styles.writeModalHint}>Appears in reviews below</span>
                    <div className={styles.writeModalActions}>
                      <button type="button" className={styles.writeCancelBtn} onClick={closeWriteModal}>
                        Cancel
                      </button>
                      <button type="submit" className={styles.writeSubmitBtn}>
                        Submit review
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <section className={styles.recommendations}>
        <h2>You may also like</h2>
        <div className={styles.recommendationRail}>
          <div
            ref={recTrackRef}
            className={styles.recommendationGrid}
            onScroll={updateRecControls}
          >
            {recommendedProducts.map((product) => (
              <Link
                className={styles.productCard}
                href={getProductHref(product.slug)}
                key={product.slug}
              >
                <div className={styles.productImage}>
                  <Image
                    src={`/assets/${product.image}`}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 47vw, 23vw"
                    className={product.studio ? styles.studioImage : undefined}
                  />
                </div>
                <span className={styles.productName}>{product.name}</span>
                <span className={styles.productPrice}>{formatUsd(product.price)}</span>
              </Link>
            ))}
          </div>
          {canScrollRecPrev && (
            <CarouselArrow
              type="button"
              className={`${styles.recArrow} ${styles.recArrowPrev}`}
              direction="previous"
              aria-label="Previous recommended rings"
              onClick={() => scrollRecommendations(-1)}
            />
          )}
          {canScrollRecNext && (
            <CarouselArrow
              type="button"
              className={`${styles.recArrow} ${styles.recArrowNext}`}
              direction="next"
              aria-label="Next recommended rings"
              onClick={() => scrollRecommendations(1)}
            />
          )}
        </div>
      </section>
    </main>
  );
}
