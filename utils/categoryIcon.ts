import { IconType } from "react-icons";
import {
  FiBattery,
  FiCamera,
  FiHeadphones,
  FiHardDrive,
  FiMonitor,
  FiPrinter,
  FiShoppingBag,
  FiSmartphone,
  FiSpeaker,
  FiTablet,
  FiTv,
  FiWatch,
  FiWifi,
} from "react-icons/fi";
import { MdLaptop, MdOutlineKeyboard, MdSportsEsports, MdStorefront } from "react-icons/md";

/**
 * Picks an icon for a category by matching words in its name. Categories
 * themselves come from the database; this only decides how they look, and
 * any name it doesn't recognise gets a generic bag icon.
 */
const RULES: [RegExp, IconType][] = [
  [/^all$/i, MdStorefront],
  [/phone|mobile|smartphone/i, FiSmartphone],
  [/tablet|ipad/i, FiTablet],
  [/laptop|notebook|macbook/i, MdLaptop],
  [/desktop|computer|pc|monitor/i, FiMonitor],
  [/tv|television/i, FiTv],
  [/watch|wearable|band/i, FiWatch],
  [/audio|headphone|earphone|earbud|sound/i, FiHeadphones],
  [/speaker/i, FiSpeaker],
  [/camera|photo/i, FiCamera],
  [/gam|console|playstation|xbox/i, MdSportsEsports],
  [/power|charg|battery/i, FiBattery],
  [/storage|drive|ssd|memory|flash disk/i, FiHardDrive],
  [/network|router|wifi/i, FiWifi],
  [/print/i, FiPrinter],
  [/accessor|keyboard|mouse/i, MdOutlineKeyboard],
];

export function categoryIcon(name: string): IconType {
  for (const [re, icon] of RULES) {
    if (re.test(name)) return icon;
  }
  return FiShoppingBag;
}
