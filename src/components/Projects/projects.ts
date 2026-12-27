import type { ImageMetadata } from "astro";
import healthcareBlue from "../../assets/projects/healthcare-blue.webp";
import healthcareGreen from "../../assets/projects/healthcare-green.webp";
import hospitalLtr from "../../assets/projects/hospital-ltr.webp";
import hospitalRtl from "../../assets/projects/hospital-rtl.webp";
import huaweiContest from "../../assets/projects/huawei-contest.webp";
import inventoryDialog from "../../assets/projects/inventory-dialog.webp";
import inventoryList from "../../assets/projects/inventory-list.webp";
import inventoryStatus from "../../assets/projects/inventory-status.webp";
import micrositeBanner from "../../assets/projects/microsite-banner.webp";
import micrositeListings from "../../assets/projects/microsite-listings.webp";
import micrositeVideo from "../../assets/projects/microsite-video.webp";
import oneSite from "../../assets/projects/one-site.webp";
import paymentDataFlow from "../../assets/projects/payment-data-flow.webp";
import paymentUserFlow from "../../assets/projects/payment-user-flow.webp";
import posDark from "../../assets/projects/pos-dark.webp";
import posLight from "../../assets/projects/pos-light.webp";
import softwareHouseDark from "../../assets/projects/software-house-dark.webp";
import softwareHouseLight from "../../assets/projects/software-house-light.webp";
import tablesDefault from "../../assets/projects/tables-default.webp";
import tablesReserved from "../../assets/projects/tables-reserved.webp";
import tablesVacant from "../../assets/projects/tables-vacant.webp";
import takeCareAdmins from "../../assets/projects/take-care-admins.webp";
import takeCareGuides from "../../assets/projects/take-care-guides.webp";
import takeCareMonitors from "../../assets/projects/take-care-monitors.webp";
import takeCarePatients from "../../assets/projects/take-care-patients.webp";
import type { Picture, Project } from "./types";

const picture = (image: ImageMetadata, caption: string, text?: string): Picture => ({
  src: image.src,
  ratio: image.width / image.height,
  caption,
  text,
});

