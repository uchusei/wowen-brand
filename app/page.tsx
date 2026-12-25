import type { Metadata } from "next";
import { siteName } from "@/lib/site";
import IntroductionRoute, { metadata as introductionMetadata } from "./introduction/page";

/** The start page is the Introduction, so its canonical address stays /introduction/. */
export const metadata: Metadata = {
  ...introductionMetadata,
  title: { absolute: siteName },
};

export default IntroductionRoute;
