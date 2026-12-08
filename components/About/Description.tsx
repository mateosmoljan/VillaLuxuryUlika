"use client";
import { getAboutData } from "@/lib/About";
import { useLocale, useMessages } from "next-intl";
import { useState } from "react";
import Markdown from "react-markdown";

function Description() {
  const localeActive = useLocale();
  const extras = (useMessages() as any).HostExtras;
  const AboutData = getAboutData(localeActive);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  const displayText = isExpanded
    ? AboutData.des
    : `${AboutData.des.slice(0, 280)}${
        AboutData.des.length > 280 ? "..." : ""
      }`;
  return (
    <div>
      <Markdown>{displayText}</Markdown>
      <div className="w-full flex justify-end">
        <span
          onClick={handleToggle}
          className="underline text-black cursor-pointer"
        >
          {isExpanded ? extras.read_less : extras.read_more}
        </span>
      </div>
    </div>
  );
}

export default Description;
