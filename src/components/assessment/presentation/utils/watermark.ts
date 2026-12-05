export const getWatermarkSvg = (
  spacing: number,
  size: number,
  opacity: number,
  text: string,
  dark: boolean,
) => {
  const cleanText = text.trim();
  let textElements = "";
  const saffron = dark ? "#FFA057" : "#FF671F";
  const green = dark ? "#22C55E" : "#046A38";
  const effectiveOpacity =
    opacity > 0 ? Math.max(opacity, dark ? 0.27 : 0.23) : 0;

  if (cleanText.toUpperCase() === "DESHEXAM") {
    textElements = `<tspan fill="${saffron}" fill-opacity="${effectiveOpacity}">DESH</tspan><tspan dx="4" fill="${green}" fill-opacity="${effectiveOpacity}">EXAM</tspan>`;
  } else if (cleanText.toUpperCase() === "DESH EXAM") {
    textElements = `<tspan fill="${saffron}" fill-opacity="${effectiveOpacity}">DESH</tspan><tspan dx="4" fill="${green}" fill-opacity="${effectiveOpacity}">EXAM</tspan>`;
  } else {
    const words = cleanText.split(/\s+/);
    if (words.length >= 2) {
      textElements = `<tspan fill="${saffron}" fill-opacity="${effectiveOpacity}">${words[0]} </tspan><tspan fill="${green}" fill-opacity="${effectiveOpacity}">${words.slice(1).join(" ")}</tspan>`;
    } else {
      textElements = `<tspan fill="${saffron}" fill-opacity="${effectiveOpacity}">${cleanText}</tspan>`;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${spacing}" height="${spacing}"><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="${size}" font-family="sans-serif" font-weight="900" transform="rotate(-35 ${spacing / 2} ${spacing / 2})">${textElements}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

