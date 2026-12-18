/** The module's name, shown in the header slot next to the logo (brand guide §4). */
export const APP_NAME = "Second Look";
/** The product family. Tab titles read `Page name · GR OS`. */
export const PRODUCT_NAME = "GR OS";
export const APP_DESCRIPTION =
  "Grow Rwanda's QA workspace: everything we deliver gets a second look from someone other than its author.";
export const THEME_COLOR = "#0c323f";

/** The API's origin. Every route the app uses sits under /api/v1. */
export const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);
