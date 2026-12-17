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

test("Bible Voyage covers both testaments and every prompt has local audio", () => {
  const html = fs.readFileSync("public/library/games/bible.html", "utf8");
  const script = html.split("<script>")[1].split("</script>")[0];
  const {data, clips, sets} = vm.runInNewContext(script.split("\nhome()")[0] + "\n({data,clips,sets})", {
    window: {addEventListener() {}}, document: {addEventListener() {}},
    localStorage: {getItem() {return null;}},
  });
  assert.equal(data.length, 100);
  assert.equal(new Set(data.slice(0,66).map(q=>q[0])).size, 66);
  assert.equal(sets[1][3].length, 39);
  assert.equal(sets[2][3].length, 27);
  assert.equal(Object.keys(clips).length, 444);
  for (const row of data) {
    const [book, passage, question, english, ...rest] = row;
    assert.match(passage, /^\d+:\d+/);
    assert.ok(question && row[7] && row[8]);
    const options = rest.slice(0,3).map(option=>option.split("/")[1]);
    assert.equal(new Set(options).size,3);
    for (const phrase of [book.slice(book.indexOf(" ")+1),english,...options]) {
      const path = clips[phrase];
      assert.match(path, /^\/library\/games\/bible-audio\/[0-9a-f]{20}\.mp3$/);
      assert.ok(fs.statSync("public"+path).size>1200);
    }
  }
  assert.doesNotMatch(html, /data:audio|\/Users\/|\/Volumes\/|\.docx|paul-ea-sky-v1/);
});
