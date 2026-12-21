// Satori has no Hangul glyphs: fetch a Noto Sans KR subset with only the characters we draw.
export async function loadFont(text: string, weight: number): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(cssUrl)).text();
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error("font subset not found");
  return (await fetch(src)).arrayBuffer();
}
