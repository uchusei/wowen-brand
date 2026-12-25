/** The approved slogans and their artwork. */
export const slogans = [
  {
    id: "weaving-the-web",
    text: "Weaving the web.",
    description: "The primary digital expression. Use it when WOWEN’s role is to connect systems, people, and ideas.",
    file: "WOWEN-weaving-the-web.svg",
  },
  {
    id: "stitch-and-bitch",
    text: "Stitch and bitch.",
    description: "The outspoken expression. Reserve it for informal culture, editorial moments, and contexts where its tone is intentional.",
    file: "WOWEN-stitch-and-bitch.svg",
  },
  {
    id: "stitch-together",
    text: "At WOWEN, we stitch together.",
    description: "The explanatory expression. Use it when the message needs to state collaboration and connection directly.",
    file: "WOWEN-stitch.svg",
  },
] as const;

export type SloganId = (typeof slogans)[number]["id"];
