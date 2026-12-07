import type { TemplateId, WeddingData } from "@/lib/schema";

export const DEMO_COUPLE: WeddingData = {
  brideName: "Ananya",
  groomName: "Vihaan",
  brideParents: "Shri. Mahesh Sharma & Smt. Kavita Sharma",
  groomParents: "Shri. Rajesh Mehta & Smt. Sunita Mehta",
  invitationLine:
    "Cordially request the honor of your presence at the wedding celebration of their beloved children",
  weddingDate: "2027-02-14T18:30:00+05:30",
  weddingTime: "6:30 PM onwards",
  venueName: "The Lotus Courtyard",
  venueAddress: "Jaipur, Rajasthan",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Jaipur%20Rajasthan&t=&z=13&ie=UTF8&iwloc=&output=embed",
  mapLink: "https://maps.google.com/?q=Jaipur+Rajasthan",
  coupleBio:
    "Ananya and Vihaan met over shared playlists and late-night chai. What began as friendship turned into a promise — to keep choosing each other, every season.",
  loveStory:
    "From college corridors to temple courtyards, their story is stitched with quiet glances, loud laughter, and a family that grew around them.",
  heroPhotoUrl:
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
  gallery: [
    {
      id: "g1",
      url: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
      caption: "Golden hour",
    },
    {
      id: "g2",
      url: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80",
      caption: "Together",
    },
    {
      id: "g3",
      url: "https://images.unsplash.com/photo-1511285560929-80b4565780ec?auto=format&fit=crop&w=900&q=80",
      caption: "Promise",
    },
    {
      id: "g4",
      url: "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?auto=format&fit=crop&w=900&q=80",
      caption: "Celebration",
    },
  ],
  events: [
    {
      id: "e1",
      name: "Haldi",
      date: "2027-02-12",
      time: "10:00 AM",
      venue: "Mehta Residence",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Yellows & florals",
      description: "Turmeric blessings and sunshine smiles",
    },
    {
      id: "e2",
      name: "Mehndi",
      date: "2027-02-12",
      time: "4:00 PM",
      venue: "Garden Pavilion",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Pastels",
      description: "Henna, music, and evening light",
    },
    {
      id: "e3",
      name: "Sangeet",
      date: "2027-02-13",
      time: "7:00 PM",
      venue: "The Lotus Courtyard",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Festive glamour",
      description: "Dance the night away with both families",
    },
    {
      id: "e4",
      name: "Wedding",
      date: "2027-02-14",
      time: "6:30 PM",
      venue: "The Lotus Courtyard",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Traditional best",
      description: "Pheras under the evening sky",
    },
    {
      id: "e5",
      name: "Reception",
      date: "2027-02-15",
      time: "7:30 PM",
      venue: "Palace Ballroom",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Evening formal",
      description: "Dinner, toasts, and celebration",
    },
  ],
  faqs: [
    {
      id: "f1",
      question: "Is there parking at the venue?",
      answer: "Yes — complimentary valet parking is available at the main entrance.",
    },
    {
      id: "f2",
      question: "Can children attend?",
      answer: "Absolutely. We have a soft play corner during the reception.",
    },
    {
      id: "f3",
      question: "What is the dress code?",
      answer: "Traditional Indian festive wear in jewel tones or pastels.",
    },
  ],
  whatsappNumber: "919999999999",
  rsvpEnabled: true,
  rsvpMessage: "Please confirm your presence",
  musicUrl: "",
  musicTitle: "Soft wedding instrumental",
  language: "both",
  tagline:
    "celebrate our love, share our joy, eat till you can’t move and help us make this day a beautiful, laughter-filled blur we’ll never forget!",
  lookingForwardText: "Looking forward to see you",
  thingsToKnowIntro: "Things to know",
  shagunEnabled: true,
  shagunUpiId: "ananya@upi",
  shagunPayeeName: "Ananya Sharma",
  shagunNote: "Your presence is the real gift. If you wish to send shagun, this QR pays us directly.",
  photoWallEnabled: true,
};

export const TEMPLATE_META: Record<
  TemplateId,
  {
    id: TemplateId;
    name: string;
    hindiName: string;
    blurb: string;
    accent: string;
    previewGradient: string;
  }
> = {
  "royal-temple": {
    id: "royal-temple",
    name: "Royal Temple",
    hindiName: "राजसी मंदिर",
    blurb: "Mandir silhouette, hanging bells, misty hills — ceremonial grandeur.",
    accent: "#C5A059",
    previewGradient: "from-[#FDFBF7] via-[#F3E4D0] to-[#E8C9A0]",
  },
  "peacock-garden": {
    id: "peacock-garden",
    name: "Peacock Garden",
    hindiName: "मोर बाग",
    blurb: "Lotus ponds, jewel greens, and a festive elephant garden walk.",
    accent: "#4A5D4E",
    previewGradient: "from-[#F7FBF8] via-[#DCE9DF] to-[#B7CFC0]",
  },
  "rajasthani-palace": {
    id: "rajasthani-palace",
    name: "Rajasthani Palace",
    hindiName: "राजस्थानी महल",
    blurb: "Scalloped arches, jharokha borders, desert-sunset romance.",
    accent: "#CC7755",
    previewGradient: "from-[#FDF8F3] via-[#F0D7C4] to-[#E2B089]",
  },
  "kerala-temple": {
    id: "kerala-temple",
    name: "Kerala Temple",
    hindiName: "केरल मंदिर",
    blurb: "Coconut palms, lamp rows, and South Indian temple calm.",
    accent: "#8B4513",
    previewGradient: "from-[#FBF8F2] via-[#E6D7B8] to-[#C4A574]",
  },
  "minimal-floral": {
    id: "minimal-floral",
    name: "Minimal Floral",
    hindiName: "कोमल पुष्प",
    blurb: "Airy pastels, soft serif type, curved photo carousel focus.",
    accent: "#D48C9A",
    previewGradient: "from-[#FFF9FB] via-[#F5E4E8] to-[#E8C9D1]",
  },
  "anand-karaj": {
    id: "anand-karaj",
    name: "Anand Karaj",
    hindiName: "ਆਨੰਦ ਕਾਰਜ",
    blurb: "Punjabi/Sikh-friendly calm — khanda motif, marigold warmth, seva spirit.",
    accent: "#C45C26",
    previewGradient: "from-[#FFF8F0] via-[#F5D9B8] to-[#E8B57A]",
  },
  "lotus-pond": {
    id: "lotus-pond",
    name: "Lotus Pond",
    hindiName: "कमल सरोवर",
    blurb: "An elephant in a lotus pond, a pavilion, and pink water lilies.",
    accent: "#3E6B58",
    previewGradient: "from-[#F8FBFC] via-[#E5F2EE] to-[#F3D5DF]",
  },
  "mughal-marble": {
    id: "mughal-marble",
    name: "Mughal Marble",
    hindiName: "संगमरमर",
    blurb: "White marble, jaali screens, and a charbagh garden in pietra dura.",
    accent: "#1F6B5A",
    previewGradient: "from-[#F7F4EF] via-[#EFE6DA] to-[#E4EFE9]",
  },
};

export const TEMPLATE_LIST = Object.values(TEMPLATE_META);
