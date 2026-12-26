/** নিরাপদ image src — খালি/undefined/null হলে fallback দেয় */
export const safeSrc = (src?: unknown): string => {
  if (typeof src === "string" && src.trim() !== "") return src;
  return "/avatar.png";
};

/** ছবি আছে কিনা চেক — conditional render-এর জন্য */
export const hasImage = (src?: unknown): boolean =>
  typeof src === "string" && src.trim() !== "";