export const projects: Project[] = [
  {
    name: "Restaurant Management and POS system",
    color: "#ffd166",
    overview: [
      "It’s not just about adding items, taking orders, and processing payments. The system also covers areas like inventory management and accounting, which made me realize how much goes on behind a restaurant’s daily operations.",
      "Working on this project taught me that building a good product is more than just technical skills like <b>React</b>, <b>TypeScript</b>, and <b>ASP.NET</b>. Understanding the business, <b>gathering requirements, researching how things work, and asking the right questions</b> are just as important.",
    ],
    highlights: [
      {
        title: "Dark Theme",
        summary: "Designed for different preferences and accessibility needs.",
        text: [
          "The dark theme uses carefully adapted colors, not random replacements, while maintaining product identity, visual consistency, and color contrast requirements.",
        ],
        motion: "split",
        pictures: [
          picture(posLight, "Light theme"),
          picture(posDark, "Dark theme"),
        ],
      },
      {
        title: "Table Service",
        summary: "More than just ordering and paying.",
        text: [
          "We mapped out different dine-in scenarios and designed the workflow to cover reservations, joining tables, splitting tables, releasing tables, and bill splitting.",
        ],
        motion: "pulse",
        pictures: [
          picture(tablesDefault, "Table layout"),
          picture(tablesVacant, "Open a vacant table"),
          picture(tablesReserved, "Close a reserved table"),
        ],
      },
      {
        title: "Inventory Management",
        summary: "Know what you have, what it costs, and what you might lose.",
        text: [
          "Designed inventory flows around different products, units, costs, and resources to help prevent shortages and lost profit.",
        ],
        motion: "stock",
        pictures: [
          picture(inventoryList, "Inventory list"),
          picture(inventoryStatus, "Stock status meanings"),
          picture(inventoryDialog, "Edit item dialog"),
        ],
      },
    ],
  },
  {
    name: "Commercial websites",
    color: "#f7a3a0",
    overview: [
      "<b>Visual identity and accessibility are essential to a commercial website.</b> A strong brand should not only look good, but also reach and work for as many users as possible.",
      "It’s not just about creating an elegant design, but about making the entire experience <b>accessible, intuitive, and usable</b>.",
    ],
    highlights: [
      {
        title: "Software House",
        summary: "Turning a software house’s identity into a digital experience.",
        text: [
          "Designed and developed the website using <b>AstroWind</b>, with a focus on responsive layouts and a clean, professional interface.",
        ],
        motion: "split",
        pictures: [
          picture(softwareHouseLight, "Light"),
          picture(softwareHouseDark, "Dark"),
        ],
      },
      {
        title: "Healthcare Center",
        summary: "Making healthcare information accessible across languages.",
        text: [
          "Built the website with <b>Wix</b>, including <b>RTL</b> support to create a natural experience for Arabic users.",
        ],
        motion: "curtain",
        pictures: [
          picture(healthcareGreen, "Green palette"),
          picture(healthcareBlue, "Blue palette"),
        ],
      },
      {
        title: "Hospital",
        summary: "Designing for a different reading direction.",
        text: [
          "Created the <b>Figma design for an Arabic hospital website</b>, adapting layouts, components, and user flows for <b>RTL</b> while maintaining a consistent visual experience.",
        ],
        motion: "read",
        pictures: [
          picture(hospitalRtl, "Right to left"),
          picture(hospitalLtr, "Left to right"),
        ],
        hint: "Hospital design: swipe, drag or use the left and right arrow keys to change reading direction",
      },
    ],
  },
  {
    name: "Off-campus students",
    color: "#276490",
    dark: true,
    overview: [
      "A platform connecting college students, property owners, and property agencies. Students can discover properties near campus and find compatible roommates, while owners and agencies can promote and manage their rental listings.",
      "It now supports <b>20+ school sites</b> on a single <b>Wix platform</b> and continues to expand, so it needs <b>a scalable structure and design</b> that can grow with it.",
      "As a <b>Technical Support / Lead</b>, I take ownership of the <b>end-to-end development process</b>, from requirements gathering and UX/UI, workflow, and system structure design to implementation, testing, and maintenance. I’m also involved in <b>project management, client communication, problem solving, and decision-making</b>.",
    ],
    highlights: [
      {
        title: "One Site",
        summary: "One platform, multiple schools.",
        text: [
          "The structure needs to be carefully planned to stay <b>flexible and scalable</b>. We use dynamic pages instead of separate static pages, so every design and implementation decision needs to consider how different parts of the platform connect. This also includes <b>flexible color themes</b> for each school while keeping the shared structure consistent.",
        ],
        motion: "grow",
        pictures: [
          picture(oneSite, "One site, many campuses, shared dynamic pages"),
        ],
      },
      {
        title: "Microsite",
        summary: "Giving each property company its own identity.",
        text: [
          "Property companies and agencies can have their own microsite to showcase their <b>brand and property listings</b>. The experience needs to work beyond the final presentation: the <b>submission and management process</b> also has to be simple and well structured.",
        ],
        motion: "up",
        pictures: [
          picture(micrositeBanner, "Company banner"),
          picture(micrositeVideo, "Introduction and video"),
          picture(micrositeListings, "Property listings"),
        ],
        hint: "Microsite pages: swipe, drag or use the up and down arrow keys to change the picture",
      },
      {
        title: "Status Tracking",
        summary: "A purchase doesn’t end with payment.",
        text: [
          "A successful purchase needs to trigger the right actions, such as <b>publishing a listing or microsite</b>, while unsubscribing should automatically reverse them. Since one user can own multiple listings, I designed the <b>user and data workflows</b> to connect each subscription to the right listing and keep its status in sync.",
        ],
        motion: "dive",
        pictures: [
          picture(paymentUserFlow, "What the user sees"),
          picture(paymentDataFlow, "What happens behind it"),
        ],
        hint: "Status Tracking: click or press Enter to zoom between the user flow and the data flow",
      },
    ],
  },
  {
    name: "Take Care — Hospital Care Guide",
    color: "#d9c4ea",
    graduation: true,
    video: "https://www.youtube.com/watch?v=c0tEsXE78jM",
    overview: [
      "A web application designed to support hospital care guide services, connecting patients with care guides who assist them during hospital visits.",
      "Built with <b>React and TypeScript</b>, with <b>GraphQL</b> used for data communication. This platform is currently inactive.",
    ],
    highlights: [
      {
        title: "Four user groups",
        summary: "A simple and intuitive healthcare guide.",
        text: [],
        motion: "group",
        pictures: [
          picture(
            takeCarePatients,
            "Patients",
            "People who need hospital services and may need some help while navigating their visit, especially older adults.",
          ),
          picture(
            takeCareGuides,
            "Guides",
            "People who assist and guide patients throughout their hospital visit, while keeping patient carers updated on their status when they cannot be there in person.",
          ),
          picture(
            takeCareMonitors,
            "Monitors",
            "Patients’ carers who want to follow their loved one’s hospital journey and stay updated on their progress when they cannot be there in person.",
          ),
          picture(
            takeCareAdmins,
            "Admins",
            "People who manage the platform, approve Guides and Monitors, and oversee the service to keep everything running smoothly.",
          ),
        ],
      },
      {
        title: "My responsibilities",
        summary: "UX/UI design for the entire platform.",
        text: [
          "I covered the needs and user flows of <b>all user groups</b>: understanding requirements, designing the overall experience and interfaces, and <b>developing responsive interfaces</b> with React.",
          "Our team was 1st runner-up in the HUAWEI CLOUD Developer Contest for student groups in 2021.",
        ],
        motion: "still",
        pictures: [
          picture(huaweiContest, "HUAWEI CLOUD Developer Contest 2021"),
        ],
      },
    ],
  },
];
