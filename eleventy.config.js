import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

export default function (eleventyConfig) {
  // Shrink every <img> at build time: resized WebP + JPEG copies, lazy-loaded.
  // Originals in src/assets stay untouched — just drop full-size photos in and build.
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp", "jpeg"],
    widths: [480, 960],
    defaultAttributes: {
      loading: "lazy",
      decoding: "async",
      sizes: "(max-width: 720px) 100vw, 480px"
    }
  });

  // Current year for the footer, computed at build time
  eleventyConfig.addGlobalData("year", () => new Date().getFullYear());

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
}

export const config = {
  dir: {
    input: "src",
    output: "_site",
    includes: "_includes"
  },
  templateFormats: ["njk", "md"],
  markdownTemplateEngine: "njk"
};
