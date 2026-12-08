import type { WeddingData } from "@/lib/schema";
import { TEMPLATE_META_SYNC, listedTemplateMeta } from "@/templates/registry";

export const DEMO_COUPLE: WeddingData = {
  brideName: "Ananya",
  groomName: "Vihaan",
  brideNameHi: "अनन्या",
  groomNameHi: "विहान",
  monogram: "V ❖ A",
  brideParents: "Smt. Kavita & Shri Anil Mehta",
  groomParents: "Smt. Meera & Shri Rajesh Sharma",
  invitationLine:
    "Cordially request the honor of your presence at the wedding celebration of their beloved children",
  weddingDate: "2027-02-14T19:30:00+05:30",
  weddingTime: "7:30 PM onwards",
  venueName: "Amer Heritage Haveli",
  venueAddress: "Jaipur, Rajasthan",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Jaipur%20Rajasthan&t=&z=13&ie=UTF8&iwloc=&output=embed",
  mapLink: "https://maps.google.com/?q=Jaipur+Rajasthan",
  coupleBio:
    "Ananya and Vihaan met over shared playlists and late-night chai. What began as friendship turned into a promise — to keep choosing each other, every season.",
  loveStory:
    "From college corridors to temple courtyards, their story is stitched with quiet glances, loud laughter, and a family that grew around them.",
  heroPhotoUrl: "/templates/royal-temple/layers/s2-couple-700w.webp",
  gallery: [
    {
      id: "g1",
      url: "/templates/royal-temple/scenes/s1-sky-m-1080w.webp",
      caption: "Golden hour",
    },
    {
      id: "g2",
      url: "/templates/royal-temple/layers/s2-couple-700w.webp",
      caption: "Together",
    },
    {
      id: "g3",
      url: "/templates/royal-temple/scenes/s4-garden-pavilion-m-1080w.webp",
      caption: "Promise",
    },
    {
      id: "g4",
      url: "/templates/royal-temple/scenes/s5-courtyard-m-1080w.webp",
      caption: "Celebration",
    },
  ],
  story: {
    milestones: [
      {
        id: "m1",
        year: "2019",
        title: "A chance meeting",
        body: "College corridors, shared playlists, and the first cup of chai that lasted three hours.",
      },
      {
        id: "m2",
        year: "2022",
        title: "Families intertwine",
        body: "Jaipur winters, temple courtyards, and two families learning each other’s laughter.",
      },
      {
        id: "m3",
        year: "2026",
        title: "The promise",
        body: "A quiet yes under marigold light — and a wedding weekend waiting in February.",
      },
    ],
  },
  family: {
    groom: {
      parents: "Smt. Meera & Shri Rajesh Sharma",
      grandparents: "Grandson of the late Shri Om Prakash Sharma",
      siblings: ["Aarav Sharma"],
      relatives: [
        "Ritu Sharma",
        "Kunal Sharma",
        "Neha Agarwal",
        "Vikram Agarwal",
        "Pooja Kapoor",
        "Rohit Kapoor",
      ],
      note: "With love from Jaipur and Delhi.",
    },
    bride: {
      parents: "Smt. Kavita & Shri Anil Mehta",
      grandparents: "Granddaughter of Smt. Kamla & Shri Suresh Mehta",
      siblings: ["Isha Mehta"],
      relatives: [
        "Sanjay Mehta",
        "Anita Mehta",
        "Dev Joshi",
        "Rhea Joshi",
        "Nikhil Shah",
        "Mira Shah",
      ],
      note: "With love from Ahmedabad and Mumbai.",
    },
  },
  travel: [
    {
      id: "t1",
      icon: "airport",
      title: "Jaipur Airport",
      text: "45 minutes by cab to Amer Heritage Haveli.",
    },
    {
      id: "t2",
      icon: "train",
      title: "Jaipur Junction",
      text: "Station drop-offs arranged on request — WhatsApp the couple.",
    },
    {
      id: "t3",
      icon: "hotel",
      title: "Stay nearby",
      text: "Blocked rooms at Haveli Annex; code VIHAANANANYA.",
    },
  ],
  thingsToKnow: [
    {
      id: "k1",
      icon: "parking",
      title: "Parking",
      text: "Valet at the main gate from 5 PM each evening.",
    },
    {
      id: "k2",
      icon: "kids",
      title: "Children",
      text: "Welcome — soft play corner during reception.",
    },
    {
      id: "k3",
      icon: "dress",
      title: "Dress",
      text: "Festive Indian wear; see per-event colours below.",
    },
    {
      id: "k4",
      icon: "gifts",
      title: "Gifts",
      text: "Your presence is enough; UPI shagun is optional.",
    },
  ],
  hashtag: "#VihaanWedsAnanya",
  instagramUrl: "",
  rsvpDeadline: "2027-01-20",
  maxGuestsDefault: 10,
  livestream: null,
  defaultLanguage: "en",
  privacy: { noindex: true },
  ogImageUrl: "",
  events: [
    {
      id: "e1",
      name: "Haldi",
      hindiName: "हल्दी",
      accent: "haldi",
      date: "2027-02-12",
      time: "11:00 AM",
      venue: "Marigold Courtyard, Amer Heritage Haveli",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Festive Indian — yellows & florals",
      dressPalette: [
        { name: "Marigold", hex: "#F29A1F" },
        { name: "Cream", hex: "#FFF6E5" },
        { name: "Turmeric", hex: "#FFD25E" },
      ],
      dressAvoid: "white, black",
      description: "Turmeric blessings and sunshine smiles",
    },
    {
      id: "e2",
      name: "Mehendi",
      hindiName: "मेहंदी",
      accent: "mehendi",
      date: "2027-02-12",
      time: "4:00 PM",
      venue: "Garden Pavilion, Amer Heritage Haveli",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Pastels welcome",
      dressPalette: [
        { name: "Mint", hex: "#7FAE4F" },
        { name: "Blush", hex: "#FBE3DC" },
        { name: "Leaf", hex: "#3F7A2E" },
      ],
      dressAvoid: "heavy metallics",
      description: "Henna, music, and evening light",
    },
    {
      id: "e3",
      name: "Sangeet",
      hindiName: "संगीत",
      accent: "sangeet",
      date: "2027-02-13",
      time: "7:00 PM",
      venue: "Palace Lawn, Amer Heritage Haveli",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Festive glamour",
      description: "Dance the night away with both families",
    },
    {
      id: "e4",
      name: "Saat Phere",
      hindiName: "विवाह · सात फेरे",
      accent: "pheras",
      featured: true,
      date: "2027-02-14",
      time: "7:30 PM",
      venue: "Mandap Courtyard, Amer Heritage Haveli",
      mapLink: "https://maps.google.com/?q=Jaipur",
      dressCode: "Traditional best",
      dressPalette: [
        { name: "Maroon", hex: "#7A1F2B" },
        { name: "Gold", hex: "#B8801A" },
        { name: "Ivory", hex: "#FFF6E5" },
      ],
      dressAvoid: "casual denim",
      description: "Pheras under the evening sky",
    },
    {
      id: "e5",
      name: "Reception",
      hindiName: "स्वागत समारोह",
      accent: "reception",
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
  whatsappNumber: "+91XXXXXXXXXX",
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

/** Sync re-export from the template registry (foundation ownership). */
export const TEMPLATE_META = TEMPLATE_META_SYNC;
/** All templates (lookups for existing weddings). */
export const TEMPLATE_LIST = Object.values(TEMPLATE_META);
/** Public gallery and new-site pickers. */
export const LISTED_TEMPLATE_LIST = listedTemplateMeta();
export { isTemplateListed, listedTemplateMeta } from "@/templates/registry";
