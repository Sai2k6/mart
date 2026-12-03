import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "./lib/supabaseClient";
import { loadRazorpayCheckout } from "./lib/razorpay";
import glassProduct from "./assets/glass-product.jpg";
import editorialHeroBg from "./assets/editorial_hero_bg.jpg";
import spaceCulinaryWood from "./assets/space_culinary_wood.jpg";
import spaceInteriorPanel from "./assets/space_interior_panel.jpg";
import signaturePlywood from "./assets/signature_plywood.jpg";
import signatureDoor from "./assets/signature_door.jpg";
import signatureNfc from "./assets/signature_nfc.jpg";
import { MAIN_CATEGORIES, PLYWOOD_SUBCATEGORIES, HARDWARE_SUBCATEGORIES } from "./mainCategories";
import {
  HARDWARE_MRP,
  hardwareGroups,
  getBrandCards,
  getAllHardwareCards,
  PLYWOOD_BOARDS_PRODUCTS,
  CORE_CATEGORIES,
  ALL_BRANDS,
  ALL_MATERIALS,
  ALL_FINISHES,
  HwBrandCard,
  HwGroup,
  HwCategory,
  BRAND_DETAILS,
  BrandDetail,
} from "./hardwareData";
import {
  getHardwareVariantStock,
  HardwareVariantRecord,
  loadHardwareCatalogFromSupabase,
} from "./hardwareSupabase";
import "./App.css";
import AdminDashboard from "./AdminDashboard";
import { CategoryGraphic } from "./CategoryIllustrations";

type Page =
  | "home"
  | "products"
  | "product"
  | "services"
  | "contact"
  | "login"
  | "account"
  | "cart"
  | "checkout"
  | "confirmation"
  | "orders"
  | "wishlist"
  | "admin";

function KarOfficialLogo({ height = 52, darkTheme = false }: { height?: number; darkTheme?: boolean }) {
  const textColor = darkTheme ? "#ffffff" : "#383838";
  return (
    <svg
      height={height}
      viewBox="0 0 260 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block", height: `${height}px`, width: "auto" }}
    >
      {/* RED OUTER FRAME BOX */}
      <path
        d="M 116 5 L 175 5 L 175 58 L 85 58 L 85 5 L 102 5"
        fill="none"
        stroke="#e52e2e"
        strokeWidth="6"
        strokeLinejoin="miter"
      />

      {/* K LETTER IN RED */}
      <path
        d="M 94 11 L 94 52 M 94 32 L 120 11 M 102 26 L 123 52"
        fill="none"
        stroke="#e52e2e"
        strokeWidth="7.5"
        strokeLinecap="square"
      />

      {/* AR LETTERS IN DARK GREY / WHITE */}
      <text
        x="128"
        y="47"
        fill={textColor}
        fontSize="34"
        fontWeight="900"
        fontFamily="Inter, system-ui, sans-serif"
        letterSpacing="-1"
      >
        AR
      </text>

      {/* COMPANY NAME: KANDAKATLA ARJUN RAO */}
      <text
        x="130"
        y="77"
        textAnchor="middle"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="Outfit, Inter, sans-serif"
        letterSpacing="0.2"
      >
        <tspan fill={textColor}>KANDAKATLA </tspan>
        <tspan fill="#e52e2e">A</tspan>
        <tspan fill={textColor}>RJUN RAO</tspan>
      </text>

      {/* RED UNDERLINE */}
      <line x1="8" y1="83" x2="252" y2="83" stroke="#e52e2e" strokeWidth="2.5" strokeLinecap="round" />

      {/* MART NAME: GLASS MART */}
      <text
        x="130"
        y="105"
        textAnchor="middle"
        fill={textColor}
        fontSize="16"
        fontWeight="800"
        fontFamily="Outfit, Inter, sans-serif"
        letterSpacing="4"
      >
        GLASS MART
      </text>
    </svg>
  );
}

