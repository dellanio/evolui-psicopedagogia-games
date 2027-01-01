import { browser, errors } from "./test-lab.mjs";
import { atlas } from "../src/atlas/catalog.mjs";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const page = await browser.newPage({
  hasTouch: true,
  viewport: { width: 900, height: 900 },
});
const q = (s) => page.locator(s);
page.setDefaultTimeout(14000);
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e);
});
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
await page.context().setOffline(true);
try {
  await page.goto(pathToFileURL(resolve("dist/Evolui-Atlas.html")).href);
  for (const { id } of atlas) {
    if (process.env.ONLY && !process.env.ONLY.split(",").includes(id)) continue;
    while (!(await q('[data-game="'+id+'"]').count())) {
      assert(await q('#ad-next').isEnabled(),id);
      await q('#ad-next').tap();
    }
    await q('[data-game="' + id + '"]').tap();
    for (const level of process.env.FIRST ? [1] : [1, 2, 3]) {
      await page.setViewportSize({
        width: [900, 390, 320][level - 1],
        height: 900,
      });
      await q('[data-level="' + level + '"]').tap();
      await q(".atlas-board[aria-busy=false]").waitFor();
      const pilot = ["ninhos", "tatu", "quitanda"].includes(id);
      const canvas = q(
        pilot
          ? ".ct-3d canvas"
          : 'canvas[data-volume="' + id + '"][data-ready="true"]',
      );
      await canvas.waitFor();
      assert(
        await q("dialog").evaluate(
          (el) => el.scrollWidth <= el.clientWidth + 1,
        ),
        id,
      );
      const painted = await canvas.evaluate(
        (c) =>
          c.getContext("webgl2") &&
          !c.getContext("webgl2").isContextLost() &&
          c.width > 0,
      );
      assert(painted, id);
      if (!pilot) {
        assert(await q("[data-model]").count(), id);
        await q("[data-act=hint]").tap();
        await canvas.waitFor();
      }
      if (process.env.SHOTS)
        await q("dialog").screenshot({
          path: "/tmp/vol-" + id + level + ".png",
        });
      if (!pilot && level === 1) {
        await q("[data-act=pause]").tap();
        await q("[data-act=resume]").tap();
        await canvas.waitFor();
        if (id === "correio") {
          const choice = q(".ct-choice").first();
          await choice.tap();
          await canvas.waitFor();
          await canvas.evaluate((c) =>
            c
              .getContext("webgl2")
              .getExtension("WEBGL_lose_context")
              .loseContext(),
          );
          await q("canvas[data-volume]").waitFor({ state: "detached" });
          assert.equal(await q("[data-model]").count(), 0);
          assert.equal(await choice.getAttribute("aria-pressed"), "true");
          await q(".ct-primary").tap();
          await q(".ct-note.ct-shown").waitFor();
        }
      }
      console.log(id, level);
    }
    await q("[data-act=back]").tap();
    await q("dialog").waitFor({ state: "detached" });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
