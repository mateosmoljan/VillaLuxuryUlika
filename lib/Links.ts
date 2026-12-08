type LinksData = {
  path: string;
  titles?: string;
  button?: string;
};

type DataObject = {
  NavData: LinksData[];
};

import { useLivePack } from "@/lib/content/useLivePack";
import enData from "@/messages/en.json";
import deData from "@/messages/de.json";
import hrData from "@/messages/hr.json";
import itData from "@/messages/it.json";

const linksData: LinksData[] = [
  { path: "/villa-luxury-ulika" },
  { path: "/pricelist" },
  { path: "/photogallery" },
  { path: "/surroundings" },
  // { path: "/events" },
  { path: "/contact" },

  // Define other image data similarly
];

const replaceTitle = (data: LinksData[], titles: string[], button: string) => {
  return data.map((link, index) => ({
    ...link,
    titles: titles[index],
    button: button,
  }));
};

// Define the data object
export const NavigationLinksEn: DataObject = {
  NavData: replaceTitle(
    linksData,
    enData.Navigation.navlinks,
    enData.Navigation.navLinksButton
  ),
};

// You can also define a separate object for German translations if needed
export const NavigationLinksDE: DataObject = {
  NavData: replaceTitle(
    linksData,
    deData.Navigation.navlinks,
    deData.Navigation.navLinksButton
  ),
};

export const NavigationLinksHR: DataObject = {
  NavData: replaceTitle(
    linksData,
    hrData.Navigation.navlinks,
    hrData.Navigation.navLinksButton
  ),
};

export const NavigationLinksIT: DataObject = {
  NavData: replaceTitle(
    linksData,
    itData.Navigation.navlinks,
    itData.Navigation.navLinksButton
  ),
};

export function getNavigationLinks(language?: string): DataObject {
  const pack = useLivePack(language);
  return { NavData: replaceTitle(linksData, pack.Navigation.navlinks, pack.Navigation.navLinksButton) };
}
