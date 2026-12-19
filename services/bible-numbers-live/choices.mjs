import labels from './choice-zh.generated.mjs';

export function optionZh(en) {
  return Object.hasOwn(labels, en) ? labels[en] : '';
}

export function createBilingualChoice(document, en, index, chineseLabel = optionZh(en)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.index = String(index);
  const letter = document.createElement('span');
  letter.className = 'choice-letter';
  letter.textContent = 'ABCD'[index];

  const copy = document.createElement('span');
  copy.className = 'choice-copy';
  const english = document.createElement('span');
  english.lang = 'en';
  english.textContent = en;
  copy.append(english);
  const zh = chineseLabel;
  if (zh) {
    const chinese = document.createElement('span');
    chinese.lang = 'zh-Hans';
    chinese.textContent = zh;
    copy.append(chinese);
  }
  button.append(letter, copy);
  return button;
}
