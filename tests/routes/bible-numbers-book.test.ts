import assert from "node:assert/strict";
import test from "node:test";
import {statSync,openSync,readSync,closeSync} from "node:fs";
import React from "react";
import {renderToReadableStream} from "react-dom/server";
import {BibleNumbersBookCard,bibleNumbersPdf} from "../../src/components/content/bible-numbers-book";

Object.assign(globalThis,{React});
test("Both ebook card locales download the same actual bilingual PDF",async()=>{
  assert.ok(statSync("public"+bibleNumbersPdf).size>4000000);
  const fd=openSync("public"+bibleNumbersPdf,"r");
  try {
    const magic=Buffer.alloc(5);readSync(fd,magic,0,5,0);assert.equal(magic.toString(),"%PDF-");
  } finally {closeSync(fd);}
  for(const locale of ["zh-CN","en-US"] as const){
    const card=React.createElement(BibleNumbersBookCard,{locale});
    const html=await new Response(await renderToReadableStream(card)).text();
    assert.ok(html.includes('href="'+bibleNumbersPdf+'"'));
    assert.ok(html.includes('download=""'));
  }
});
