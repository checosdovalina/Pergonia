import { build } from "esbuild";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const dir = await mkdtemp(join(tmpdir(), "pergonia-letterhead-"));
try {
  const outfile = join(dir, "letterhead.mjs");
  await build({
    entryPoints: ["client/src/lib/pergonia-letterhead-pdf.ts"],
    bundle: true, platform: "browser", format: "esm", outfile,
    plugins: [{
      name: "test-logo",
      setup(b) {
        b.onResolve({ filter: /^@assets\// }, () => ({ path: "logo", namespace: "test-logo" }));
        b.onLoad({ filter: /.*/, namespace: "test-logo" }, () => ({ contents: 'export default "";', loader: "js" }));
      },
    }],
  });
  const { buildStandaloneWarrantyPDF } = await import(pathToFileURL(outfile));
  for (const [name, warranty, payment] of [
    ["payment", "", "PAYMENT_ONLY_TEXT\nSecond payment paragraph"],
    ["warranty", "WARRANTY_ONLY_TEXT", ""],
    ["both", "WARRANTY_ONLY_TEXT", "PAYMENT_ONLY_TEXT"],
  ]) {
    const pdf = await buildStandaloneWarrantyPDF({
      title: "Test document", clientName: "Test client", date: "2026-12-10",
      warrantyTerms: warranty, paymentTerms: payment,
    });
    const file = join(dir, `${name}.pdf`);
    await writeFile(file, Buffer.from(pdf.output("arraybuffer")));
    const text = execFileSync("pdftotext", [file, "-"], { encoding: "utf8" });
    assert.equal(text.includes("PAYMENT_ONLY_TEXT"), Boolean(payment), `${name}: independent payment text`);
    assert.equal(text.includes("WARRANTY_ONLY_TEXT"), Boolean(warranty), `${name}: independent warranty text`);
    assert.ok(text.includes("PERGONIA"), `${name}: letterhead`);
    assert.ok(text.includes("ACEPTACIÓN DEL CLIENTE"), `${name}: signature block`);
  }
  const long = await buildStandaloneWarrantyPDF({
    title: "Long payment conditions", clientName: "Test client",
    paymentTerms: Array.from({ length: 150 }, (_, i) => `Payment condition number ${i + 1}`).join("\n"),
  });
  assert.ok(long.getNumberOfPages() > 2, "Long text paginates");
  const file = join(dir, "long.pdf");
  await writeFile(file, Buffer.from(long.output("arraybuffer")));
  assert.ok(execFileSync("pdftotext", [file, "-"], { encoding: "utf8" }).includes("Payment condition number 150"), "Last paragraph retained");
  console.log("PASS: payment-only, warranty-only, combined documents, signatures and multipage output");
} finally {
  await rm(dir, { recursive: true, force: true });
}
