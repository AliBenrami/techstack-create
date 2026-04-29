import { CATEGORY_ORDER, MODE_MAP, type ProjectModeId } from "@/lib/stack-data";

type StackSvgTechnology = {
  id: string;
  name: string;
  category: string;
  icon: {
    hex: string;
    path: string;
  };
};

type BuildStackSvgArgs = {
  mode: ProjectModeId;
  technologies: StackSvgTechnology[];
};

const WIDTH = 880;
const COLUMN_WIDTH = WIDTH - 120;
const SVG_NS = "http://www.w3.org/2000/svg";

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const buildChip = (technology: StackSvgTechnology, x: number, y: number) => {
  const width = Math.max(132, 88 + technology.name.length * 7.1);

  return {
    width,
    markup: `
      <g transform="translate(${x} ${y})">
        <rect width="${width}" height="48" rx="16" fill="#ffffff" stroke="#d4d4d8"/>
        <rect x="12" y="10" width="28" height="28" rx="10" fill="#111111"/>
        <svg x="18" y="16" width="16" height="16" viewBox="0 0 24 24" fill="#ffffff" xmlns="${SVG_NS}">
          <path d="${technology.icon.path}" />
        </svg>
        <text x="50" y="29" fill="#111111" font-family="Arial, sans-serif" font-size="14" font-weight="700">
          ${escapeXml(technology.name)}
        </text>
      </g>
    `,
  };
};

export const buildStackSvg = ({ mode, technologies }: BuildStackSvgArgs) => {
  const grouped = CATEGORY_ORDER.map((category) => ({
    ...category,
    selected: technologies.filter((technology) => technology.category === category.id),
  })).filter((category) => category.selected.length > 0);

  let cursorY = 138;
  const sections: string[] = [];

  for (const category of grouped) {
    let chipX = 72;
    let chipY = cursorY + 42;

    const chips = category.selected.map((technology) => {
      const chip = buildChip(technology, chipX, chipY);

      if (chipX + chip.width > COLUMN_WIDTH) {
        chipX = 72;
        chipY += 60;
      }

      const nextChip = buildChip(technology, chipX, chipY);
      chipX += nextChip.width + 12;
      return nextChip.markup;
    });

    const sectionHeight = chipY - cursorY + 76;

    sections.push(`
      <g>
        <rect x="40" y="${cursorY}" width="${WIDTH - 80}" height="${sectionHeight}" rx="28" fill="#fafafa" stroke="#d4d4d8"/>
        <text x="72" y="${cursorY + 34}" fill="#71717a" font-family="Arial, sans-serif" font-size="12" letter-spacing="2.4" font-weight="700">
          ${escapeXml(category.name.toUpperCase())}
        </text>
        ${chips.join("")}
      </g>
    `);

    cursorY += sectionHeight + 16;
  }

  const height = cursorY + 48;

  return `
    <svg viewBox="0 0 ${WIDTH} ${height}" width="100%" height="100%" xmlns="${SVG_NS}" role="img" aria-labelledby="stack-atlas-title stack-atlas-desc">
      <title id="stack-atlas-title">${escapeXml(MODE_MAP[mode].name)}</title>
      <desc id="stack-atlas-desc">A generated technology stack graphic with grouped application layers.</desc>
      <rect width="${WIDTH}" height="${height}" rx="36" fill="#ffffff" stroke="#d4d4d8"/>
      <text x="56" y="72" fill="#71717a" font-family="Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3.2">
        STACK ATLAS
      </text>
      <text x="56" y="112" fill="#111111" font-family="Arial, sans-serif" font-size="40" font-weight="700">
        ${escapeXml(MODE_MAP[mode].name)}
      </text>
      ${sections.join("")}
    </svg>
  `;
};
