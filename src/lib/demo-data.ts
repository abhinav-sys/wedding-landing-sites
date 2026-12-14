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
  heroPhotoUrl: "/templates/royal-temple/demo/hero-couple.webp",
  gallery: [
    {
      id: "g1",
      url: "/templates/royal-temple/demo/gallery-couple-1.webp",
      caption: "Golden hour",
    },
    {
      id: "g2",
      url: "/templates/royal-temple/demo/hero-couple.webp",
      caption: "Together",
    },
    {
      id: "g3",
      url: "/templates/royal-temple/demo/gallery-couple-3.webp",
      caption: "Promise",
    },
    {
      id: "g4",
      url: "/templates/royal-temple/demo/gallery-bride-detail.webp",
      caption: "Details",
    },
    {
      id: "g5",
      url: "/templates/royal-temple/demo/gallery-groom-detail.webp",
      caption: "Dressed to celebrate",
    },
    {
      id: "g6",
      url: "/templates/royal-temple/demo/gallery-pheras.webp",
      caption: "Sacred vows",
    },
    {
      id: "g7",
      url: "/templates/royal-temple/demo/gallery-family.webp",
      caption: "With our families",
    },
    {
      id: "g8",
      url: "/templates/royal-temple/demo/gallery-celebration.webp",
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
  cardImageUrl: "",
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
  celebrationsPhotoUrl: "/templates/royal-temple/demo/gallery-pavilion-medallion.webp",
  storyEnabled: true,
  eventsEnabled: true,
  countdownEnabled: true,
};

/** Demo-only Hindi localization for user-editable copy when switching demo invite to `हि`. */
export function localizeDemoDataForLang(data: WeddingData, lang: "en" | "hi"): WeddingData {
  if (lang !== "hi") return data;

  const captionMap: Record<string, string> = {
    "Golden hour": "संध्या की स्वर्णिम बेला",
    Together: "साथ-साथ",
    Promise: "पावन वचन",
    Celebration: "उत्सव",
  };

  const milestoneMap: Record<string, { title: string; body: string }> = {
    "A chance meeting": {
      title: "पहली मुलाकात",
      body: "कॉलेज के गलियारे, साझा गीत और पहली चाय जो तीन घंटे तक चली।",
    },
    "Families intertwine": {
      title: "परिवारों का मिलन",
      body: "जयपुर की सर्दियाँ, मंदिर के आँगन और दो परिवारों की साझा हँसी।",
    },
    "The promise": {
      title: "मधुर वचन",
      body: "गेंदे के फूलों की रोशनी में एक शांत हाँ — और फरवरी का प्रतीक्षित विवाह।",
    },
  };

  const travelMap: Record<string, { title: string; text: string }> = {
    "Jaipur Airport": {
      title: "जयपुर हवाई अड्डा",
      text: "आमेर हेरिटेज हवेली से कैब द्वारा लगभग 45 मिनट की दूरी।",
    },
    "Jaipur Junction": {
      title: "जयपुर जंक्शन",
      text: "अनुरोध पर स्टेशन से पिकअप की सुविधा उपलब्ध है — कृपया व्हाट्सऐप करें।",
    },
    "Stay nearby": {
      title: "निकटवर्ती आवास",
      text: "हवेली एनेक्स में अतिथियों हेतु कक्ष आरक्षित हैं; कोड: विहान-अनन्या।",
    },
  };

  const knowMap: Record<string, { title: string; text: string }> = {
    Parking: {
      title: "पार्किंग",
      text: "प्रतिदिन सायं 5 बजे से मुख्य द्वार पर वैलेट पार्किंग उपलब्ध है।",
    },
    Children: {
      title: "बच्चे",
      text: "सादर आमंत्रित हैं — स्वागत समारोह में बच्चों के लिए विशेष खेल क्षेत्र।",
    },
    Dress: {
      title: "परिधान",
      text: "पारंपरिक भारतीय उत्सव परिधान; प्रत्येक रस्म के रंग नीचे देखें।",
    },
    Gifts: {
      title: "उपहार एवं शगुन",
      text: "आपका स्नेह ही सर्वोत्तम उपहार है; यूपीआई शगुन पूर्णतः वैकल्पिक है।",
    },
  };

  const faqMap: Record<string, { question: string; answer: string }> = {
    "Is there parking at the venue?": {
      question: "क्या समारोह स्थल पर पार्किंग की सुविधा है?",
      answer: "जी हाँ — मुख्य प्रवेश द्वार पर निःशुल्क वैलेट पार्किंग उपलब्ध है।",
    },
    "Can children attend?": {
      question: "क्या बच्चे समारोह में शामिल हो सकते हैं?",
      answer: "अवश्य। स्वागत समारोह के दौरान बच्चों के लिए अलग खेल क्षेत्र रहेगा।",
    },
    "What is the dress code?": {
      question: "समारोह के लिए परिधान कैसा रखें?",
      answer: "चटक या हल्के रंगों में पारंपरिक भारतीय उत्सव परिधान।",
    },
  };

  const eventMap: Record<string, { venue: string; dressCode: string; dressAvoid: string; description: string }> = {
    Haldi: {
      venue: "गेंदा प्रांगण, आमेर हेरिटेज हवेली",
      dressCode: "उत्सव भारतीय परिधान — पीले और पुष्प रंग",
      dressAvoid: "सफेद, काला",
      description: "हल्दी के मंगल आशीर्वाद और स्नेहिल मुस्कान",
    },
    Mehendi: {
      venue: "उद्यान मंडप, आमेर हेरिटेज हवेली",
      dressCode: "पेस्टल रंगों का स्वागत है",
      dressAvoid: "अत्यधिक भारी धातु रंग",
      description: "मेहंदी, लोकगीत और सायं का उजास",
    },
    Sangeet: {
      venue: "राजमहल लॉन, आमेर हेरिटेज हवेली",
      dressCode: "उत्सव नृत्य परिधान",
      dressAvoid: "",
      description: "दोनों परिवारों के साथ संगीत और नृत्य की संध्या",
    },
    "Saat Phere": {
      venue: "मंडप प्रांगण, आमेर हेरिटेज हवेली",
      dressCode: "सर्वश्रेष्ठ पारंपरिक परिधान",
      dressAvoid: "सामान्य डेनिम",
      description: "सायंकालीन आकाश के नीचे पावन सात फेरे",
    },
    Reception: {
      venue: "पैलेस बॉलरूम, आमेर हेरिटेज हवेली",
      dressCode: "औपचारिक सायंकालीन परिधान",
      dressAvoid: "",
      description: "प्रीतिभोज, शुभकामनाएँ और उत्सव",
    },
  };

  const swatchHi: Record<string, string> = {
    Marigold: "गेंदा पीला",
    Cream: "हल्का क्रीम",
    Turmeric: "हल्दी स्वर्ण",
    Mint: "पुदीना हरा",
    Blush: "गुलाबी आभा",
    Leaf: "पन्ना हरा",
    Maroon: "गहरा मैरून",
    Gold: "स्वर्ण",
    Ivory: "गजदंत क्रीम",
  };

  return {
    ...data,
    groomName: data.groomNameHi || (data.groomName === "Vihaan" ? "विहान" : data.groomName),
    brideName: data.brideNameHi || (data.brideName === "Ananya" ? "अनन्या" : data.brideName),
    groomParents:
      data.groomParents === "Smt. Meera & Shri Rajesh Sharma"
        ? "श्रीमती मीरा एवं श्री राजेश शर्मा"
        : data.groomParents,
    brideParents:
      data.brideParents === "Smt. Kavita & Shri Anil Mehta"
        ? "श्रीमती कविता एवं श्री अनिल मेहता"
        : data.brideParents,
    invitationLine: "अपने सुपुत्र एवं सुपुत्री के पावन विवाह महोत्सव में आपकी स्नेहिल उपस्थिति की सादर प्रार्थना करते हैं",
    weddingTime: data.weddingTime === "7:30 PM onwards" ? "सायं 7:30 बजे से" : data.weddingTime,
    venueName: data.venueName === "Amer Heritage Haveli" ? "आमेर हेरिटेज हवेली" : data.venueName,
    venueAddress: data.venueAddress === "Jaipur, Rajasthan" ? "जयपुर, राजस्थान" : data.venueAddress,
    coupleBio:
      "अनन्या और विहान की मित्रता कॉलेज की चर्चाओं और चाय के प्यालों से शुरू हुई — जो अब जीवनभर के साथ का वचन बन चुकी है।",
    loveStory:
      "कॉलेज के गलियारों से मंदिर के आँगन तक, उनकी कहानी अनकहे स्नेह और दोनों परिवारों के अपनत्व से सजी है।",
    tagline: "आइए हमारे प्रेम, आनंद और दो परिवारों के इस पावन संगम का उत्सव मनाएँ।",
    lookingForwardText: "आपके स्वागत की प्रतीक्षा में",
    thingsToKnowIntro: "महत्वपूर्ण जानकारी",
    rsvpMessage: "कृपया अपनी उपस्थिति की पुष्टि करें",
    musicTitle: "मधुर मंगल शहनाई",
    shagunPayeeName: data.shagunPayeeName === "Ananya Sharma" ? "अनन्या शर्मा" : data.shagunPayeeName,
    shagunNote: "आपकी स्नेहिल उपस्थिति ही हमारा सबसे बड़ा उपहार है। शगुन केवल वैकल्पिक है।",
    gallery: data.gallery.map((g, i) => ({
      ...g,
      caption: (g.caption && captionMap[g.caption]) || `स्मृति ${i + 1}`,
    })),
    story: data.story
      ? {
          milestones: data.story.milestones.map((m) => ({
            ...m,
            title: milestoneMap[m.title]?.title || m.title,
            body: milestoneMap[m.title]?.body || m.body,
          })),
        }
      : data.story,
    family: data.family
      ? {
          groom: data.family.groom
            ? {
                ...data.family.groom,
                parents: "श्रीमती मीरा एवं श्री राजेश शर्मा",
                grandparents: "स्वर्गीय श्री ओम प्रकाश शर्मा के पौत्र",
                siblings: ["आरव शर्मा"],
                relatives: [
                  "ऋतु शर्मा",
                  "कुणाल शर्मा",
                  "नेहा अग्रवाल",
                  "विक्रम अग्रवाल",
                  "पूजा कपूर",
                  "रोहित कपूर",
                ],
                note: "जयपुर एवं दिल्ली से स्नेह सहित।",
              }
            : undefined,
          bride: data.family.bride
            ? {
                ...data.family.bride,
                parents: "श्रीमती कविता एवं श्री अनिल मेहता",
                grandparents: "श्रीमती कमला एवं श्री सुरेश मेहता की पौत्री",
                siblings: ["ईशा मेहता"],
                relatives: [
                  "संजय मेहता",
                  "अनीता मेहता",
                  "देव जोशी",
                  "रिया जोशी",
                  "निखिल शाह",
                  "मीरा शाह",
                ],
                note: "अहमदाबाद एवं मुंबई से स्नेह सहित।",
              }
            : undefined,
        }
      : data.family,
    travel: data.travel?.map((tr) => ({
      ...tr,
      title: travelMap[tr.title]?.title || tr.title,
      text: travelMap[tr.title]?.text || tr.text,
    })),
    thingsToKnow: data.thingsToKnow?.map((tk) => ({
      ...tk,
      title: knowMap[tk.title]?.title || tk.title,
      text: knowMap[tk.title]?.text || tk.text,
    })),
    faqs: data.faqs.map((fq) => ({
      ...fq,
      question: faqMap[fq.question]?.question || fq.question,
      answer: faqMap[fq.question]?.answer || fq.answer,
    })),
    events: data.events.map((ev) => {
      const mapped = eventMap[ev.name];
      return {
        ...ev,
        name: ev.hindiName || ev.name,
        time: ev.time.replace("AM", "प्रातः").replace("PM", "सायं"),
        venue: mapped?.venue || ev.venue,
        dressCode: mapped?.dressCode || ev.dressCode,
        dressAvoid: mapped?.dressAvoid || ev.dressAvoid,
        description: mapped?.description || ev.description,
        dressPalette: ev.dressPalette?.map((sw) => ({
          ...sw,
          name: swatchHi[sw.name] || sw.name,
        })),
      };
    }),
  };
}

/** Sync re-export from the template registry (foundation ownership). */
export const TEMPLATE_META = TEMPLATE_META_SYNC;
/** All templates (lookups for existing weddings). */
export const TEMPLATE_LIST = Object.values(TEMPLATE_META);
/** Public gallery and new-site pickers. */
export const LISTED_TEMPLATE_LIST = listedTemplateMeta();
export { isTemplateListed, listedTemplateMeta } from "@/templates/registry";
