export type SocialPostFormat = {
  id: string;
  label: string;
  use: string;
  width: number;
  height: number;
  /** Space between the edge and the content. */
  margin: number;
  /** Space above and below the content, where it is larger than the margin because an app covers the picture. */
  inset?: number;
  markWidth: number;
  headlineSize: number;
  labelSize: number;
  /** A cover is low and wide, and a profile picture lies on top of its left side. */
  isCover?: boolean;
};

export const socialPostFormats: readonly SocialPostFormat[] = [
  { id: "square", label: "Square", use: "Image posts and carousels in any feed, LinkedIn included", width: 1080, height: 1080, margin: 72, markWidth: 112, headlineSize: 112, labelSize: 28 },
  { id: "portrait", label: "Portrait", use: "The most space in a feed on a phone, and LinkedIn documents", width: 1080, height: 1350, margin: 72, markWidth: 112, headlineSize: 120, labelSize: 30 },
  { id: "vertical", label: "Vertical", use: "Full-screen stories and covers for vertical video", width: 1080, height: 1920, margin: 72, inset: 250, markWidth: 120, headlineSize: 128, labelSize: 32 },
  { id: "landscape", label: "Landscape", use: "Link previews and image posts on LinkedIn", width: 1200, height: 627, margin: 56, markWidth: 88, headlineSize: 80, labelSize: 21 },
  { id: "widescreen", label: "Widescreen", use: "Video covers, presentations, and event pages", width: 1920, height: 1080, margin: 96, markWidth: 152, headlineSize: 144, labelSize: 34 },
  { id: "profile-cover", label: "Profile cover", use: "The background of a personal LinkedIn profile", width: 1584, height: 396, margin: 56, markWidth: 104, headlineSize: 72, labelSize: 21, isCover: true },
  { id: "page-cover", label: "Page cover", use: "The top of a LinkedIn company page", width: 1128, height: 191, margin: 32, markWidth: 64, headlineSize: 40, labelSize: 13, isCover: true },
];