function WishlistClipboardIcon({ width = 24, height = 28, color = "#0f172a" }: { width?: number; height?: number; color?: string }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 72 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      {/* Outer rounded card outline */}
      <rect
        x="5"
        y="5"
        width="62"
        height="78"
        rx="14"
        fill="none"
        stroke={color}
        strokeWidth="6"
      />
      {/* Top handle / slot */}
      <rect
        x="24"
        y="10"
        width="24"
        height="6"
        rx="3"
        fill="none"
        stroke={color}
        strokeWidth="4.5"
      />
      {/* Row 1: Checkmark & Line */}
      <path
        d="M 18 28 L 24 35 L 34 23"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="40" y1="29" x2="56" y2="29" stroke={color} strokeWidth="5" strokeLinecap="round" />

      {/* Row 2: Checkmark & Line */}
      <path
        d="M 18 46 L 24 53 L 34 41"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="40" y1="47" x2="56" y2="47" stroke={color} strokeWidth="5" strokeLinecap="round" />

      {/* Row 3: Checkmark & Line */}
      <path
        d="M 18 64 L 24 71 L 34 59"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="40" y1="65" x2="56" y2="65" stroke={color} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function BrandLogoCardItem({ brand, onClick }: { brand: BrandDetail; onClick: () => void }) {
  return (
    <div className="brand-scroll-card" onClick={onClick} title={`Explore ${brand.name}`}>
      <div className={`brand-plate brand-plate-${brand.id}`}>
        {brand.logoImg ? (
          <img src={brand.logoImg} alt={brand.name} className="brand-logo-img" />
        ) : (
          <div className="brand-text-logo-box">
            <strong>{brand.name}</strong>
          </div>
        )}
      </div>

      <div className="brand-scroll-info">
        <div className="brand-info-top">
          <strong>{brand.name}</strong>
          <span className="brand-badge-mini" style={{ backgroundColor: brand.color }}>{brand.badge}</span>
        </div>
        <p className="brand-spec-pill">{brand.specialty}</p>
        <div className="brand-action-row">
          <span>Shop Collection</span>
          <span className="brand-arrow-icon">↗</span>
        </div>
      </div>
    </div>
  );
}

type CartItem = {
  id: string;
  name: string;
  description?: string;
  price: number;
  quantity: number;
  image?: string;
  category?: string;
  kind: "product" | "hardware";
  options?: Record<string, string>;
  stock?: number;
  brand?: string;
  sku?: string;
};

type Order = {
  id: string;
  user_id?: string;
  created_at: string;
  items: CartItem[];
  total: number;
  status: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
};

type Enquiry = {
  id?: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  requirements: string;
  created_at?: string;
  status?: string;
};

const SERVICES = [
  "Architectural Glass",
  "Shower Enclosures",
  "Glass Fittings & Hardware",
  "Custom Mirrors",
  "Glass Partitioning",
  "Window & Door Systems",
];

const storefrontCategoryCards: { name: string; icon: string; description: string; action: Page }[] = [
  { name: "Spider Fittings", icon: "🕷️", description: "Stainless steel point-fixed glazing hardware for curtain walls & canopy glass.", action: "products" },
  { name: "Patch Fittings", icon: "🚪", description: "Heavy-duty glass door patch fittings, bottom locks & top pivots.", action: "products" },
  { name: "Floor Springs", icon: "⚙️", description: "Hydraulic floor springs & door closers for frameless glass doors.", action: "products" },
  { name: "Shower Enclosures", icon: "🚿", description: "Hinges, wall clamps, stabiliser bars & magnetic seals for glass shower cubicles.", action: "products" },
  { name: "Glass Handles", icon: "✊", description: "Pull handles, back-to-back handles & knob locks for glass and timber doors.", action: "products" },
  { name: "Sliding Systems", icon: "↔️", description: "Top-hung heavy duty sliding door rollers, tracks & soft-close dampers.", action: "products" },
];

const money = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export function App() {
  const [page, setPage] = useState<Page>("home");
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState("");
  const [toast, setToast] = useState("");

  // Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>(() =>
    JSON.parse(localStorage.getItem("glassmart-cart") || "[]")
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("glassmart-wishlist") || "[]")
  );

  // Search & Navigation
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  // Filter State for Product Catalog
  const [selectedMainCategory, setSelectedMainCategory] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSubcategory, setSelectedSubcategory] = useState("All");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedMaterial, setSelectedMaterial] = useState("All");
  const [selectedFinish, setSelectedFinish] = useState("All");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "brand">("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active Selected Product Details
  const [activeItem, setActiveItem] = useState<HwBrandCard | null>(null);
  const [selectedItemOptions, setSelectedItemOptions] = useState<{ size: string; material: string; finish: string }>({
    size: "",
    material: "",
    finish: "",
  });
  const [pdpQuantity, setPdpQuantity] = useState(1);

  // Location Modal
  const [selectedLocation, setSelectedLocation] = useState(
    () => localStorage.getItem("glassmart-location") || "Industrial Estate, Warangal, Telangana"
  );
  const [showLocation, setShowLocation] = useState(false);
  const [locationText, setLocationText] = useState("");
  const [locationPin, setLocationPin] = useState("");

  // Hardware Database & Dynamic Catalog
  const [hardwareCatalog, setHardwareCatalog] = useState<HwGroup[]>(hardwareGroups);
  const [hardwareVariants, setHardwareVariants] = useState<HardwareVariantRecord[]>([]);

  // Auth Form State
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirm, setAuthConfirm] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [accountType, setAccountType] = useState<"customer" | "carpenter" | "interior" | "engineer" | "architect">("customer");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [checkout, setCheckout] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pin: "",
  });
  const [checkoutError, setCheckoutError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  // Enquiry State
  const [enquiry, setEnquiry] = useState<Enquiry>({ name: "", phone: "", email: "", service: "", requirements: "" });
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2600);
  };

  const navigate = (next: Page) => {
    setPage(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sync Hardware Catalog from Supabase
  const loadHardwareCatalog = async () => {
    const result = await loadHardwareCatalogFromSupabase();
    if (result.groups?.length) {
      setHardwareCatalog(result.groups);
      setHardwareVariants(result.variants);
    }
  };

  const loadProfile = async (currentUser: User | null) => {
    if (!currentUser) {
      setUserRole("");
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentUser.id)
      .maybeSingle();
    setUserRole(data?.role || "");
  };

  useEffect(() => {
    loadHardwareCatalog();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      loadProfile(data.user);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      loadProfile(session?.user || null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Automatically request location permission and resolve the user's city when available.
  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      async position => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
            { headers: { Accept: "application/json" } }
          );
          if (!response.ok) throw new Error("Location lookup failed");
          const result = await response.json();
          const address = result.address || {};
          const city = address.city || address.town || address.village || address.municipality || address.county || "";
          const state = address.state || "";
          const postcode = address.postcode || "";
          const display = [city, state].filter(Boolean).join(", ");
          if (display) {
            setSelectedLocation(display);
            localStorage.setItem("glassmart-location", display);
            setLocationText(city);
            setLocationPin(postcode);
          }
        } catch (error) {
          console.warn("Unable to resolve current location.", error);
        }
      },
      error => {
        // Location is optional; keep the saved/default location if permission is denied.
        console.info("Location permission was not granted or is unavailable.", error.message);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  useEffect(() => {
    localStorage.setItem("glassmart-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("glassmart-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) {
      setCheckout(c => ({
        ...c,
        email: user.email || "",
        name: String(user.user_metadata?.name || ""),
        phone: String(user.user_metadata?.phone || ""),
      }));
    }
  }, [user]);

  // All Product Cards derived from catalog
  const allCatalogCards: HwBrandCard[] = useMemo(() => {
    const list: HwBrandCard[] = [];
    if (hardwareCatalog.length > 0) {
      hardwareCatalog.forEach(g => {
        g.categories.forEach(c => {
          getBrandCards(c, g.name).forEach(b => list.push(b));
        });
      });
    }
    const baseCards = list.length > 0 ? list : getAllHardwareCards();
    const missingPlywood = PLYWOOD_BOARDS_PRODUCTS.filter(
      p => !baseCards.some(b => (b.sku && b.sku === p.sku) || (b.name && b.name === p.name))
    );
    return [...baseCards, ...missingPlywood];
  }, [hardwareCatalog]);

  const availableSubcategories = useMemo(() => {
    const set = new Set<string>();
    allCatalogCards.forEach(item => {
      if (item.subcategory) {
        if (selectedCategory === "All") {
          set.add(item.subcategory);
        } else {
          const catObj = CORE_CATEGORIES.find(
            c => c.id === selectedCategory || c.name.toLowerCase() === selectedCategory.toLowerCase()
          );
          const matchName = catObj ? catObj.name.toLowerCase() : selectedCategory.toLowerCase();
          if (
            item.categoryName.toLowerCase().includes(matchName) ||
            matchName.includes(item.categoryName.toLowerCase())
          ) {
            set.add(item.subcategory);
          }
        }
      }
    });
    return Array.from(set);
  }, [allCatalogCards, selectedCategory]);

  // Filtered Cards
  const filteredCatalogCards = useMemo(() => {
    return allCatalogCards
      .filter(item => {
        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const terms = q.split(/\s+/).filter(Boolean);
          const text = [
            item.name || "",
            item.brand,
            item.categoryName,
            item.subcategory || "",
            item.groupName,
            item.description || "",
            ...(item.bestFor || []),
            ...(item.features || []),
            ...(item.sizes || []),
            ...(item.materials || []),
            ...(item.finishes || []),
          ]
            .join(" ")
            .toLowerCase();
          if (!terms.every(term => text.includes(term))) return false;
        }

        // Top-level Glassmart category filter
        if (selectedMainCategory !== "All") {
          const categoryName = item.categoryName.toLowerCase();
          if (selectedMainCategory === "Plywood" && !PLYWOOD_SUBCATEGORIES.some(name => name.toLowerCase() === categoryName)) return false;
          if (selectedMainCategory === "Hardware" && !HARDWARE_SUBCATEGORIES.some(name => name.toLowerCase() === categoryName)) return false;
          if (["Glass", "Laminates", "Modular Kitchen"].includes(selectedMainCategory)) return false;
        }

        // Category filter
        if (selectedCategory !== "All") {
          const catObj = CORE_CATEGORIES.find(
            c => c.id === selectedCategory || c.name.toLowerCase() === selectedCategory.toLowerCase()
          );
          const matchName = catObj ? catObj.name.toLowerCase() : selectedCategory.toLowerCase();
          if (
            !item.categoryName.toLowerCase().includes(matchName) &&
            !matchName.includes(item.categoryName.toLowerCase())
          ) {
            return false;
          }
        }

        // Subcategory filter
        if (selectedSubcategory !== "All") {
          if (!item.subcategory || item.subcategory.toLowerCase() !== selectedSubcategory.toLowerCase()) {
            return false;
          }
        }

        // Brand filter
        if (selectedBrand !== "All" && item.brand.toLowerCase() !== selectedBrand.toLowerCase()) {
          return false;
        }

        // Size filter
        if (selectedSize !== "All" && !item.sizes?.includes(selectedSize)) {
          return false;
        }

        // Material filter
        if (selectedMaterial !== "All" && !item.materials?.some(m => m.toLowerCase().includes(selectedMaterial.toLowerCase()))) {
          return false;
        }

        // Finish filter
        if (selectedFinish !== "All" && !item.finishes?.some(f => f.toLowerCase().includes(selectedFinish.toLowerCase()))) {
          return false;
        }

        // Stock filter
        if (inStockOnly && item.stock <= 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return (a.price || 0) - (b.price || 0);
        if (sortBy === "price-desc") return (b.price || 0) - (a.price || 0);
        if (sortBy === "brand") return a.brand.localeCompare(b.brand);
        return 0; // featured
      });
  }, [
    allCatalogCards,
    searchQuery,
    selectedMainCategory,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    selectedSize,
    selectedMaterial,
    selectedFinish,
    inStockOnly,
    sortBy,
  ]);

  // Search Autocomplete Suggestions
  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase().trim();
    return allCatalogCards
      .filter(item =>
        [item.brand, item.categoryName, ...(item.sizes || []), ...(item.finishes || [])]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5);
  }, [searchQuery, allCatalogCards]);

  // Cart Operations
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const toggleWishlist = (key: string) => {
    setWishlist(curr => {
      const exists = curr.includes(key);
      if (exists) {
        notify("Removed from wishlist");
        return curr.filter(k => k !== key);
      } else {
        notify("Added to wishlist");
        return [...curr, key];
      }
    });
  };

  const getItemStock = (item: HwBrandCard, opts: { size: string; material: string; finish: string }) => {
    if (hardwareVariants.length > 0 && opts.size) {
      return getHardwareVariantStock(hardwareVariants, item.groupName, item.categoryName, item.brand, {
        size: opts.size || "Standard",
        material: opts.material || "Standard",
        finish: opts.finish || "Standard",
      });
    }
    return item.stock ?? 10;
  };

  const addToCartFromCard = (item: HwBrandCard, chosenOptions?: { size: string; material: string; finish: string }) => {
    const size = chosenOptions?.size || item.sizes?.[0] || "Standard";
    const material = chosenOptions?.material || item.materials?.[0] || "Standard";
    const finish = chosenOptions?.finish || item.finishes?.[0] || "Standard";
    const options = { Size: size, Material: material, Finish: finish };

    const stock = getItemStock(item, { size, material, finish });
    if (stock <= 0) return notify("Item is out of stock.");

    const key = `hw:${item.groupName}:${item.categoryName}:${item.brand}:${JSON.stringify(options)}`;
    const price = item.price || HARDWARE_MRP;

    setCart(curr => {
      const existing = curr.find(i => i.id === key);
      if (existing) {
        return curr.map(i =>
          i.id === key ? { ...i, quantity: Math.min(i.quantity + 1, stock), stock } : i
        );
      } else {
        return [
          ...curr,
          {
            id: key,
            name: `${item.brand} ${item.categoryName}`,
            description: `${item.groupName} · ${size} · ${finish}`,
            price,
            quantity: 1,
            image: item.image,
            category: item.categoryName,
            kind: "hardware",
            options,
            stock,
            brand: item.brand,
            sku: item.sku,
          },
        ];
      }
    });
    notify(`${item.brand} ${item.categoryName} added to cart`);
  };

  const openProductDetail = (item: HwBrandCard) => {
    setActiveItem(item);
    setSelectedItemOptions({
      size: item.sizes?.[0] || "",
      material: item.materials?.[0] || "",
      finish: item.finishes?.[0] || "",
    });
    setPdpQuantity(1);
    navigate("product");
  };

  const updateQty = (id: string, delta: number) => {
    setCart(curr =>
      curr
        .map(i => {
          if (i.id !== id) return i;
          const maxStock = Number.isFinite(i.stock) && Number(i.stock) > 0 ? Number(i.stock) : Infinity;
          return { ...i, quantity: Math.min(maxStock, Math.max(0, i.quantity + delta)) };
        })
        .filter(i => i.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setCart(curr => curr.filter(i => i.id !== id));
    notify("Item removed from cart");
  };

  const clearCart = () => {
    setCart([]);
    notify("Cart cleared");
  };

  // Auth Operations
  const handleAuth = async (e?: FormEvent) => {
    e?.preventDefault();
    setAuthError("");
    if (!authEmail || !authPassword) return setAuthError("Email and password are required.");
    if (authMode === "register") {
      if (!authName || !authPhone) return setAuthError("Name and phone are required.");
      if (authPassword.length < 6) return setAuthError("Password must be at least 6 characters.");
      if (authPassword !== authConfirm) return setAuthError("Passwords do not match.");
    }
    setAuthLoading(true);

    if (authMode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail,
        password: authPassword,
        options: { data: { name: authName, phone: authPhone, account_type: accountType } },
      });
      if (error) setAuthError(error.message);
      else if (data.user) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          email: authEmail,
          role: accountType,
          points: 0,
        });
        if (profileError) setAuthError(`Account created, but profile error: ${profileError.message}`);
        else {
          notify("Account created successfully!");
          setAuthMode("login");
        }
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });
      if (error) setAuthError(error.message);
      else {
        await loadProfile(data.user);
        notify("Logged in successfully");
        navigate("home");
      }
    }
    setAuthLoading(false);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole("");
    notify("Logged out");
    navigate("home");
  };

  // Location selector
  const selectLocation = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    setSelectedLocation(clean);
    localStorage.setItem("glassmart-location", clean);
    setShowLocation(false);
    notify("Delivery location updated");
  };

  // Order Placement
  const loadOrders = async () => {
    if (!user) {
      navigate("login");
      return;
    }
    setOrdersLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (!error && data) setOrders(data as Order[]);
    else if (error) notify(`Orders could not be loaded: ${error.message}`);
    setOrdersLoading(false);
  };

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    setCheckoutError("");
    if (!user) return navigate("login");
    if (!cart.length) return setCheckoutError("Your cart is empty.");
    if (Object.values(checkout).some(v => !v.trim())) return setCheckoutError("Please complete every required delivery field.");

    setPlacingOrder(true);
    try {
      // The Edge Function creates the Razorpay order and a pending Glassmart order.
      const { data: created, error: createError } = await supabase.functions.invoke("create-razorpay-order", {
        body: {
          items: cart,
          customer: checkout,
        },
      });
      if (createError) throw createError;
      if (!created?.orderId || !created?.keyId || !created?.glassmartOrderId) {
        throw new Error(created?.error || "Payment could not be initialized. Please try again.");
      }

      const checkoutReady = await loadRazorpayCheckout();
      const RazorpayConstructor = (window as any).Razorpay;
      if (!checkoutReady || !RazorpayConstructor) throw new Error("Razorpay Checkout did not load. Refresh and try again.");

      const checkoutInstance = new RazorpayConstructor({
        key: created.keyId,
        amount: created.amount,
        currency: created.currency || "INR",
        name: "Glassmart",
        description: "Glassmart order payment",
        order_id: created.orderId,
        prefill: {
          name: checkout.name,
          email: checkout.email,
          contact: checkout.phone,
        },
        notes: { glassmart_order_id: created.glassmartOrderId },
        theme: { color: "#173b63" },
        handler: async (response: any) => {
          try {
            const { data: verified, error: verifyError } = await supabase.functions.invoke("verify-razorpay-payment", {
              body: {
                glassmartOrderId: created.glassmartOrderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            });
            if (verifyError) throw verifyError;
            if (!verified?.success || !verified?.order) throw new Error(verified?.error || "Payment verification failed.");
            setLastOrder(verified.order as Order);
            setCart([]);
            notify("Payment verified successfully");
            navigate("confirmation");
          } catch (verificationError: any) {
            setCheckoutError(verificationError?.message || "Payment verification failed. Please contact support before retrying.");
          } finally {
            setPlacingOrder(false);
          }
        },
        modal: {
          ondismiss: async () => {
            setCheckoutError("Payment was cancelled. Your order is still pending; you can retry checkout.");
            setPlacingOrder(false);
          },
        },
      });
      checkoutInstance.on("payment.failed", (response: any) => {
        setCheckoutError(response?.error?.description || "Payment failed. Please try again.");
        setPlacingOrder(false);
      });
      checkoutInstance.open();
    } catch (error: any) {
      setCheckoutError(error?.message || "Could not start payment. Please try again.");
      setPlacingOrder(false);
    }
  };

  // Direct render for Admin Dashboard
  if (page === "admin" && userRole === "admin") {
    return <AdminDashboard navigate={setPage} onLogout={logout} />;
  }

  return (
    <div className="app">
      {/* TOAST NOTIFICATION */}
      {toast && <div className="toast">{toast}</div>}

      {/* HEADER NAVBAR */}
      {/* HEADER NAVBAR */}
      <header className="navbar header-navbar-modern">
        <button
          className="logo kar-header-logo"
          onClick={() => navigate(userRole === "admin" ? "admin" : "home")}
          aria-label="Kandakatla Arjun Rao Glass Mart"
        >
          <KarOfficialLogo height={52} />
        </button>

        {userRole !== "admin" && (
          <button className="navbar-location-btn" onClick={() => setShowLocation(true)}>
            <div className="loc-pin-box">
              <span className="loc-pin-icon">📍</span>
            </div>
            <div className="loc-text-col">
              <small>Deliver to ▾</small>
              <strong>{selectedLocation}</strong>
            </div>
          </button>
        )}

        {userRole !== "admin" && (
          <div className="navbar-search-pill">
            <div className="search-category-select-wrap">
              <select
                value={selectedMainCategory}
                onChange={e => {
                  setSelectedMainCategory(e.target.value);
                  setSelectedCategory("All");
                  setSelectedSubcategory("All");
                  navigate("products");
                }}
                className="search-category-dropdown"
              >
                <option value="All">All Categories ▾</option>
                {MAIN_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="search-input-flex">
              <span className="search-magnifier-icon">🔍</span>
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    navigate("products");
                  }
                }}
                placeholder="Search hinges, handles, aldrops..."
                className="search-pill-input"
                autoComplete="off"
              />
              <span className="search-shortcut-badge">⌘K</span>
            </div>

            <button
              className="search-submit-red-btn"
              type="button"
              onClick={() => navigate("products")}
            >
              Search
            </button>

            {/* AUTOCOMPLETE POPUP */}
            {searchFocused && searchSuggestions.length > 0 && (
              <div className="search-suggestions">
                {searchSuggestions.map((s, idx) => (
                  <button
                    key={`${s.brand}-${s.categoryName}-${idx}`}
                    className="suggestion-item"
                    onClick={() => {
                      openProductDetail(s);
                      setSearchQuery("");
                    }}
                  >
                    <span className="sugg-brand">{s.brand}</span>
                    <span className="sugg-name">{s.categoryName}</span>
                    <span className="sugg-meta">{s.sizes?.join(", ")}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="nav-right">
          {userRole === "admin" && (
            <button className="primary-btn" onClick={() => navigate("admin")}>
              Admin Panel
            </button>
          )}

          <button
            className="navbar-account-btn"
            onClick={() => (user ? navigate("account") : navigate("login"))}
          >
            <div className="account-avatar-circle">👤</div>
            <div className="account-text-col">
              <small>{user ? `Hello, ${user.user_metadata?.name || "User"}` : "Welcome"}</small>
              <strong>{user ? "My Account ▾" : "Sign In ▾"}</strong>
            </div>
          </button>

          <button
            className="navbar-orders-btn"
            onClick={() => {
              if (!user) navigate("login");
              else {
                loadOrders();
                navigate("orders");
              }
            }}
          >
            <small>Returns</small>
            <strong>& Orders</strong>
          </button>

          <button
            className="navbar-wishlist-btn"
            title="Wishlist"
            onClick={() => navigate("wishlist")}
          >
            <div className="wishlist-icon-wrapper">
              <WishlistClipboardIcon width={22} height={26} color="#0f172a" />
              {wishlist.length > 0 && <span className="wish-count-badge">{wishlist.length}</span>}
            </div>
          </button>

          {userRole !== "admin" && (
            <button className="navbar-cart-pill" onClick={() => navigate("cart")}>
              <div className="cart-icon-wrapper">
                <span className="cart-trolley-icon">🛒</span>
                {cartCount > 0 && <span className="cart-count-badge">{cartCount}</span>}
              </div>
              <div className="cart-text-col">
                <span className="cart-label-text">CART</span>
                <strong className="cart-price-text">{money(cartTotal)}</strong>
              </div>
            </button>
          )}

          <button
            className="hamburger-btn"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle Navigation"
          >
            ☰
          </button>
        </div>
      </header>

      {/* MAIN CATEGORY NAVIGATION */}
      {page !== "home" && userRole !== "admin" && (
        <nav className={`category-nav-bar ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <div className="category-nav-scroll">
            {MAIN_CATEGORIES.map(cat => (
              <button
                key={cat.name}
                className={`cat-nav-item ${selectedMainCategory === cat.name ? "active" : ""}`}
                onClick={() => {
                  setSelectedMainCategory(cat.name);
                  setSelectedCategory("All");
                  setSelectedSubcategory("All");
                  setSearchQuery("");
                  navigate("products");
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* LOCATION SELECTOR MODAL */}
      {showLocation && (
        <div className="modal-backdrop" onClick={() => setShowLocation(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowLocation(false)}>
              ×
            </button>
            <p className="eyebrow">DELIVERY LOCATION</p>
            <h2>Select Delivery Destination</h2>
            <p className="modal-sub">
              We can detect your city automatically if you allow location access, or you can enter it manually.
            </p>
            <button
              type="button"
              className="secondary-btn"
              style={{ width: "100%", marginBottom: "12px" }}
              onClick={() => {
                if (!navigator.geolocation) {
                  notify("Location is not supported by this browser.");
                  return;
                }
                navigator.geolocation.getCurrentPosition(
                  async position => {
                    try {
                      const { latitude, longitude } = position.coords;
                      const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
                        { headers: { Accept: "application/json" } }
                      );
                      if (!response.ok) throw new Error("Location lookup failed");
                      const result = await response.json();
                      const address = result.address || {};
                      const city = address.city || address.town || address.village || address.municipality || address.county || "";
                      const state = address.state || "";
                      const postcode = address.postcode || "";
                      setLocationText(city);
                      setLocationPin(postcode);
                      const display = [city, state].filter(Boolean).join(", ");
                      if (display) selectLocation(display);
                      else notify("Could not identify your city. Please enter it manually.");
                    } catch {
                      notify("Could not detect your city. Please enter it manually.");
                    }
                  },
                  () => notify("Location permission denied. You can enter your city manually."),
                  { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
                );
              }}
            >
              Use My Current Location
            </button>
            <input
              value={locationText}
              onChange={e => setLocationText(e.target.value)}
              placeholder="City / Area (e.g. Bangalore, Mumbai)"
            />
            <input
              value={locationPin}
              onChange={e => setLocationPin(e.target.value)}
              placeholder="PIN / Postal Code"
            />
            <div className="modal-actions">
              <button
                className="secondary-btn"
                onClick={() => selectLocation("Bangalore Central - 560001")}
              >
                Set Default
              </button>
              <button
                className="primary-btn"
                onClick={() =>
                  selectLocation(
                    locationText
                      ? `${locationText}${locationPin ? `, ${locationPin}` : ""}`
                      : locationPin || "Selected Location"
                  )
                }
              >
                Save Location
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAGE CONTENT ROUTER */}

      {/* 1. HOMEPAGE */}
      {/* 1. HOMEPAGE - LUXURY EDITORIAL STYLE (COLLISON DESIGN) */}
      {page === "home" && (
        <main className="editorial-home">
          {/* HERO SECTION */}
          <section className="editorial-hero">
            <div className="editorial-hero-bg-wrap">
              <img src={editorialHeroBg} alt="Glassmart Luxury Architectural Interior" />
              <div className="editorial-hero-overlay"></div>
            </div>

            {/* MAIN CATEGORY NAVIGATION */}
            <div className="editorial-hero-nav">
              {MAIN_CATEGORIES.map((cat, idx) => (
                <span key={cat.id} className="hero-category-link">
                  {idx > 0 && <span className="dot">•</span>}
                  <button onClick={() => {
                    setSelectedMainCategory(cat.name);
                    setSelectedCategory("All");
                    setSelectedSubcategory("All");
                    navigate("products");
                  }}>{cat.name.toUpperCase()}</button>
                </span>
              ))}
              <span className="dot">•</span>
              <button onClick={() => navigate("services")}>SERVICES & ABOUT</button>
            </div>

            {/* HERO CONTENT */}
            <div className="editorial-hero-content">
              <p className="editorial-hero-subtitle">
                Bespoke architectural woodwork, certified glass fittings, tough glass & solid timber panels designed for modern spaces.
              </p>
              <h1 className="editorial-hero-title">
                KAR <br />
                <span className="hero-subbrand">GLASS MART</span>
              </h1>
            </div>
          </section>

          {/* FIVE MAIN CATEGORIES */}
          <section className="blueprint-category-strip">
            <div className="blueprint-track">
              {MAIN_CATEGORIES.map((cat, idx) => (
                <div
                  key={cat.name}
                  className="blueprint-card"
                  onClick={() => {
                    setSelectedMainCategory(cat.name);
                    setSelectedCategory("All");
                    setSelectedSubcategory("All");
                    navigate("products");
                  }}
                >
                  <div className="blueprint-number">0{idx + 1}</div>
                  <div className="blueprint-graphic-wrap">
                    <CategoryGraphic id={cat.id} />
                  </div>
                  <div className="blueprint-card-info">
                    <span className="blueprint-name">{cat.name.toUpperCase()}</span>
                    <span className="blueprint-arrow">↗</span>
                  </div>
                </div>
              ))}
            </div>
          </section>



          {/* TRUST BADGES STRIP FROM STORE DISPLAY */}
          <section className="kar-trust-strip">
            <div className="trust-item">
              <span className="trust-icon">🏅</span>
              <div>
                <strong>PREMIUM QUALITY PRODUCTS</strong>
                <small>100% Genuine Certified Hardware & Ply</small>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">👨‍💼</span>
              <div>
                <strong>EXPERT ADVICE</strong>
                <small>Blueprints, Cutouts & Technical Support</small>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">🚚</span>
              <div>
                <strong>TIMELY DELIVERY & AFTER SALES</strong>
                <small>Direct Showroom & Site Dispatch</small>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">⭐</span>
              <div>
                <strong>TRUSTED BY THOUSANDS</strong>
                <small>Architects, Builders & Homeowners</small>
              </div>
            </div>
          </section>

          {/* INFINITE HORIZONTAL BRAND LOGO MARQUEE */}
          <section className="storefront-section brand-marquee-section" id="brand-showcase">
            <div className="brand-section-header" style={{ marginBottom: "28px" }}>
              <div>
                <p className="eyebrow">OUR AUTHORIZED BRAND PARTNERS</p>
                <h2>World-Class Brands Under One Roof</h2>
                <p>Continuously scrolling from right to left. Hover over any logo to pause & click to browse.</p>
              </div>
            </div>

            <div className="marquee-container">
              <div className="marquee-track">
                {[...BRAND_DETAILS, ...BRAND_DETAILS].map((brand: BrandDetail, idx: number) => (
                  <BrandLogoCardItem
                    key={`${brand.id}-marquee-${idx}`}
                    brand={brand}
                    onClick={() => {
                      setSelectedBrand(brand.name.split("/")[0].trim());
                      navigate("products");
                    }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* GRAND DARK FOOTER */}
          <footer className="editorial-footer">
            <div className="editorial-footer-top">
              <div className="editorial-footer-brand-box">
                <div style={{ marginBottom: "16px" }}>
                  <KarOfficialLogo height={58} darkTheme={true} />
                </div>
                <p className="footer-tagline-text">
                  Display Centre: #D-14/A, Industrial Estate, Mulugu Road, Warangal, Telangana. <br />
                  Bringing certified engineering comfort and premium architectural timber to your workspace.
                </p>
                <div className="footer-newsletter-form">
                  <input type="email" placeholder="Enter your email address..." />
                  <button type="button">Subscribe ↗</button>
                </div>
              </div>

              <div className="editorial-footer-links-grid">
                <div>
                  <h6>COLLECTION</h6>
                  <ul>
                    <li onClick={() => { setSelectedCategory("plywood"); navigate("products"); }}>Plywood & Boards</li>
                    <li onClick={() => { setSelectedCategory("doors"); navigate("products"); }}>Solid WPC Doors</li>
                    <li onClick={() => { setSelectedCategory("hinges"); navigate("products"); }}>Architectural Hinges</li>
                    <li onClick={() => { setSelectedCategory("handles"); navigate("products"); }}>Pull Handles & Knobs</li>
                  </ul>
                </div>

                <div>
                  <h6>ABOUT</h6>
                  <ul>
                    <li onClick={() => navigate("services")}>Our Heritage</li>
                    <li onClick={() => navigate("contact")}>Display Showroom</li>
                    <li onClick={() => navigate("contact")}>Contact & Support</li>
                  </ul>
                </div>

                <div>
                  <h6>CONNECT</h6>
                  <ul>
                    <li>Instagram</li>
                    <li>LinkedIn</li>
                    <li>WhatsApp Catalog</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="editorial-footer-watermark">
              KAR GLASS MART
            </div>
          </footer>
        </main>
      )}
    {page === "products" && (
        <main className="page-container catalog-page">
          <div className="catalog-header">
            <div>
              <p className="eyebrow">HARDWARE CATALOG</p>
              <h1>
                {selectedMainCategory !== "All"
                  ? selectedMainCategory
                  : selectedCategory === "All"
                    ? "All Products"
                    : CORE_CATEGORIES.find(c => c.id === selectedCategory || c.name === selectedCategory)?.name || selectedCategory}
              </h1>
              <p className="catalog-sub">
                Showing {filteredCatalogCards.length} verified hardware items
              </p>
            </div>

            <div className="catalog-controls">
              <button
                className="mobile-filter-trigger"
                onClick={() => setMobileFiltersOpen(true)}
              >
                ⚙ Filters ({[
                  selectedCategory !== "All",
                  selectedBrand !== "All",
                  selectedSize !== "All",
                  selectedMaterial !== "All",
                  selectedFinish !== "All",
                  inStockOnly,
                ].filter(Boolean).length})
              </button>

              <div className="sort-box">
                <label>Sort By:</label>
                <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}>
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="brand">Brand Name</option>
                </select>
              </div>
            </div>
          </div>

          <div className="catalog-layout">
            {/* DESKTOP FILTER SIDEBAR & MOBILE DRAWER */}
            <aside className={`filter-sidebar ${mobileFiltersOpen ? "drawer-open" : ""}`}>
              <div className="filter-sidebar-head">
                <h3>Filter Products</h3>
                <button
                  className="filter-close-btn"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className="filter-group">
                <label className="filter-label">Category</label>
                <select
                  value={selectedCategory}
                  onChange={e => {
                    setSelectedCategory(e.target.value);
                    setSelectedMainCategory("All");
                  }}
                >
                  <option value="All">All Subcategories</option>
                  <optgroup label="Plywood">
                    {PLYWOOD_SUBCATEGORIES.map(name => <option key={name} value={name}>{name}</option>)}
                  </optgroup>
                  <optgroup label="Hardware">
                    {HARDWARE_SUBCATEGORIES.map(name => <option key={name} value={name}>{name}</option>)}
                  </optgroup>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Brand</label>
                <select value={selectedBrand} onChange={e => setSelectedBrand(e.target.value)}>
                  <option value="All">All Brands</option>
                  {ALL_BRANDS.map(b => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Size</label>
                <select value={selectedSize} onChange={e => setSelectedSize(e.target.value)}>
                  <option value="All">All Sizes</option>
                  {["3\"", "4\"", "5\"", "6\"", "7\"", "8\"", "10\"", "12\"", "14\"", "16\"", "18\"", "20\"", "24\"", "96mm", "160mm", "224mm", "256mm", "288mm"].map(s => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Material</label>
                <select
                  value={selectedMaterial}
                  onChange={e => setSelectedMaterial(e.target.value)}
                >
                  <option value="All">All Materials</option>
                  {ALL_MATERIALS.map(m => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Finish</label>
                <select
                  value={selectedFinish}
                  onChange={e => setSelectedFinish(e.target.value)}
                >
                  <option value="All">All Finishes</option>
                  {ALL_FINISHES.map(f => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group check-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={e => setInStockOnly(e.target.checked)}
                  />
                  <span>In Stock Items Only</span>
                </label>
              </div>

              <button
                className="secondary-btn reset-filters-btn"
                onClick={() => {
                  setSelectedCategory("All");
                  setSelectedBrand("All");
                  setSelectedSize("All");
                  setSelectedMaterial("All");
                  setSelectedFinish("All");
                  setInStockOnly(false);
                  setSearchQuery("");
                }}
              >
                Reset All Filters
              </button>
            </aside>

            {/* PRODUCT GRID */}
            <div className="catalog-grid-wrap">
              {!filteredCatalogCards.length ? (
                <div className="empty-state">
                  <div className="empty-icon">⌕</div>
                  <h2>No matching hardware found</h2>
                  <p>Try adjusting your category, brand, size, or finish criteria.</p>
                  <button
                    className="primary-btn"
                    onClick={() => {
                      setSelectedCategory("All");
                      setSelectedBrand("All");
                      setSelectedSize("All");
                      setSelectedMaterial("All");
                      setSelectedFinish("All");
                      setInStockOnly(false);
                      setSearchQuery("");
                    }}
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="products-grid">
                  {filteredCatalogCards.map((item, idx) => {
                    const itemKey = `cat-${item.brand}-${item.categoryName}-${idx}`;
                    const isWish = wishlist.includes(itemKey);
                    return (
                      <article className="product-card" key={itemKey}>
                        <div
                          className="product-card-head"
                          onClick={() => openProductDetail(item)}
                        >
                          <span className="brand-badge">{item.brand}</span>
                          <button
                            className={`card-wishlist ${isWish ? "active" : ""}`}
                            onClick={e => {
                              e.stopPropagation();
                              toggleWishlist(itemKey);
                            }}
                            title="Add to Wishlist"
                          >
                            {isWish ? "❤️" : "🤍"}
                          </button>
                          <div className="product-card-image">
                            {item.image ? (
                              <img src={item.image} alt={item.name || item.brand} />
                            ) : (
                              <span className="placeholder-icon">
                                {item.categoryName === "Doors" ? "🚪" : item.categoryName.includes("Plywood") || item.categoryName.includes("Board") ? "🪵" : "⚙️"}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="product-info">
                          <div className="product-category-row">
                            <span className="product-category">{item.categoryName}</span>
                            {item.subcategory && (
                              <span className="chip chip-subcategory">{item.subcategory}</span>
                            )}
                          </div>

                          <h3 onClick={() => openProductDetail(item)}>
                            {item.name || `${item.brand} ${item.categoryName}`}
                          </h3>

                          {item.description && (
                            <p className="product-short-desc">{item.description}</p>
                          )}

                          <div className="variant-badges">
                            {item.warranty && (
                              <span className="chip chip-warranty">🛡️ {item.warranty} Warranty</span>
                            )}
                            {item.guarantee && (
                              <span className="chip chip-guarantee">⭐ {item.guarantee}</span>
                            )}
                            {item.density && (
                              <span className="chip chip-density">📐 {item.density}</span>
                            )}
                            {item.sizes?.map(s => (
                              <span key={s} className="chip chip-size">
                                {s}
                              </span>
                            ))}
                            {item.finishes?.map(f => (
                              <span key={f} className="chip chip-finish">
                                {f}
                              </span>
                            ))}
                          </div>

                          {item.bestFor && item.bestFor.length > 0 && (
                            <div className="card-best-for">
                              <small className="best-for-label">Best For:</small>
                              <div className="best-for-mini-chips">
                                {item.bestFor.slice(0, 3).map(b => (
                                  <span key={b} className="mini-chip">{b}</span>
                                ))}
                                {item.bestFor.length > 3 && (
                                  <span className="mini-chip count-more">+{item.bestFor.length - 3}</span>
                                )}
                              </div>
                            </div>
                          )}

                          <div className="product-pricing">
                            <strong>{item.price ? money(item.price) : "Quote on Request"}</strong>
                            <span className={item.stock > 0 ? "stock-in" : "stock-out"}>
                              {item.stock > 0 ? "✓ In Stock" : "Out of Stock"}
                            </span>
                          </div>

                          <div className="card-actions">
                            <button
                              className="secondary-btn"
                              onClick={() => openProductDetail(item)}
                            >
                              Details
                            </button>
                            <button
                              className="primary-btn"
                              disabled={item.stock <= 0}
                              onClick={() => addToCartFromCard(item)}
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* 3. PRODUCT DETAILS PAGE (PDP) */}
      {page === "product" && activeItem && (
        <main className="page-container pdp-page">
          <button className="back-btn" onClick={() => navigate("products")}>
            ← Back to Catalog
          </button>

          <div className="pdp-layout">
            {/* GALLERY */}
            <div className="pdp-gallery">
              <div className="pdp-main-image">
                {activeItem.image ? (
                  <img src={activeItem.image} alt={activeItem.name || activeItem.brand} />
                ) : (
                  <div className="pdp-placeholder">
                    <span className="pdp-placeholder-icon">
                      {activeItem.categoryName === "Doors" ? "🚪" : activeItem.categoryName.includes("Plywood") || activeItem.categoryName.includes("Board") ? "🪵" : "⚙️"}
                    </span>
                    <p>{activeItem.name || `${activeItem.brand} ${activeItem.categoryName}`}</p>
                  </div>
                )}
              </div>
            </div>

            {/* PRODUCT DETAILS & VARIANT SELECTOR */}
            <div className="pdp-info">
              <div className="pdp-meta-top">
                <span className="pdp-brand">{activeItem.brand}</span>
                <span className="pdp-category-chip">{activeItem.categoryName}</span>
                {activeItem.subcategory && (
                  <span className="pdp-subcategory-chip">{activeItem.subcategory}</span>
                )}
              </div>

              <h1>{activeItem.name || `${activeItem.brand} ${activeItem.categoryName}`}</h1>
              <p className="pdp-sku">SKU: {activeItem.sku || "GM-HW-101"}</p>

              {activeItem.description && (
                <p className="pdp-description">{activeItem.description}</p>
              )}

              {/* Warranty / Guarantee / Density Badges */}
              {(activeItem.warranty || activeItem.guarantee || activeItem.density) && (
                <div className="pdp-highlights">
                  {activeItem.warranty && (
                    <div className="highlight-badge warranty-badge">
                      <span className="highlight-icon">🛡️</span>
                      <div>
                        <strong>Warranty</strong>
                        <p>{activeItem.warranty}</p>
                      </div>
                    </div>
                  )}
                  {activeItem.guarantee && (
                    <div className="highlight-badge guarantee-badge">
                      <span className="highlight-icon">⭐</span>
                      <div>
                        <strong>Guarantee</strong>
                        <p>{activeItem.guarantee}</p>
                      </div>
                    </div>
                  )}
                  {activeItem.density && (
                    <div className="highlight-badge density-badge">
                      <span className="highlight-icon">📐</span>
                      <div>
                        <strong>Density</strong>
                        <p>{activeItem.density}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pdp-price-row">
                <span className="pdp-price">
                  {activeItem.price ? money(activeItem.price) : "Quote on Request"}
                </span>
                <span
                  className={
                    getItemStock(activeItem, selectedItemOptions) > 0
                      ? "pdp-stock stock-in"
                      : "pdp-stock stock-out"
                  }
                >
                  {getItemStock(activeItem, selectedItemOptions) > 0
                    ? `✓ In Stock (${getItemStock(activeItem, selectedItemOptions)} available)`
                    : "Out of Stock"}
                </span>
              </div>

              {/* BEST FOR */}
              {activeItem.bestFor && activeItem.bestFor.length > 0 && (
                <div className="pdp-section">
                  <label className="pdp-section-label">BEST FOR</label>
                  <div className="pdp-tags-wrap">
                    {activeItem.bestFor.map(item => (
                      <span key={item} className="pdp-tag">✓ {item}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* FEATURES & SPECIFICATIONS */}
              {activeItem.features && activeItem.features.length > 0 && (
                <div className="pdp-section">
                  <label className="pdp-section-label">KEY FEATURES & SPECIFICATIONS</label>
                  <ul className="pdp-features-list">
                    {activeItem.features.map(f => (
                      <li key={f}>
                        <span className="bullet">✔</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* VARIANT SELECTORS */}
              <div className="pdp-variants">
                {activeItem.sizes?.length ? (
                  <div className="variant-group">
                    <label>SELECT SIZE</label>
                    <div className="chip-picker">
                      {activeItem.sizes.map(s => (
                        <button
                          key={s}
                          type="button"
                          className={`chip-btn ${selectedItemOptions.size === s ? "selected" : ""}`}
                          onClick={() => setSelectedItemOptions(o => ({ ...o, size: s }))}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {activeItem.materials?.length ? (
                  <div className="variant-group">
                    <label>SELECT MATERIAL</label>
                    <div className="chip-picker">
                      {activeItem.materials.map(m => (
                        <button
                          key={m}
                          type="button"
                          className={`chip-btn ${selectedItemOptions.material === m ? "selected" : ""}`}
                          onClick={() => setSelectedItemOptions(o => ({ ...o, material: m }))}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {activeItem.finishes?.length ? (
                  <div className="variant-group">
                    <label>SELECT FINISH</label>
                    <div className="chip-picker">
                      {activeItem.finishes.map(f => (
                        <button
                          key={f}
                          type="button"
                          className={`chip-btn ${selectedItemOptions.finish === f ? "selected" : ""}`}
                          onClick={() => setSelectedItemOptions(o => ({ ...o, finish: f }))}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* QUANTITY & ACTIONS */}
              <div className="pdp-actions">
                <div className="qty-selector">
                  <button
                    onClick={() => setPdpQuantity(q => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{pdpQuantity}</span>
                  <button
                    onClick={() =>
                      setPdpQuantity(q =>
                        Math.min(
                          getItemStock(activeItem, selectedItemOptions) || 99,
                          q + 1
                        )
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <button
                  className="primary-btn add-btn"
                  disabled={getItemStock(activeItem, selectedItemOptions) <= 0}
                  onClick={() => {
                    for (let i = 0; i < pdpQuantity; i++) {
                      addToCartFromCard(activeItem, selectedItemOptions);
                    }
                  }}
                >
                  Add to Cart
                </button>

                <button
                  className="secondary-btn buy-now-btn"
                  disabled={getItemStock(activeItem, selectedItemOptions) <= 0}
                  onClick={() => {
                    addToCartFromCard(activeItem, selectedItemOptions);
                    navigate("cart");
                  }}
                >
                  Buy Now
                </button>
              </div>

              {/* SPECIFICATIONS */}
              <div className="pdp-specs">
                <h3>Technical Specifications</h3>
                <table>
                  <tbody>
                    <tr>
                      <th>Product Name</th>
                      <td>{activeItem.name || `${activeItem.brand} ${activeItem.categoryName}`}</td>
                    </tr>
                    <tr>
                      <th>Brand</th>
                      <td>{activeItem.brand}</td>
                    </tr>
                    <tr>
                      <th>Category</th>
                      <td>{activeItem.categoryName}</td>
                    </tr>
                    {activeItem.subcategory && (
                      <tr>
                        <th>Subcategory</th>
                        <td>{activeItem.subcategory}</td>
                      </tr>
                    )}
                    {activeItem.density && (
                      <tr>
                        <th>Density</th>
                        <td>{activeItem.density}</td>
                      </tr>
                    )}
                    {activeItem.warranty && (
                      <tr>
                        <th>Warranty</th>
                        <td>{activeItem.warranty}</td>
                      </tr>
                    )}
                    {activeItem.guarantee && (
                      <tr>
                        <th>Guarantee</th>
                        <td>{activeItem.guarantee}</td>
                      </tr>
                    )}
                    {activeItem.sizes?.length ? (
                      <tr>
                        <th>Available Sizes</th>
                        <td>{activeItem.sizes.join(", ")}</td>
                      </tr>
                    ) : null}
                    {activeItem.materials?.length ? (
                      <tr>
                        <th>Material</th>
                        <td>{activeItem.materials.join(", ")}</td>
                      </tr>
                    ) : null}
                    {activeItem.finishes?.length ? (
                      <tr>
                        <th>Finish Options</th>
                        <td>{activeItem.finishes.join(", ")}</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* 4. WISHLIST PAGE */}
      {page === "wishlist" && (
        <main className="page-container">
          <div className="page-title">
            <p className="eyebrow">YOUR SAVED ITEMS</p>
            <h1>Wishlist ({wishlist.length})</h1>
          </div>

          {!wishlist.length ? (
            <div className="empty-state">
              <div className="empty-icon">🤍</div>
              <h2>Your wishlist is empty</h2>
              <p>Click the heart icon on products to save them for later.</p>
              <button className="primary-btn" onClick={() => navigate("products")}>
                Browse Hardware Catalog
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {allCatalogCards
                .filter((_, idx) => wishlist.some(w => w.includes(`-${idx}`)))
                .map((item, idx) => (
                  <article className="product-card" key={`wish-${idx}`}>
                    <div className="product-card-head">
                      <span className="brand-badge">{item.brand}</span>
                      <div className="product-card-image">
                        {item.image ? (
                          <img src={item.image} alt={item.brand} />
                        ) : (
                          <span className="placeholder-icon">⚙️</span>
                        )}
                      </div>
                    </div>
                    <div className="product-info">
                      <h3>{item.brand} {item.categoryName}</h3>
                      <div className="product-pricing">
                        <strong>{money(item.price || HARDWARE_MRP)}</strong>
                      </div>
                      <button
                        className="primary-btn"
                        onClick={() => openProductDetail(item)}
                      >
                        View & Select Variant
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          )}
        </main>
      )}

      {/* 5. SHOPPING CART */}
      {page === "cart" && (
        <main className="page-container">
          <div className="page-title">
            <p className="eyebrow">YOUR SHOPPING CART</p>
            <h1>Shopping Cart ({cartCount} items)</h1>
          </div>

          {!cart.length ? (
            <div className="empty-state">
              <div className="empty-icon">🛒</div>
              <h2>Your cart is currently empty</h2>
              <p>Explore door, window and cabinet hardware fittings to add items.</p>
              <button className="primary-btn" onClick={() => navigate("products")}>
                Browse Hardware Catalog
              </button>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-items-list">
                {cart.map(i => (
                  <div className="cart-item" key={i.id}>
                    <div className="cart-thumb">
                      {i.image ? (
                        <img src={i.image} alt={i.name} />
                      ) : (
                        <span>⚙️</span>
                      )}
                    </div>
                    <div className="cart-product-info">
                      <p className="product-category">{i.category}</p>
                      <h2>{i.name}</h2>
                      {i.options &&
                        Object.entries(i.options).map(([k, v]) => (
                          <small key={k}>
                            {k}: <strong>{v}</strong>
                          </small>
                        ))}
                      <p className="cart-unit-price">{money(i.price)} each</p>

                      <div className="quantity">
                        <button onClick={() => updateQty(i.id, -1)}>−</button>
                        <span>{i.quantity}</span>
                        <button
                          disabled={i.quantity >= Number(i.stock || Infinity)}
                          onClick={() => updateQty(i.id, 1)}
                        >
                          +
                        </button>
                      </div>

                      <button className="text-btn" onClick={() => removeItem(i.id)}>
                        Remove
                      </button>
                    </div>

                    <div className="cart-item-total">
                      <strong>{money(i.price * i.quantity)}</strong>
                    </div>
                  </div>
                ))}
              </div>

              <aside className="summary">
                <h2>Order Summary</h2>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{money(cartTotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Tax & Duties</span>
                  <span>Included</span>
                </div>
                <div className="summary-row">
                  <span>Shipping & Delivery</span>
                  <span>Calculated at checkout</span>
                </div>
                <hr />
                <div className="summary-total">
                  <span>Total Amount</span>
                  <strong>{money(cartTotal)}</strong>
                </div>

                <button
                  className="primary-btn full"
                  onClick={() => (user ? navigate("checkout") : navigate("login"))}
                >
                  Proceed to Checkout →
                </button>
                <button className="secondary-btn full" onClick={clearCart}>
                  Clear Cart
                </button>
              </aside>
            </div>
          )}
        </main>
      )}

      {/* 6. CHECKOUT */}
      {page === "checkout" && (
        <main className="page-container">
          <div className="page-title">
            <p className="eyebrow">CHECKOUT</p>
            <h1>Complete Your Hardware Order</h1>
          </div>

          {!cart.length ? (
            <div className="empty-state">
              <h2>Your cart is empty</h2>
              <button className="primary-btn" onClick={() => navigate("products")}>
                Browse Hardware Catalog
              </button>
            </div>
          ) : (
            <form className="checkout-layout" onSubmit={placeOrder}>
              <div className="checkout-form">
                <h2>Delivery Information</h2>
                {(
                  [
                    ["name", "Full Name"],
                    ["email", "Email Address"],
                    ["phone", "Phone Number"],
                    ["address", "Delivery Address"],
                    ["city", "City"],
                    ["state", "State"],
                    ["pin", "PIN / Postal Code"],
                  ] as [keyof typeof checkout, string][]
                ).map(([key, label]) =>
                  key === "address" ? (
                    <label key={key}>
                      {label}
                      <textarea
                        required
                        value={checkout[key]}
                        onChange={e => setCheckout(c => ({ ...c, [key]: e.target.value }))}
                      />
                    </label>
                  ) : (
                    <label key={key}>
                      {label}
                      <input
                        required
                        value={checkout[key]}
                        onChange={e => setCheckout(c => ({ ...c, [key]: e.target.value }))}
                      />
                    </label>
                  )
                )}

                {checkoutError && <p className="form-error">{checkoutError}</p>}

                <button className="primary-btn full" disabled={placingOrder}>
                  {placingOrder ? "Placing Order..." : "Place Hardware Order"}
                </button>
              </div>

              <aside className="summary">
                <h2>Order Summary ({cartCount} items)</h2>
                {cart.map(i => (
                  <div className="summary-row" key={i.id}>
                    <span>
                      {i.name} × {i.quantity}
                    </span>
                    <span>{money(i.price * i.quantity)}</span>
                  </div>
                ))}
                <hr />
                <div className="summary-total">
                  <span>Total Amount</span>
                  <strong>{money(cartTotal)}</strong>
                </div>
              </aside>
            </form>
          )}
        </main>
      )}

      {/* 7. ORDER CONFIRMATION */}
      {page === "confirmation" && (
        <main className="page-container">
          <div className="confirmation-card">
            <div className="success-icon">✓</div>
            <p className="eyebrow">ORDER CONFIRMED</p>
            <h1>Thank you for your order!</h1>
            <p>Your hardware order has been received and sent to processing.</p>

            {lastOrder && (
              <div className="confirmation-summary">
                <div>
                  <strong>Order Reference</strong>
                  <span>{lastOrder.id}</span>
                </div>
                <div>
                  <strong>Total Paid</strong>
                  <span>{money(lastOrder.total)}</span>
                </div>
              </div>
            )}

            <button
              className="primary-btn"
              onClick={() => {
                if (user) {
                  loadOrders();
                  navigate("orders");
                } else {
                  navigate("home");
                }
              }}
            >
              View Order History
            </button>
          </div>
        </main>
      )}

      {/* 8. ORDER HISTORY */}
      {page === "orders" && (
        <main className="page-container">
          <div className="page-title">
            <p className="eyebrow">ACCOUNT ORDERS</p>
            <h1>Your Order History</h1>
          </div>

          {ordersLoading ? (
            <div className="loading-state">Loading your order history...</div>
          ) : !orders.length ? (
            <div className="empty-state">
              <h2>No past orders found</h2>
              <button className="primary-btn" onClick={() => navigate("products")}>
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map(o => (
                <article className="order-card" key={o.id}>
                  <div className="order-card-head">
                    <div>
                      <p className="eyebrow">ORDER REF: {o.id}</p>
                      <small>{new Date(o.created_at).toLocaleString("en-IN")}</small>
                    </div>
                    <span className="order-status-badge">{o.status}</span>
                  </div>

                  <div className="order-card-body">
                    {(o.items || []).map(i => (
                      <div className="order-item-row" key={i.id}>
                        <span>
                          {i.name} × {i.quantity}
                        </span>
                        {i.options &&
                          Object.entries(i.options).map(([k, v]) => (
                            <small key={k}>
                              {k}: {v}
                            </small>
                          ))}
                        <strong>{money(i.price * i.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="order-card-foot">
                    <span>Delivery: {o.address}, {o.city}</span>
                    <strong>Total: {money(o.total)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      )}

      {/* 9. SERVICES / QUOTE REQUEST */}
      {page === "services" && <main className="services-quote-page"><div className="services-quote-intro"><p className="services-quote-eyebrow">OUR SERVICES</p><h1>Need a Custom Solution?</h1><p>Tell us what you need and our team will get back to you.</p></div><div className="services-quote-card"><div className="services-quote-copy"><p className="services-quote-eyebrow">GET IN TOUCH</p><h2>Request a Quote</h2><p>Whether you're working on a home, restaurant, office or commercial project, tell us about your requirements.</p></div><form className="services-quote-form" onSubmit={async (e) => { e.preventDefault(); if (!enquiry.name || !enquiry.phone || !enquiry.email || !enquiry.service || !enquiry.requirements) { setEnquiryMessage("Please fill in all fields."); return; } setEnquiryLoading(true); setEnquiryMessage(""); const { error } = await supabase.from("enquiries").insert({ name: enquiry.name, phone: enquiry.phone, email: enquiry.email, service: enquiry.service, requirements: enquiry.requirements }); if (error) setEnquiryMessage(error.message); else { setEnquiryMessage("Enquiry submitted successfully. Our team will get back to you."); notify("Enquiry submitted successfully"); setEnquiry({ name: "", phone: "", email: "", service: "", requirements: "" }); } setEnquiryLoading(false); }}><label>Name<input value={enquiry.name} onChange={e => setEnquiry(v => ({ ...v, name: e.target.value }))} placeholder="Your name"/></label><label>Phone<input value={enquiry.phone} onChange={e => setEnquiry(v => ({ ...v, phone: e.target.value }))} placeholder="Phone number"/></label><label>Email<input type="email" value={enquiry.email} onChange={e => setEnquiry(v => ({ ...v, email: e.target.value }))} placeholder="Email address"/></label><label>Service required<select value={enquiry.service} onChange={e => setEnquiry(v => ({ ...v, service: e.target.value }))}><option value="">Select a service</option>{SERVICES.map((service: string) => <option key={service} value={service}>{service}</option>)}</select></label><label className="services-quote-requirements">Requirements<textarea value={enquiry.requirements} onChange={e => setEnquiry(v => ({ ...v, requirements: e.target.value }))} placeholder="Tell us what you need"/></label><div className="services-quote-submit"><button className="primary-btn" type="submit" disabled={enquiryLoading}>{enquiryLoading ? "Submitting..." : "Submit Enquiry"}</button></div>{enquiryMessage && <div className={enquiryMessage.toLowerCase().includes("success") ? "form-success services-quote-message" : "form-error services-quote-message"}>{enquiryMessage}</div>}</form></div></main>}
    {page === "contact" && (
        <main className="page-container">
          <div className="page-title">
            <p className="eyebrow">CONTACT KANDAKATLA ARJUN RAO GLASS MART</p>
            <h1>Get in Touch</h1>
            <p>Reach our technical hardware and architectural glass team for product specs, bulk orders, and support.</p>
          </div>

          <div className="contact-grid">
            <div className="contact-card">
              <span className="contact-icon">📞</span>
              <p className="eyebrow">CUSTOMER SUPPORT</p>
              <h2>+91 98765 43210</h2>
              <p>Mon - Sat, 9:00 AM - 8:00 PM</p>
            </div>

            <div className="contact-card">
              <span className="contact-icon">✉️</span>
              <p className="eyebrow">EMAIL SUPPORT</p>
              <h2>support@kar-glassmart.in</h2>
              <p>For architectural quotes & technical specs</p>
            </div>

            <div className="contact-card">
              <span className="contact-icon">🏬</span>
              <p className="eyebrow">DISPLAY CENTRE</p>
              <h2>KANDAKATLA ARJUN RAO GLASS MART</h2>
              <p>#D-14/A, Industrial Estate, Mulugu Road, Warangal, Telangana.</p>
            </div>
          </div>
        </main>
      )}

      {/* 11. LOGIN & REGISTER */}
      {page === "login" && (
        <main className="page-container login-page">
          <div className="login-box">
            <p className="eyebrow">GLASS MART ACCOUNT</p>
            <h1>{authMode === "login" ? "Sign In to Your Account" : "Create Customer Account"}</h1>

            <form onSubmit={handleAuth}>
              {authMode === "register" && (
                <>
                  <label>Full Name</label>
                  <input
                    value={authName}
                    onChange={e => setAuthName(e.target.value)}
                    placeholder="Enter your name"
                  />

                  <label>Phone Number</label>
                  <input
                    value={authPhone}
                    onChange={e => setAuthPhone(e.target.value)}
                    placeholder="Enter your phone"
                  />

                  <label>Account Category</label>
                  <div className="account-type-grid">
                    {(
                      [
                        ["customer", "Customer"],
                        ["carpenter", "Carpenter"],
                        ["interior", "Interior Designer"],
                        ["architect", "Architect"],
                      ] as const
                    ).map(([type, label]) => (
                      <button
                        key={type}
                        type="button"
                        className={`account-type ${accountType === type ? "active" : ""}`}
                        onClick={() => setAccountType(type)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <label>Email Address</label>
              <input
                type="email"
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
                placeholder="email@domain.com"
              />

              <label>Password</label>
              <input
                type="password"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                placeholder="••••••••"
              />

              {authMode === "register" && (
                <>
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    value={authConfirm}
                    onChange={e => setAuthConfirm(e.target.value)}
                    placeholder="••••••••"
                  />
                </>
              )}

              {authError && <p className="form-error">{authError}</p>}

              <button className="primary-btn full" type="submit" disabled={authLoading}>
                {authLoading
                  ? "Processing..."
                  : authMode === "login"
                  ? "Sign In"
                  : "Create Account"}
              </button>

              <div className="login-switch">
                {authMode === "login" ? (
                  <p>
                    Don't have an account?{" "}
                    <button type="button" onClick={() => setAuthMode("register")}>
                      Register Now
                    </button>
                  </p>
                ) : (
                  <p>
                    Already have an account?{" "}
                    <button type="button" onClick={() => setAuthMode("login")}>
                      Sign In
                    </button>
                  </p>
                )}
              </div>
            </form>
          </div>
        </main>
      )}

      {/* 12. ACCOUNT PANEL */}
      {page === "account" && (
        <main className="page-container">
          <div className="account-panel">
            <p className="eyebrow">MY PROFILE</p>
            <h1>Account Overview</h1>

            <div className="account-details">
              <div>
                <span>Email Address</span>
                <strong>{user?.email || "N/A"}</strong>
              </div>
              <div>
                <span>Account Role</span>
                <strong>{userRole || "Customer"}</strong>
              </div>
            </div>

            <div className="account-actions">
              <button
                className="secondary-btn"
                onClick={() => {
                  loadOrders();
                  navigate("orders");
                }}
              >
                View Orders History
              </button>
              <button className="secondary-btn" onClick={() => navigate("wishlist")}>
                View Wishlist ({wishlist.length})
              </button>
              {userRole === "admin" && (
                <button className="primary-btn" onClick={() => navigate("admin")}>
                  Open Admin Control Panel
                </button>
              )}
              <button className="danger-btn" onClick={logout}>
                Log Out
              </button>
            </div>
          </div>
        </main>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo">
              <span>GLASS</span>MART
            </span>
            <p>
              Premium door, window, cabinet & architectural hardware. Offering high quality products in
              stainless steel, brass, aluminium & specialized finishes.
            </p>
          </div>

          <div className="footer-col">
            <h4>Shop Categories</h4>
            <ul>
              {MAIN_CATEGORIES.map(c => (
                <li key={c.id}>
                  <button
                    onClick={() => {
                      setSelectedMainCategory(c.name);
                      setSelectedCategory("All");
                      navigate("products");
                    }}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Hardware Series</h4>
            <ul>
              {CORE_CATEGORIES.slice(6).map(c => (
                <li key={c.id}>
                  <button
                    onClick={() => {
                      setSelectedCategory(c.id);
                      navigate("products");
                    }}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Customer Support</h4>
            <ul>
              <li>
                <button onClick={() => navigate("contact")}>Contact Us</button>
              </li>
              <li>
                <button onClick={() => navigate("services")}>Project Quote</button>
              </li>
              <li>
                <button onClick={() => navigate("orders")}>Order History</button>
              </li>
              <li>
                <button onClick={() => navigate("login")}>Account Sign In</button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Glass Mart Hardware Solutions. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
