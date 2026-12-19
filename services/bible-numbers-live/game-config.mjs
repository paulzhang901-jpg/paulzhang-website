export const catalog = {
  numbers:{zh:'圣经数字与真理知识大全',en:'Bible Numbers & Truth Quiz',solo:'/library/games/bible-numbers/'},
  bible:{zh:'圣经大冒险',en:'Bible Voyage',solo:'/library/games/bible'},
  ea:{zh:'云海税务探险',en:'Tax Adventure in the Clouds',solo:'/library/games/ea'},
  john:{zh:'圣经伴你学英语',en:'Bible English Adventure',solo:'/library/games/john/'}
};

export function questionsAudio(game, question) {
  if (game === 'numbers' && /^BN-\d{3}-[1-5]$/.test(question?.id)) {
    return '/library/games/bible-numbers/audio/'+question.id+'-q.mp3';
  }
  if (game === 'bible' && /^\/library\/games\/bible-audio\/[\da-f]{20}\.mp3$/.test(question?.audioPath)) {
    return question.audioPath;
  }
  return null;
}
