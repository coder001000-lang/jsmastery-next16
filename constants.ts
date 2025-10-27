export type EventItem = {
    title: string;
    image: string;
    slug: string;
    location: string;
    date: string;
    time: string;
};

export const events: EventItem[] = [
  {
    title: "React Summit 2025",
    image: "/images/event1.png",
    slug: "react-summit-2025",
    location: "Amsterdam, Netherlands",
    date: "2025-11-10",
    time: "09:00 AM"
  },
  {
    title: "JSConf EU 2025",
    image: "/images/event2.png",
    slug: "jsconf-eu-2025",
    location: "Berlin, Germany",
    date: "2025-11-17",
    time: "10:00 AM"
  },
  {
    title: "Vue.js Global Summit",
    image: "/images/event3.png",
    slug: "vue-global-summit-2025",
    location: "Online",
    date: "2025-12-05",
    time: "11:00 AM"
  }
];