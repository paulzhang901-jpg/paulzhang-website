export const CHAPTER_COUNTS = {1:51,2:25,3:36,4:54,5:47,6:71,7:53,8:59,9:41,10:42,11:57,12:50,13:38,14:31,15:27,16:33,17:26,18:40,19:42,20:31,21:25};
export const isLessonId = id => /^JOHN-(0[1-9]|1[0-9]|2[01])-\d{2}$/.test(id ?? '');
export const levelId = (chapter, verse) => `JOHN-${String(chapter).padStart(2,'0')}-${String(verse).padStart(2,'0')}`;
