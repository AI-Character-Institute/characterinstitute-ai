import { existsSync } from "node:fs";
import path from "node:path";

/** Whether a portrait has been added for this person yet. Checked when the site is built. */
export const hasPhoto = (slug: string) => existsSync(path.join(process.cwd(), "public", "team", `${slug}.webp`));
