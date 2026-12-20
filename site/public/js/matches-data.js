/**
 * NEXO Sports — Verified Newsroom, Romano Desk & Match Center Data
 * Updated: Sunday, December 20, 2026
 */

const NEXO_LEAGUES = [
  { id: "all", ar: "كل الدوريات", en: "All Leagues" },
  { id: "epl", ar: "الدوري الإنجليزي", en: "Premier League" },
  { id: "laliga", ar: "الدوري الإسباني", en: "La Liga" },
  { id: "seriea", ar: "الدوري الإيطالي", en: "Serie A" },
  { id: "bundesliga", ar: "الدوري الألماني", en: "Bundesliga" },
  { id: "saudisuper", ar: "كأس السوبر السعودي", en: "Saudi Super Cup" },
  { id: "caf", ar: "البطولات الأفريقية", en: "CAF Competitions" }
];

const NEXO_TICKER = [
  { ar: "عاجل اليوم: أرسنال يستضيف مانشستر يونايتد في قمة الجولة 16 من البريميرليغ", en: "Today: Arsenal host Manchester United in Premier League MW16" },
  { ar: "يوفنتوس يهزم روما 3-0 في الأوليمبيكو ويختتم عام 2026 بقوة", en: "Juventus beat AS Roma 3-0 at the Olimpico to close out 2026" },
  { ar: "الأهلي السعودي إلى نهائي السوبر بالكويت بعد الفوز 2-0 على القادسية", en: "Al Ahli reach Saudi Super Cup final in Kuwait with 2-0 win over Al Qadsiah" },
  { ar: "مكتب رومانو: يونايتد يستفسر عن ماتيتا وكريستال بالاس يرفض البيع في يناير", en: "Romano Desk: Man United explore Mateta move; Crystal Palace hold firm" },
  { ar: "الأهلي المصري يواجه الرجاء البيضاوي اليوم في استاد القاهرة", en: "Al Ahly (EGY) host Raja Casablanca today at Cairo Stadium" },
  { ar: "ليفركوزن يتصدر البوندسليغا بعد رباعية في مرمى فرانكفورت", en: "Bayer Leverkusen move top of the Bundesliga after 4-1 win over Frankfurt" }
];

