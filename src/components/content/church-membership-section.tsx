import type {ContentLanguage} from "@/types/content";

const discipline = "https://fmcusa.org/wp-content/uploads/2023-Book-of-Discipline-Interactive-PDF-FINAL.pdf#page=26";
const booklet = "https://freemethodistbooks.com/product/you-are-the-church-covenant-membership-in-the-free-methodist-church";

const text = {
  "zh-CN": {
    title: "会员资格与盟约",
    intro: "加入教会不只是登记一个名字，而是以信心回应基督、委身于教会、与弟兄姊妹一同成长和服事。以下为循理会正式会员规定的学习摘要，并非教规全文。欢迎与牧师交流入会及门徒训练的下一步。",
    sections: [
      ["正式会员资格（¶151）", "接受基督教洗礼，见证个人重生，追求全然成圣；认同信仰条款、会员盟约、基督徒生活准则与教会治理；支持教会、参与团契和事工、荣耀神；经本地教会行政委员会批准，并公开宣告入会誓约。"],
      ["会员的权利与资格终止（¶152–153）", "会员可参与圣礼和教会礼仪，达到规定年龄后可以投票与担任适当职务，享有规定的审理及申诉权。自愿退出、加入其他宗派或秘密组织、按规定程序被开除或持续忽略教会关系，均可能导致会员资格终止；具体处理以教规为准。"],
      ["会员盟约（¶154–160）", "认耶稣基督为救主和生命的主，靠圣灵追求成圣。四方面的委身包括：敬拜神与操练灵修；圣洁生活、怜悯他人、公正诚信；尊重家庭、国家与教会，珍视婚姻、培育儿童、尽公民责任；维护教会合一、善用恩赐和资源、使人作主门徒。若有违背盟约的情况，教会应首先以爱心寻求挽回，再依教规处理。"],
    ],
    references: "原始资料与版本说明",
    original: "查阅2023年《循理会教规》英文原文（¶150–160）",
    handbook: "英文原著《You Are the Church: Covenant Membership in the Free Methodist Church》",
    note: "本地教会珍藏的2024年《循理会盟约会员手册》由张爱春教授翻译、张崇助牧师校对，其引用的是2019年教规。这里提供学习摘要与宗派原文链接；现行会员程序及具体条文请参阅2023年版教规及其正式修订。",
    switch: "English",
  },
  "en-US": {
    title: "Membership Requirements and Covenant",
    intro: "Church membership is a covenant commitment to Christ and a local congregation. This study overview introduces the denominational requirements; it is not the complete governing text. Please speak with the pastor about membership preparation and discipleship.",
    sections: [
      ["Full membership (¶151)", "Candidates are baptized Christians who testify to new life in Christ and pursue entire sanctification. They affirm the church’s beliefs, covenant, standards of conduct and governance; participate in congregational life and ministry; and receive local board approval before publicly affirming their vows."],
      ["Rights and ending membership (¶152–153)", "Members participate in church ordinances, vote or hold office when age-eligible, and have applicable hearing and appeal rights. Resignation, joining another denomination or secret order, expulsion through prescribed procedures, or persistent disengagement may end membership."],
      ["The covenant (¶154–160)", "Members trust Christ as Lord and Savior and rely on the Spirit to grow in holiness. Commitments encompass worship and devotional practices; personal integrity and compassionate care; honoring marriage and family, nurturing children and responsible citizenship; church unity, stewardship and disciple-making. Restoration through loving accountability precedes formal discipline."],
    ],
    references: "Sources and edition notes",
    original: "Read the official 2023 Book of Discipline (¶150–160)",
    handbook: "Original English membership handbook: You Are the Church",
    note: "Our congregation’s 2024 Chinese handbook was translated by Professor Zhang Aichun and reviewed by Rev. Paul Zhang. It refers to the 2019 discipline. For governing language and current procedures, consult the 2023 edition and any formally adopted amendments.",
    switch: "中文版",
  },
} as const;

export function ChurchMembershipSection({locale}: {locale: ContentLanguage}) {
  const c = text[locale];
  const other = locale === "zh-CN" ? "/en/community/church#membership" : "/community/church#membership";
  return <section id="membership" className="mt-12 scroll-mt-24 border-t pt-10" aria-labelledby="membership-heading">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h2 id="membership-heading" className="font-serif text-3xl">{c.title}</h2>
      <a href={other} className="inline-flex min-h-11 items-center rounded-md border px-4 font-medium hover:bg-muted">{c.switch}</a>
    </div>
    <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">{c.intro}</p>
    <div className="mt-6 grid gap-4">{c.sections.map(([heading, body]) => <article key={heading} className="rounded-lg border bg-surface p-5"><h3 className="font-serif text-xl">{heading}</h3><p className="mt-3 leading-7 text-muted-foreground">{body}</p></article>)}</div>
    <h3 className="mt-8 font-serif text-xl">{c.references}</h3>
    <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">{c.note}</p>
    <ul className="mt-4 space-y-3">
      <li><a className="font-medium text-primary underline underline-offset-4" href={discipline} target="_blank" rel="noreferrer">{c.original} ↗</a></li>
      <li><a className="font-medium text-primary underline underline-offset-4" href={booklet} target="_blank" rel="noreferrer">{c.handbook} ↗</a></li>
    </ul>
  </section>;
}
