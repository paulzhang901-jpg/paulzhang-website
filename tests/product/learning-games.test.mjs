import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("EA games use complete practice data and same-origin audio without private course notes", () => {
  const root = "public/library/games/";
  const html = fs.readFileSync(root + "ea.html", "utf8");
  const script = fs.readFileSync(root + "course.js", "utf8");
  const {C, A} = vm.runInNewContext(script + "\n({C,A})");
  assert.equal(C.length, 32);
  for (const chapter of C) {
    assert.equal(chapter[4].length, 30);
    assert.equal(chapter[5].length, 18);
    for (const word of chapter[4]) {
      const clips = [word[0],word[3],word[4]].filter(t => Object.hasOwn(A,t));
      assert.ok(clips.length === 3 || clips.length === 0);
    }
    for (const q of chapter[5]) assert.ok([0,1,2,3].includes(q[5]) && q[6]);
  }
  assert.ok(A["A person or entity with tax responsibilities."]);
  for (const path of Object.values(A)) {
    assert.match(path, /^\/library\/games\/audio\/[a-f0-9]{20}\.mp3$/);
    assert.ok(fs.statSync("public" + path).size > 900);
  }
  assert.doesNotMatch(html+script, /data:audio|\/Users\/|您的答案|__BOOKS__|印第安纳时间/);
  assert.match(html, /new Audio\(A\[t\]\)/);
});