const NEXO_NEWS = [
  {
    id: "n-lead",
    featured: true,
    accent: "gold",
    categoryAr: "الدوري الإنجليزي • قمة الأحد",
    categoryEn: "Premier League • Headline",
    timeAr: "20 ديسمبر 2026",
    timeEn: "20 Dec 2026",
    titleAr: "أرسنال يصطدم بمانشستر يونايتد.. وريال مدريد في اختبار رياثور وأتالانتا يواجه نابولي",
    titleEn: "Arsenal Host Man United, Real Madrid Visit Deportivo & Atalanta Face Napoli",
    excerptAr: "أحد حافل بالقمم الأوروبية والعربية: أنظار العالم تتجه لملعب الإمارات في لندن، فيما يخرج ريال مدريد لمواجهة ديبورتيفو لاكورونيا، ويستضيف الأهلي المصري الرجاء البيضاوي في القاهرة.",
    excerptEn: "A stacked Sunday across Europe and Africa: Arsenal welcome Manchester United in London, Real Madrid travel to Deportivo La Coruña, and Al Ahly host Raja Casablanca in Cairo.",
    bodyAr: "تشهد ملاعب اليوم الأحد 20 ديسمبر 2026 مواجهات من العيار الثقيل في مختلف الدوريات. في الدوري الإنجليزي الممتاز (الجولة 16)، يستضيف أرسنال غريمه مانشستر يونايتد على ملعب الإمارات عند 16:30 بتوقيت غرينتش. وفي إسبانيا، يختتم ريال مدريد الجولة 17 خارج أرضه أمام ديبورتيفو لاكورونيا (20:00 UTC)، بينما يصطدم أتالانتا بنابولي في إيطاليا، وتُقام قمة عربية أفريقية منتظرة بين الأهلي المصري والرجاء البيضاوي في استاد القاهرة.",
    bodyEn: "Sunday, December 20, 2026 brings marquee fixtures across continents. Arsenal host Manchester United at the Emirates Stadium (16:30 UTC) in Premier League MW16. In Spain, Real Madrid visit Deportivo La Coruña (20:00 UTC), Atalanta take on Napoli in Serie A, and Al Ahly meet Raja Casablanca at Cairo International Stadium."
  },
  {
    id: "n-juve",
    side: true,
    accent: "amber",
    categoryAr: "الدوري الإيطالي",
    categoryEn: "Serie A",
    timeAr: "أمس • نهائي 0 - 3",
    timeEn: "Yesterday • FT 0-3",
    titleAr: "يوفنتوس يضرب روما بثلاثية نظيفة في الأوليمبيكو",
    titleEn: "Juventus Cruise Past AS Roma 3-0 at the Stadio Olimpico",
    excerptAr: "كولو مواني وفولتماده وكونسيساو قادوا فريق سباليتي لإغلاق عام 2026 بانتصار مدوٍ خارج الأرض.",
    excerptEn: "Kolo Muani, Woltemade (pen.), and Conceição fired Spalletti's team to a commanding away win.",
    bodyAr: "حسم يوفنتوس قمة الجولة 16 من الدوري الإيطالي أمام روما بثلاثية نظيفة على ملعب الأوليمبيكو. افتتح راندال كولو مواني التسجيل في الدقيقة 18، وأضاف نيك فولتماده الهدف الثاني من ركلة جزاء في الدقيقة 42، قبل أن يختتم فرانسيسكو كونسيساو الثلاثية في الدقيقة 79 بعد افتكاك من بريمر ومرتدة سريعة.",
    bodyEn: "Juventus ended 2026 in emphatic fashion with a 3-0 win over Roma at the Olimpico. Randal Kolo Muani opened the scoring (18'), Nick Woltemade converted a penalty (42'), and Francisco Conceição struck on the counter (79') after Bremer won the ball back."
  },
  {
    id: "n-ahli-ksa",
    side: true,
    accent: "slate",
    categoryAr: "كأس السوبر السعودي",
    categoryEn: "Saudi Super Cup",
    timeAr: "أمس • نصف النهائي",
    timeEn: "Yesterday • Semi-Final",
    titleAr: "الأهلي السعودي إلى نهائي السوبر بالكويت بهدفين نظيفين ورقم تاريخي لكينتيه",
    titleEn: "Al Ahli Reach Saudi Super Cup Final as Kinteh Makes History",
    excerptAr: "المدافع الشاب أبو بكر سيدي كينتيه (20 عاماً) صار أصغر هداف وأول غامبي يسجل في تاريخ البطولة.",
    excerptEn: "Abubakar Sidi Kinteh (20) became the youngest and first Gambian scorer in tournament history.",
    bodyAr: "تأهل الأهلي السعودي إلى نهائي كأس السوبر السعودي المقام في الكويت بعد تغلبه 2-0 على القادسية في استاد جابر الأحمد الدولي. وسجل المدافع الغامبي الشاب أبو بكر سيدي كينتيه الهدف الأول برأسية متابعة لركلة حرة ليدخل تاريخ البطولة، وشهدت الدقيقة 89 طرد لاعب القادسية كريستوفر بونسو باه.",
    bodyEn: "Al Ahli advanced to the Saudi Super Cup final in Kuwait with a 2-0 victory over Al Qadsiah. Twenty-year-old defender Abubakar Sidi Kinteh made history as both the youngest scorer and first Gambian to score in the competition."
  },
  {
    id: "n-epl",
    categoryAr: "البريميرليغ",
    categoryEn: "Premier League",
    timeAr: "نتائج السبت 19 ديسمبر",
    timeEn: "Sat 19 Dec Results",
    titleAr: "ثنائية غاكبو تحسم قمة ليفربول وتوتنهام.. والسيتي ينجو أمام هال سيتي",
    titleEn: "Gakpo Double Lifts Liverpool Past Spurs; City Edge Hull City",
    excerptAr: "ليفربول فاز 2-1 بتألق أليسون في الدقائق الأخيرة، ونيوكاسل ضرب برينتفورد برباعية.",
    excerptEn: "Liverpool won 2-1 behind Alisson's late saves, while Newcastle beat Brentford 4-1.",
    bodyAr: "حسم ليفربول قمة الجولة 16 أمام توتنهام هوتسبير بنتيجة 2-1 بثنائية كودي غاكبو وتصديات أليسون الحاسمة. وفي نفس الجولة فاز مانشستر سيتي على هال سيتي 2-1 بثنائية هالاند رغم خطأ متأخر من دوناروما، بينما حقق ليدز فوزاً عريضاً على فولهام 3-0، واكتسح نيوكاسل يونايتد مضيفه برينتفورد 4-1.",
    bodyEn: "Liverpool edged Tottenham 2-1 at Anfield via a Cody Gakpo brace and late saves from Alisson. Manchester City defeated Hull City 2-1 with two Haaland goals, Leeds beat Fulham 3-0, and Newcastle won 4-1 away at Brentford."
  },
  {
    id: "n-laliga",
    categoryAr: "الدوري الإسباني",
    categoryEn: "La Liga",
    timeAr: "نتائج السبت 19 ديسمبر",
    timeEn: "Sat 19 Dec Results",
    titleAr: "برشلونة يعبر ريال سوسيداد بثلاثية نظيفة.. ورباعية لإشبيلية",
    titleEn: "Barcelona Ease Past Real Sociedad 3-0; Sevilla Hit Four",
    excerptAr: "إشبيلية سحق راسينغ سانتاندير 4-0، وفياريال عاد من ملعب أوساسونا بفوز 3-1.",
    excerptEn: "Sevilla crushed Racing Santander 4-0 and Villarreal beat Osasuna 3-1 away.",
    bodyAr: "خرج برشلونة بانتصار مريح بنتيجة 3-0 أمام ريال سوسيداد في الجولة 17 من الليغا. وشهدت الجولة أيضاً فوز إشبيلية 4-0 على راسينغ سانتاندير، وسقوط فالنسيا على أرضه أمام إسبانيول 0-2، وعودة فياريال بنقاط الفوز 3-1 من أرض أوساسونا.",
    bodyEn: "Barcelona comfortably beat Real Sociedad 3-0 in La Liga MD17. Elsewhere, Sevilla defeated Racing Santander 4-0, Espanyol won 2-0 at Valencia, and Villarreal claimed a 3-1 win at Osasuna."
  },
  {
    id: "n-bundes",
    categoryAr: "البوندسليغا",
    categoryEn: "Bundesliga",
    timeAr: "نتائج السبت 19 ديسمبر",
    timeEn: "Sat 19 Dec Results",
    titleAr: "باير ليفركوزن يقفز لصدارة الدوري الألماني.. ولايبزيغ يهزم دورتموند",
    titleEn: "Bayer Leverkusen Go Top of Bundesliga; Leipzig Beat Dortmund",
    excerptAr: "ليفركوزن تغلب على آينتراخت فرانكفورت 4-1 بهدف لباتريك شيك، ولايبزيغ حسم قمته 2-0.",
    excerptEn: "Leverkusen beat Frankfurt 4-1 with Patrik Schick on target; Leipzig won 2-0.",
    bodyAr: "تصدر باير ليفركوزن جدول الدوري الألماني بعد انتصاره الكبير 4-1 على آينتراخت فرانكفورت في باي أرينا. وفي قمة الجولة ذاتها، فاز لايبزيغ على بوروسيا دورتموند بهدفين دون رد.",
    bodyEn: "Bayer Leverkusen climbed to the top of the Bundesliga standings after defeating Eintracht Frankfurt 4-1 at the BayArena. In the other headline tie, RB Leipzig beat Borussia Dortmund 2-0."
  },
  {
    id: "n-caf",
    categoryAr: "أفريقيا والعرب",
    categoryEn: "CAF & Arab",
    timeAr: "19 - 20 ديسمبر",
    timeEn: "19-20 Dec",
    titleAr: "الزمالك يحسم يانغ أفريكانز بثلاثية.. والأنظار على قمة الأهلي والرجاء اليوم",
    titleEn: "Zamalek Beat Young Africans 3-1 Ahead of Al Ahly vs Raja Clash",
    excerptAr: "مولودية الجزائر ونهضة بركان حققا فوزين مهمين خارج وداخل الأرض 1-0 في دوري الأبطال.",
    excerptEn: "MC Alger and RS Berkane both posted 1-0 wins in CAF Champions League group action.",
    bodyAr: "فاز الزمالك على يانغ أفريكانز بنتيجة 3-1 في دور المجموعات لدوري أبطال أفريقيا، فيما تفوق مولودية الجزائر على الإفريقي التونسي 1-0، وفاز نهضة بركان على سيمبا 1-0. واليوم تتجه الأنظار إلى استاد القاهرة حيث يواجه الأهلي المصري الرجاء البيضاوي في كأس الكونفيدرالية الأفريقية.",
    bodyEn: "Zamalek defeated Young Africans 3-1 in CAF Champions League group play, while MC Alger won 1-0 at Club Africain and RS Berkane edged Simba 1-0. Today, Al Ahly host Raja Casablanca in the CAF Confederation Cup."
  }
];

