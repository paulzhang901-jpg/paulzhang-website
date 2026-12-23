import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

test("the existing church introduction publishes bilingual membership guidance and primary-source links", () => {
  const page = fs.readFileSync("src/components/content/church-introduction-page.tsx", "utf8");
  assert.match(page, /<ChurchMembershipSection locale=\{locale\}/);
  const resource = fs.readFileSync("src/components/content/church-membership-section.tsx", "utf8");
  for (const label of ["会员资格与盟约", "Membership Requirements and Covenant", "¶150–160", "2019", "2023", "张爱春", "张崇助", "2024", "fmcusa.org/wp-content/uploads/2023-Book-of-Discipline-Interactive-PDF-FINAL.pdf#page=26", "freemethodistbooks.com/product/you-are-the-church-covenant-membership-in-the-free-methodist-church"]) {
    assert.ok(resource.includes(label), label);
  }
  assert.match(resource, /id="membership"/);
  assert.match(resource, /locale === "zh-CN"/);
  assert.match(resource, /\/en\/community\/church#membership/);
  assert.match(resource, /\/community\/church#membership/);
  assert.doesNotMatch(resource, /\/ebooks\/.*membership.*\.pdf/);
});
