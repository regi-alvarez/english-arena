// Node 24. Regenerate the VALUES rows for a new migration when the curriculum changes.
import { lessons } from "../src/content.ts";
const escape = (s) => "'" + s.replaceAll("'", "''") + "'";
console.log(
  lessons
    .flatMap((u) =>
      [...u.pairs, [u.prompt, u.answer]].map(
        ([en, es], i) =>
          "(" + u.id + "," + i + "," + escape(en) + "," + escape(es) + ")",
      ),
    )
    .join(",\n") + ";",
);