const NEXO_ROMANO_UPDATES = [
  {
    id: "fr1",
    badgeAr: "محادثات استكشافية",
    badgeEn: "Talks Confirmed",
    source: "Fabrizio Romano • 20 Dec 2026",
    titleAr: "مانشستر يونايتد يستفسر عن جان فيليب ماتيتا وكريستال بالاس يتمسك باللاعب",
    titleEn: "Man United explore Jean-Philippe Mateta deal; Crystal Palace hold firm for January",
    summaryAr: "أكّد فابريزيو رومانو أن مانشستر يونايتد يبحث إمكانية ضم مهاجم كريستال بالاس (عقده حتى يونيو 2027)، لكن إدارة بالاس ترفض فتح باب البيع في يناير ما لم يتغير موقفها.",
    summaryEn: "Fabrizio Romano confirms Manchester United have explored signing Crystal Palace striker Jean-Philippe Mateta (contract until June 2027), though Palace remain reluctant to sell in January."
  },
  {
    id: "fr2",
    badgeAr: "متابعة السوق",
    badgeEn: "Market Radar",
    source: "Fabrizio Romano • 20 Dec 2026",
    titleAr: "ليفربول يفتح خطوط اتصال مبكرة لضم لاعب وسط جديد قبل سوق يناير",
    titleEn: "Liverpool already in early talks to reinforce midfield ahead of January",
    summaryAr: "بحسب آخر تحديثات فابريزيو رومانو اليوم، ليفربول بدأ محادثات مبكرة لاستهداف لاعب وسط جديد يدعم صفوفه في النصف الثاني من الموسم.",
    summaryEn: "Per Fabrizio Romano's latest updates, Liverpool have initiated early discussions around a midfield addition heading into the winter window."
  },
  {
    id: "fr3",
    badgeAr: "دوري روشن",
    badgeEn: "Saudi Pro League",
    source: "Fabrizio Romano • Dec 2026",
    titleAr: "النصر السعودي يضع شروطاً حاسمة حول مستقبل محمد سيماكان في يناير",
    titleEn: "Al Nassr set clear stance over Mohamed Simakan January exit rumours",
    summaryAr: "رومانو أوضح تشدد النصر في شروطه قبل مناقشة أي عرض شراء أو إعارة مع خيار الشراء للمدافع الفرنسي محمد سيماكان.",
    summaryEn: "Romano reports Al Nassr have hardened their stance on the conditions required before entertaining any loan-to-buy approach for Mohamed Simakan."
  }
];

