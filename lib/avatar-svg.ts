import { circularPicture } from "./svg.ts";

export const avatarSize = 1200;

/** Takes a finished picture from flattenPortrait, with the background color in it. */
export function buildAvatarSvg(picture: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${avatarSize}" height="${avatarSize}" viewBox="0 0 ${avatarSize} ${avatarSize}" role="img" aria-label="WOWEN avatar">${circularPicture("avatar-clip", picture, 0, 0, avatarSize)}</svg>`;
}
