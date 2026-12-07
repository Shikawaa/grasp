import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales } from "@/lib/i18n/config";

const size = { width: 1200, height: 630 };

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

function readToken(source: string, name: string) {
  const value = source.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, "m"))?.[1];
  if (!value) throw new Error(`Missing Open Graph design token: ${name}`);
  return value;
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });

  const { brand, metadata } = getDictionary(locale);
  const [tokens, logo, font] = await Promise.all([
    readFile(join(process.cwd(), "styles/tokens.css"), "utf8"),
    readFile(join(process.cwd(), "public/brand/grasp-logo.svg"), "utf8"),
    readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf")),
  ]);
  const rootSize = Number.parseFloat(readToken(tokens, "--font-root"));
  const rem = (name: string) => Number.parseFloat(readToken(tokens, name)) * rootSize;
  const logoHeight = rem("--logo-height") * 4;
  const logoWidth = logoHeight * (8081.270 / 1602.500);
  const standaloneLogo = logo.replace(/var\((--[a-z-]+),[^)]+\)/g, (_, name: string) => readToken(tokens, name));

  return new ImageResponse(
    (
      <div style={{
        alignItems: "center",
        backgroundColor: readToken(tokens, "--paper"),
        color: readToken(tokens, "--ink"),
        display: "flex",
        flexDirection: "column",
        fontFamily: "Geist",
        fontSize: rem("--font-title-desktop") * 2,
        gap: rem("--space-12"),
        height: "100%",
        justifyContent: "center",
        padding: rem("--space-16") * 2,
        textAlign: "center",
        width: "100%",
      }}>
        <img
          alt={brand}
          height={logoHeight}
          src={`data:image/svg+xml;base64,${Buffer.from(standaloneLogo).toString("base64")}`}
          width={logoWidth}
        />
        <div>{metadata.description}</div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Geist", data: font, weight: 400 }],
      headers: { "Cache-Control": "public, max-age=0, must-revalidate" },
    },
  );
}