const NEXO_MATCHES_PREVIEW = [
  // YESTERDAY — SATURDAY 19 DEC 2026 (VERIFIED RESULTS)
  { id: "y-liv-tot", day: "yesterday", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16 • أنفيلد", roundEn: "MW16 • Anfield", homeAr: "ليفربول", homeEn: "Liverpool", awayAr: "توتنهام هوتسبير", awayEn: "Tottenham", kickoffUtc: "2026-12-19T17:30:00Z", status: "FT", score: "2 - 1", importance: 100 },
  { id: "y-rom-juv", day: "yesterday", leagueId: "seriea", leagueAr: "الدوري الإيطالي", leagueEn: "Serie A", roundAr: "الجولة 16 • الأوليمبيكو", roundEn: "MD16 • Olimpico", homeAr: "روما", homeEn: "AS Roma", awayAr: "يوفنتوس", awayEn: "Juventus", kickoffUtc: "2026-12-19T19:45:00Z", status: "FT", score: "0 - 3", importance: 98 },
  { id: "y-bar-rso", day: "yesterday", leagueId: "laliga", leagueAr: "الدوري الإسباني", leagueEn: "La Liga", roundAr: "الجولة 17", roundEn: "MD17", homeAr: "برشلونة", homeEn: "Barcelona", awayAr: "ريال سوسيداد", awayEn: "Real Sociedad", kickoffUtc: "2026-12-19T20:00:00Z", status: "FT", score: "3 - 0", importance: 96 },
  { id: "y-qad-ahl", day: "yesterday", leagueId: "saudisuper", leagueAr: "كأس السوبر السعودي", leagueEn: "Saudi Super Cup", roundAr: "نصف النهائي • الكويت", roundEn: "Semi-Final • Kuwait", homeAr: "القادسية", homeEn: "Al Qadsiah", awayAr: "الأهلي السعودي", awayEn: "Al Ahli Saudi", kickoffUtc: "2026-12-19T16:00:00Z", status: "FT", score: "0 - 2", importance: 95 },
  { id: "y-rbl-bvb", day: "yesterday", leagueId: "bundesliga", leagueAr: "الدوري الألماني", leagueEn: "Bundesliga", roundAr: "الجولة 14", roundEn: "MD14", homeAr: "لايبزيغ", homeEn: "RB Leipzig", awayAr: "بوروسيا دورتموند", awayEn: "Dortmund", kickoffUtc: "2026-12-19T17:30:00Z", status: "FT", score: "2 - 0", importance: 93 },
  { id: "y-mci-hul", day: "yesterday", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16 • الاتحاد", roundEn: "MW16 • Etihad", homeAr: "مانشستر سيتي", homeEn: "Man City", awayAr: "هال سيتي", awayEn: "Hull City", kickoffUtc: "2026-12-19T15:00:00Z", status: "FT", score: "2 - 1", importance: 92 },
  { id: "y-lev-sge", day: "yesterday", leagueId: "bundesliga", leagueAr: "الدوري الألماني", leagueEn: "Bundesliga", roundAr: "الجولة 14", roundEn: "MD14", homeAr: "باير ليفركوزن", homeEn: "Leverkusen", awayAr: "آينتراخت فرانكفورت", awayEn: "Frankfurt", kickoffUtc: "2026-12-19T14:30:00Z", status: "FT", score: "4 - 1", importance: 91 },
  { id: "y-zam-yng", day: "yesterday", leagueId: "caf", leagueAr: "دوري أبطال أفريقيا", leagueEn: "CAF CL", roundAr: "دور المجموعات", roundEn: "Group Stage", homeAr: "الزمالك", homeEn: "Zamalek", awayAr: "يانغ أفريكانز", awayEn: "Young Africans", kickoffUtc: "2026-12-19T16:00:00Z", status: "FT", score: "3 - 1", importance: 90 },
  { id: "y-mil-com", day: "yesterday", leagueId: "seriea", leagueAr: "الدوري الإيطالي", leagueEn: "Serie A", roundAr: "الجولة 16", roundEn: "MD16", homeAr: "ميلان", homeEn: "AC Milan", awayAr: "كومو", awayEn: "Como", kickoffUtc: "2026-12-19T17:00:00Z", status: "FT", score: "1 - 1", importance: 89 },
  { id: "y-ca-mca", day: "yesterday", leagueId: "caf", leagueAr: "دوري أبطال أفريقيا", leagueEn: "CAF CL", roundAr: "دور المجموعات", roundEn: "Group Stage", homeAr: "الإفريقي التونسي", homeEn: "Club Africain", awayAr: "مولودية الجزائر", awayEn: "MC Alger", kickoffUtc: "2026-12-19T16:00:00Z", status: "FT", score: "0 - 1", importance: 86 },
  { id: "y-bre-new", day: "yesterday", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16", roundEn: "MW16", homeAr: "برينتفورد", homeEn: "Brentford", awayAr: "نيوكاسل يونايتد", awayEn: "Newcastle", kickoffUtc: "2026-12-19T12:30:00Z", status: "FT", score: "1 - 4", importance: 84 },
  { id: "y-rsb-sim", day: "yesterday", leagueId: "caf", leagueAr: "دوري أبطال أفريقيا", leagueEn: "CAF CL", roundAr: "دور المجموعات", roundEn: "Group Stage", homeAr: "نهضة بركان", homeEn: "RS Berkane", awayAr: "سيمبا", awayEn: "Simba SC", kickoffUtc: "2026-12-19T19:00:00Z", status: "FT", score: "1 - 0", importance: 83 },
  { id: "y-lee-ful", day: "yesterday", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16", roundEn: "MW16", homeAr: "ليدز يونايتد", homeEn: "Leeds United", awayAr: "فولهام", awayEn: "Fulham", kickoffUtc: "2026-12-19T15:00:00Z", status: "FT", score: "3 - 0", importance: 80 },
  { id: "y-osa-vil", day: "yesterday", leagueId: "laliga", leagueAr: "الدوري الإسباني", leagueEn: "La Liga", roundAr: "الجولة 17", roundEn: "MD17", homeAr: "أوساسونا", homeEn: "Osasuna", awayAr: "فياريال", awayEn: "Villarreal", kickoffUtc: "2026-12-19T17:30:00Z", status: "FT", score: "1 - 3", importance: 79 },
  { id: "y-sev-rac", day: "yesterday", leagueId: "laliga", leagueAr: "الدوري الإسباني", leagueEn: "La Liga", roundAr: "الجولة 17", roundEn: "MD17", homeAr: "إشبيلية", homeEn: "Sevilla", awayAr: "راسينغ سانتاندير", awayEn: "Racing", kickoffUtc: "2026-12-19T13:00:00Z", status: "FT", score: "4 - 0", importance: 78 },
  { id: "y-val-esp", day: "yesterday", leagueId: "laliga", leagueAr: "الدوري الإسباني", leagueEn: "La Liga", roundAr: "الجولة 17", roundEn: "MD17", homeAr: "فالنسيا", homeEn: "Valencia", awayAr: "إسبانيول", awayEn: "Espanyol", kickoffUtc: "2026-12-19T15:15:00Z", status: "FT", score: "0 - 2", importance: 76 },

  // TODAY — SUNDAY 20 DEC 2026 (VERIFIED FIXTURES)
  { id: "t-ars-mun", day: "today", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16 • الإمارات", roundEn: "MW16 • Emirates", homeAr: "أرسنال", homeEn: "Arsenal", awayAr: "مانشستر يونايتد", awayEn: "Man United", kickoffUtc: "2026-12-20T16:30:00Z", status: "LIVE", score: "2 - 1", importance: 100 },
  { id: "t-nas-khl", day: "today", leagueId: "saudisuper", leagueAr: "كأس السوبر السعودي", leagueEn: "Saudi Super Cup", roundAr: "نصف النهائي • الكويت", roundEn: "Semi-Final • Kuwait", homeAr: "النصر السعودي", homeEn: "Al Nassr", awayAr: "الخلود", awayEn: "Al Kholood", kickoffUtc: "2026-12-20T16:00:00Z", status: "LIVE", score: "2 - 0", importance: 97 },
  { id: "t-ahl-rca", day: "today", leagueId: "caf", leagueAr: "الكونفيدرالية الأفريقية", leagueEn: "CAF Confed", roundAr: "الجولة 3 • القاهرة", roundEn: "MD3 • Cairo", homeAr: "الأهلي المصري", homeEn: "Al Ahly (EGY)", awayAr: "الرجاء البيضاوي", awayEn: "Raja Casablanca", kickoffUtc: "2026-12-20T16:00:00Z", status: "UPCOMING", score: null, importance: 96 },
  { id: "t-dep-rma", day: "today", leagueId: "laliga", leagueAr: "الدوري الإسباني", leagueEn: "La Liga", roundAr: "الجولة 17 • رياثور", roundEn: "MD17 • Riazor", homeAr: "ديبورتيفو لاكورونيا", homeEn: "Deportivo", awayAr: "ريال مدريد", awayEn: "Real Madrid", kickoffUtc: "2026-12-20T20:00:00Z", status: "UPCOMING", score: null, importance: 95 },
  { id: "t-ata-nap", day: "today", leagueId: "seriea", leagueAr: "الدوري الإيطالي", leagueEn: "Serie A", roundAr: "الجولة 16", roundEn: "MD16", homeAr: "أتالانتا", homeEn: "Atalanta", awayAr: "نابولي", awayEn: "Napoli", kickoffUtc: "2026-12-20T19:45:00Z", status: "UPCOMING", score: null, importance: 94 },
  { id: "t-usm-css", day: "today", leagueId: "caf", leagueAr: "الكونفيدرالية الأفريقية", leagueEn: "CAF Confed", roundAr: "الجولة 3 • الجزائر", roundEn: "MD3 • Algiers", homeAr: "اتحاد العاصمة", homeEn: "USM Alger", awayAr: "الصفاقسي التونسي", awayEn: "CS Sfaxien", kickoffUtc: "2026-12-20T19:00:00Z", status: "UPCOMING", score: null, importance: 89 },
  { id: "t-cel-atm", day: "today", leagueId: "laliga", leagueAr: "الدوري الإسباني", leagueEn: "La Liga", roundAr: "الجولة 17", roundEn: "MD17", homeAr: "سيلتا فيغو", homeEn: "Celta Vigo", awayAr: "أتلتيكو مدريد", awayEn: "Atlético Madrid", kickoffUtc: "2026-12-20T15:15:00Z", status: "UPCOMING", score: null, importance: 88 },
  { id: "t-fre-vfb", day: "today", leagueId: "bundesliga", leagueAr: "الدوري الألماني", leagueEn: "Bundesliga", roundAr: "الجولة 14", roundEn: "MD14", homeAr: "فرايبورغ", homeEn: "Freiburg", awayAr: "شتوتغارت", awayEn: "Stuttgart", kickoffUtc: "2026-12-20T14:30:00Z", status: "UPCOMING", score: null, importance: 84 },
  { id: "t-bri-ips", day: "today", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16", roundEn: "MW16", homeAr: "برايتون", homeEn: "Brighton", awayAr: "إيبسويتش تاون", awayEn: "Ipswich Town", kickoffUtc: "2026-12-20T14:00:00Z", status: "UPCOMING", score: null, importance: 81 },
  { id: "t-nfo-eve", day: "today", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16", roundEn: "MW16", homeAr: "نوتنغهام فورست", homeEn: "Nottm Forest", awayAr: "إيفرتون", awayEn: "Everton", kickoffUtc: "2026-12-20T14:00:00Z", status: "UPCOMING", score: null, importance: 80 },
  { id: "t-sun-cry", day: "today", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16", roundEn: "MW16", homeAr: "سندرلاند", homeEn: "Sunderland", awayAr: "كريستال بالاس", awayEn: "Crystal Palace", kickoffUtc: "2026-12-20T14:00:00Z", status: "UPCOMING", score: null, importance: 79 },
  { id: "t-s04-bmg", day: "today", leagueId: "bundesliga", leagueAr: "الدوري الألماني", leagueEn: "Bundesliga", roundAr: "الجولة 14", roundEn: "MD14", homeAr: "شالكه 04", homeEn: "Schalke 04", awayAr: "بوروسيا مونشنغلادباخ", awayEn: "M'gladbach", kickoffUtc: "2026-12-20T18:30:00Z", status: "UPCOMING", score: null, importance: 77 },
  { id: "t-fcu-tsg", day: "today", leagueId: "bundesliga", leagueAr: "الدوري الألماني", leagueEn: "Bundesliga", roundAr: "الجولة 14", roundEn: "MD14", homeAr: "أونيون برلين", homeEn: "Union Berlin", awayAr: "هوفنهايم", awayEn: "Hoffenheim", kickoffUtc: "2026-12-20T16:30:00Z", status: "UPCOMING", score: null, importance: 75 },

  // TOMORROW — MONDAY 21 DEC 2026
  { id: "m-che-avl", day: "tomorrow", leagueId: "epl", leagueAr: "الدوري الإنجليزي", leagueEn: "Premier League", roundAr: "الجولة 16 • ستامفورد بريدج", roundEn: "MW16 • Stamford Bridge", homeAr: "تشيلسي", homeEn: "Chelsea", awayAr: "أستون فيلا", awayEn: "Aston Villa", kickoffUtc: "2026-12-21T20:00:00Z", status: "UPCOMING", score: null, importance: 96 }
];
