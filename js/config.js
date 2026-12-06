// Site settings: edit the keys here when the accounts move to her.
// ---- CONFIG: fill these in from Supabase > Project Settings > API ----
const SUPABASE_URL = "https://nilqelqyhrqyhxbrqxda.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_7-GgMVI9M-RUnL4BZiLBYg_GxhnN6U3";
const EMAILJS_SERVICE_ID = "service_0p1r0ge";
const EMAILJS_TEMPLATE_ID = "template_qxnob9n";
const EMAILJS_PUBLIC_KEY = "zTugv9PixZlEamDP1";
const MIN_DAYS_NOTICE = 1; // earliest delivery = today + this many days
// -----------------------------------------------------------------------
const WHATSAPP_NUMBER = "923418203354";
const DELIVERY_FEE = 250;
const FREE_DELIVERY_FROM = 10000;

// ---- MENU: the order form and the Offerings slideshow show every product with available: true ----
// To launch Chocolate: add its photos to /images, fill in the real prices and text below,
// then change available: false to available: true. (A product priced at 0 never shows, as a safety net.)
// theme: "cream", "sky" or "cocoa" sets the slide colour. badge is the small red tag ("" for none).
const PRODUCTS = [
  { id: "classic", name: "Classic Tiramisu", tab: "Classic", badge: "", theme: "cream", available: true,
    desc: "Delicate layers of Savoiardi soaked in bold coffee, silky mascarpone cream, and a delicate dusting of rich cocoa.",
    slidePhoto: "images/grande-top.jpg", slideAlt: "Top-down view of a Grande tiramisu box with the Roshae label",
    sizes: [
      { size: "Petite", price: 1700, weight: "200g", serves: "1–2", note: "Just for you.", photo: "images/petite.jpg", pos: "50% 56%" },
      { size: "Grande", price: 6800, weight: "800g", serves: "6–8", note: "To share with your favorite people.", photo: "images/grande.jpg", pos: "50% 65%" } ] },
  { id: "chocolate", name: "Chocolate Tiramisu", tab: "Chocolate", badge: "New!", theme: "cocoa", available: false,
    desc: "",
    slidePhoto: "images/grande-top.jpg", slideAlt: "Chocolate tiramisu",
    sizes: [
      { size: "Petite", price: 2000, weight: "200g", serves: "1–2", note: "Just for you.", photo: "images/petite.jpg", pos: "50% 56%" },
      { size: "Grande", price: 7000, weight: "800g", serves: "6–8", note: "To share with your favorite people.", photo: "images/grande.jpg", pos: "50% 65%" } ] }
];

// ---- Offerings slideshow: which slide shows first ("classic" or "chocolate") and seconds per slide ----
const OFFERINGS = { start: "classic", seconds: 6, pauseSeconds: 20 };
