# Ձմեռան հատոր: notes on the parts

Working notes gathered while translating Grigor
Tatevatsi's winter volume (Գիրք քարոզութեան որ կոչի
Ձմեռան հատոր) into modern Eastern Armenian, the same
way as Ամառան հատոր (`notes/3-amaran-hator.md`). Not
on the shelf and not on the Pages site.

Files: `books/grabar/grigor-tatevatsi/2-dzmeran-hator/`
and the translation at the same path under
`books/ashkharhabar/`. Line numbers are the same in
both. The parts are Digilib's (18 of them, cut by
size between sections); there are no `ԳԼՈՒԽ` group
lines. A sermon's heading is one line: `Գլուխ X.`
(or `Գլուխ. X.`), the title and often the verse; one
sermon (part 1, Բ) is headed `Քարոզ. Բ.` instead.

The sermons follow the church year from the New
Year and the feasts of the Nativity; they are built
like the summer ones: an opening, numbered heads
(առաջին, երկրորդ, ...), questions (հարցումն) and
answers, and a closing doxology.

## How to do the next part

Parts 1–18 are done: the whole volume. The steps
below are kept for a part done again: follow
"How to do the next part" in
`notes/3-amaran-hator.md`, with these changes:

- the file is `2-dzmeran-hator/NN.txt`;
- the title line is «Քարոզգիրք, որ կոչվում է
  Ձմեռան հատոր · N/18»;
- headings: `Գլուխ X.` / `Գլուխ. X.` become
  `Գլուխ X.`, `Քարոզ. X.` becomes `Քարոզ X.`; keep
  the number right after `Գլուխ` or `Քարոզ`, so the
  Contents finds the sermon (`CHAPTER_RE` and
  `SERMON_RE` in `nxgir_reader.py`);
- quotations: the Grabar uses «» here; keep the
  same number of « and » on each line, closed or
  not;
- at the end, add a "Part N" section here.

## Part 1 · Գլուխ Ա-Զ (sermons 1–6)

- Lines 3–60: the preface of the 1740 Constantinople
  edition (Թվին ՌՃՁԹ), by Catholicos Ghazar, at the
  request of Mahtesi Shahnazar of Ghapan: gifts of
  knowledge, the teachers of the Church; Grigor's
  praise (his works: the Winter and Summer volumes,
  the Book of Questions; the "fourth illuminator"
  after Gregory, Mesrop and Odznetsi; his mother's
  dream of the Illuminator's lamp; pupil of
  Hovhannes Vorotnetsi; a long list of his titles
  and of his gifts of soul and body).
- Line 92: «Նախերգանք», preludes to the readings:
  set phrases that introduce Moses, David, Solomon,
  Job, Isaiah and Paul.
- Առաջին (line 130): the New Year, Ps 80:4 «Փող
  հարէք ի գլուխս ամսոց». The bell and the
  semantron (Noah's ark, Moses' trumpets, battle,
  the last trumpet; three strokes at night); ten
  meanings of the New Year; why it is in winter;
  the Armenian month names (Hayk's children) and
  their meanings; year, month, week (the seven
  planets), leap day, the epact, the 19-year cycle;
  Christ as the "year" (Luke 4:19), ten reasons.
- Բ (line 386): «Քարոզ. Բ.» headed as by Hovhannes
  Vorotnetsi; Luke 1:26 "in the sixth month". The
  date of the Annunciation against the "heretics";
  why an angel was sent; ten honours of the
  greeting; five kinds of greeting; Mary's four
  answers; four kinds of holiness; Mary above all
  virgins and angels.
- Գ (line 497): the Annunciation, Ps 71:6 «Իջցէ
  որպէս զանձրեւ ի վերայ գեղման». Gideon's fleece;
  Moses' "rain on the grass" (Deut 32:2); ten
  properties of rain; Mary as fleece, earth, grass;
  rain, dew and shower (preaching, grace,
  chastisement); thirty-, sixty- and hundredfold.
- Դ (line 698): the Nativity, Ps 106:20 «Առաքեաց
  զբան իւր եւ բժշկեաց զնոսա». Ten ways the Son is
  "Word"; why God became man; why the Son and not
  the Father or the Spirit; why at that time (the
  six ages; the sign of the cross); the six
  salvations (from sin, the curses, Satan, death,
  hell, idolatry).
- Ե (line 921): the Nativity, Ps 2:7. Why the
  Nativity heads all feasts; why the Annunciation
  is remembered on 5 January; why it starts at
  night; the nine days, the eve without liturgy,
  the names ճրագալոյց / ճրագալոյծ / ճրագալոյս;
  why 6 January; the shepherds, the cave (Eve's
  relics buried there by Shem); the twelve
  readings and Daniel's three youths.
- Զ (line 1132): the Nativity, John 1:14. Ten
  likenesses of the Word made flesh to a written
  word; ten reasons for the incarnation; four
  heresies (the Word changed, Apollinaris, a
  heavenly body, Marcellus and Photinus); why
  "flesh" and not "soul" (the forty-day body at
  once); without flesh, against the flesh, for the
  flesh; Bethlehem, the cave, the swaddling clothes
  and the manger; why at the end of the law, after
  the kings, in winter and at night.

## Part 2 · Գլուխ Է–ԺԳ (sermons 7–13)

- Է (line 3): the Nativity, Ps 84:11 «Ողորմութիւն եւ
  ճշմարտութիւն պատապեսցին». The four virtues (mercy,
  truth, justice and peace) dispute over Adam's fall;
  the Son judges between them, becomes man, and
  reconciles God and humanity.
- Ը (line 258): the Lord's baptism, Prov 30:4 «Ո՞վ
  ամփոփեաց զջուրս ի ձորձս իւր». The incarnation and
  the mystery of the Word; why God became man; the
  names Jesus, Christ and Christian; the Trinity at
  the Jordan; the meaning of baptism.
- Թ (line 422): baptism, Ps 35:10 «Ի քէն է Տէր աղբիւր
  կենդանութեան». Why Christ was baptized by John, at
  thirty, and in the Jordan; the essence and rites of
  baptism; its spiritual benefits.
- Ժ (line 620): the circumcision, Luke 2:21 «Իբրեւ
  լցան աւուրք ութն՝ եկին թլփատել զնա». Circumcision
  as a sign, its relation to faith and the law, and
  the spiritual circumcision of repentance.
- ԺԱ (line 750): the eight-day circumcision. The
  analogy of the royal seal; twelve reasons Christ
  accepted circumcision; the spiritual meanings of
  circumcision and repentance.
- ԺԲ (line 897): circumcision and the naming of Jesus.
  The physician's parable; the name Jesus compared
  with oil; six ways Christ saves; the four marks of
  a great king and the seven sacraments.
- ԺԳ (line 1036): the Presentation of the Lord in the
  Temple, Luke 2:29. Simeon and Anna; release from
  the law, sin and the body; the forty-day symbolism,
  the evening lights and fire; Simeon's prophecy,
  Christ's coming and the Last Judgment.

## Part 3 · Գլուխ ԺԴ–ԻԲ (sermons 14–22)

- ԺԴ (line 3): the Presentation of the Lord, Luke 2:27.
  The firstborn and the law; why Christ was presented
  in the Temple; four reasons for the presentation;
  Joseph and Mary's betrothal (ten reasons); Simeon,
  the seventy-two translators and his prophecy.
- ԺԵ (line 172): the Presentation continued, Luke 2:22.
  Christ as the fulfilment of the law and prophets;
  why the second Adam appeared as an infant and grew;
  the redemption of Adam and the encounter with Simeon.
- ԺԶ (line 311): the birth of John the Baptist, Luke 1:76.
  John's birth and calling as forerunner; the prophecy
  to Zechariah; John's preparation and sanctification.
- ԺԷ (line 451): John the Baptist, Malachi 3:1.
  The kinds and meanings of baptism; John's gifts,
  humility, titles and relation to Christ.
- ԺԸ (line 702): John and his beheading, Isaiah 40:3.
  The voice in the wilderness; John's praise and
  martyrdom; Herod's feast; the analogy of voice and
  Word.
- ԺԹ (line 897): monks, members of communities and
  students of books, Prov 30:24. The ant, rabbit,
  locust and spider as images of monastic life,
  ascetic work, faith and study.
- Ի (line 1027): leaders of the fathers and their
  followers, Prov 30:29. The lion cub, rooster, goat
  and king as images of church and monastic leadership.
- ԻԱ (line 1133): the common life of monks, Acts 4:32.
  Unity in the Trinity, the Church, the body and the
  apostolic community; common property, peace, the
  rules of communal life and the dangers of solitude.
- ԻԲ (line 1360): fasting, Matt 4:2. Satan's
  temptations; kinds and benefits of fasting; the
  seasons and reasons for the Lenten fast.

## Part 4 · Գլուխ ԻԳ–ԼԳ (ten sermons)

- ԻԳ (line 3): fasting and the struggle between soul and body; the
  two kinds of fasting; its spiritual and bodily benefits; Christ's
  forty-day fast and its symbolism through Elijah and Horeb.
- ԻԴ (line 151): Christ's temptations in the wilderness; Satan's
  methods of tempting the faithful; Adam and Christ; the serpent,
  asp and dragon as images of the tempter; resisting temptation at
  the end of life.
- ԻԵ (line 348): Job 7:1 and the trials of human life; trials sent
  by God, Satan and other people; why God permits trials; their
  benefits and the ways people are tested.
- ԻԶ (line 498): fasting and the five-day fast; the patriarchs,
  Nineveh, the lack of readings and liturgy, the name առաջավոր,
  and the fast associated with St Sargis.
- ԻԷ (line 594): Wednesday and Friday fasting; reasons for these
  days, the canons and penances for breaking the fast, and the
  reckoning of the Great Fast.
- ԻԹ (line 685): the martyrs and St Sargis; why martyrs are
  commemorated on Saturday; the spiritual value of tribulation.
- Լ (line 866): the Translators, students and teachers; the fear
  of the Lord as the beginning of wisdom; the kinds and benefits
  of wisdom and instruction.
- ԼԱ (line 1058): the two ranks in the Church, vardapets and
  patriarchs; their examples from creation and the patriarchs
  through Moses, the prophets, Christ, the apostles, Gregory and
  Mesrop.
- ԼԲ (line 1118): bishops and teachers; sixteen comparisons
  explaining their distinct but complementary roles.
- ԼԳ (line 1259): why vardapets receive authority at night; the
  symbolism of the staff and the rose as an image of the teacher.

The chapter numbering passes from ԻԷ to ԻԹ; there is no Գլուխ ԻԸ
heading in this part. The repeated description beginning
Երրորդ in lines 395–396 is retained as in the Grabar.

## Part 5 · Գլուխ ԼԴ–ԽԲ (nine sermons)

- ԼԴ (line 3): theoretical and practical wisdom; their relation, the
  superiority of practical virtue in some cases, natural and
  grace-given wisdom, faith and the ascent of the mind to truth.
- ԼԵ (line 152): why the wise may lack bread, strength, greatness
  and gratitude; free will, demonic temptation, chance and
  providence; the spiritual benefits of poverty and wisdom.
- ԼԶ (line 336): spiritual and temporal authority; the overseer as
  watcher, the ten duties of a spiritual leader, warning the people
  and responsibility for their souls.
- ԼԷ (line 517): wisdom as light and good works as light; the
  inner and outer senses, reason, memory and the virtues.
- ԼԸ (line 654): the wise person's eyes in the head; fourteen
  interpretations of the head, including God, wisdom, faith, law,
  good works, love, rulers, teachers, clergy and Christ.
- ԼԹ (line 840): youth and joy; the young person's need to remember
  the Creator, practise virtue early and prepare for death.
- Խ (line 938): remembering the Creator in childhood; its benefits,
  the contrast between youth and old age, and the dangers of
  immature and unstable judgement.
- ԽԱ (line 1065): the four hard-to-understand traces—eagle, serpent,
  ship and the young man's way—interpreted through angels, demons,
  the sea of worldly life and spiritual youth.
- ԽԲ (line 1208): wisdom praised at the crossroads and in public;
  the three exits of life's road, the righteous person's freedom
  from shame at death and judgement, and the witness of the
  Levontian and Atovmian clergy and Armenian commanders.

## Notes on the text

- Part 3 line 67 gives two reported ages for Simeon
  (500 and 580); line 69 then says 344. The discrepancy
  is in the Grabar and has not been corrected.
- Part 3 lines 546 and 548 both repeat the ordinal
  «Երրորդ» in the comparison of Christ's baptism with
  John's; kept as printed.
- Part 3 line 998 has an obscure phrase about the
  widow's embrace; translated tentatively by its
  apparent sense.
- Part 3 line 1206 «գերգասացի» is read as
  «շատախոսության» in the context of idle joking;
  this is tentative. Line 1208 «շոգմոգ» and «քսու»
  are rendered as a tale-bearer and one who spreads
  slander from house to house.
- Part 3 line 1438 «նաքասութեան» is unclear; translated
  as impurity/defilement by the apparent sense.

- Part 2 line 750 has the unusual form «ութնօրեաեեյ»; translated by the sense as “eight-day”. Line 1038 is the page marker `2.29`, kept in the translation.
- Part 1 line 81: the Illuminator's words in the
  dream have no quotation marks; kept so. Many
  lines open a quotation closed on a later line or
  not at all, or close one opened earlier (32, 36,
  50, 191, 196, 208, 229, 380, 525/526, 559, 670,
  736/737, 779, 870, 880/881, 1009, 1045, 1132,
  1309, 1314/1315, 1323); the marks are kept as in
  the Grabar.
- Part 1 line 109: the prelude to Job is headed
  «Նպատակն համբերութեան երանելին Յիսուս Քրիստոս»;
  kept.
- Part 1 line 251 reads «ի ձեռն» where «ի ձմեռն»
  (in winter) is meant; translated so.
- Part 1 line 313 (the 19-year cycle) is garbled
  («ՑՊ խ. ամացն»); translated as it stands.
- Part 1 line 380 reads «անօրէնութիւն» for
  «տնօրէնութիւն» (economy); translated so.
- Part 1 lines 461 and 462 both say "perfect
  obedience"; kept.
- Part 1 lines 586–589 repeat themselves in a
  garbled way; lines 617–619 give «Չորրորդ»
  twice; kept. Line 625 «խաղալից» is read as
  «խաղաղալից».
- Part 1 line 782 reads «ծնաւ եւ Աստուծոյ ի
  յԱդամայ»: Eve, born from Adam, is meant;
  translated so.
- Part 1 lines 949 and 1062 repeat «Երկրորդ» for
  the third; line 1089 has «երրորդ» for the
  second birth; line 1342 repeats «վարդապետք թէ»;
  kept.
- Part 1 line 1027 «ԳԳ ժամ» is unclear; kept.
  Line 1047 «մեծի աւետարանիչ» is translated "the
  forerunner of the great gospel".
- Part 1 lines 1088 and 1330 garble «զի
  աստուածածնաւն ողջասցի եւ Աստուծոյ»; translated
  by the sense (Eve healed through the God-bearer
  and through God).

- Part 2 line 54 has «եսէր» (apparently for «ասէր»); line 60 has
  «ճաշմարտութիւն» (for «ճշմարտութիւն»). Both are translated
  by the apparent sense.
- Part 5 line 838: the phrase «ի ներգեւեալ եւ ի չարարդի անձնէ իմմէ» is corrupt or unclear; retained in Grabar in the translation and marked *.
- Part 5 line 876: the opening word «ԱՇԽԷՆԵւ» is unclear in Digilib; retained as printed and marked *.
- Part 5 line 1097: «ան?տանօր» is unreadable in the source; the translation is tentative and marked *.

## Part 6 · Գլուխ ԽԳ–ԾԹ (sermons 43–59)

- Lines 3–130: sermons on sinners, heretics, Vasak the
  apostate, and the two roads; the causes of sin and
  the danger of mistaking a crooked road for a straight
  one.
- Lines 131–275: the good and evil roads, how to find
  God's narrow path, and the ten ways in which it is
  directed.
- Lines 276–307: Armenian martyrs and the Oskeans and
  Sukiasians; the departed and spiritual warfare.
- Lines 308–315: death and the death of the saints.
- Lines 316–553: funeral rites, prayer for the departed,
  the rejection of purgatory, anointing, the final
  greeting, the procession around the church, and the
  priestly vestments.
- Lines 554–627: the second-day memorial, Psalm 29:5,
  and reasons for returning to the grave.
- Lines 628–706: the third-day memorial and its
  symbolism.
- Lines 707–737: the fourth-day memorial.
- Lines 738–767: the fifth-day memorial.
- Lines 768–816: the sixth-day memorial.
- Lines 817–882: the seventh-day memorial, the seven
  days of burial rites, the cross, the Gospel, and the
  intercession of the saints and the Mother of God.
- Lines 883–986: Job's curse on the day of birth and the
  six meanings of the evil day and night.
- Lines 987–1066: mourning for the righteous and the
  wicked, and the reasons for mourning more for the
  wicked.
- Lines 1067–1217: why the day of death is better than
  the day of birth; the soul's rest, the refutation of
  purgatory, the resurrection, the rewards of the
  righteous, and the judgment.

Terms used: քավարան (purgatory); հոգիների բնակարաններ
(the dwellings of souls); հոգեվարք (the agony of death);
օդային իշխանություններ (the aerial powers).

## Notes on the text · Part 6

- Line 294: the source gives the reference
  «Եփես. 9.13», although Ephesians has no ninth chapter;
  the reference is retained as printed.
- Lines 539–544 and 546–552 repeat the same passage
  about the sermon on death; the repetition is kept.
- Line 562: the numeral «ՃՁԴ» is read as 184,000.
- Line 645: the source says four days in the discussion
  of the third-day memorial; kept as written.
- Line 327: the last word after «զավ» is garbled; the
  translation reads «գահը», provisionally.
- Line 427: «Ագրիոս» is an uncertain name; retained in
  Armenian transliteration.
- Line 462: «ախթարմայից» is unclear; retained in Armenian
  letters rather than silently replaced.
- Line 516: «առնձկա» is garbled and remains in Armenian
  letters.
- Line 523: «օդ» in the list of footwear and vestments is
  uncertain; rendered as footwear.
- Line 525: the Gospel fragment «ելի ի հօրէ՝ եւ եկի
  Յիսուս» is incomplete; translated by its apparent
  sense.
- Line 878: the numbering in «վեցն՝ ի յեօթն ի հանդերձեալ
  երկրին» is unusual; translated literally.

## Part 7 · Գլուխ Կ–ԿԷ (sermons 60–67)

- Lines 3–224: the movement and permanence of the earth; the
  earth's place among the elements; Adam's three sins; Christ's
  temptations; repentance; the order of the world before and
  after the Flood; Israel's rejection of the spiritual bread.
- Lines 225–373: the milk of scriptural knowledge and its ten
  qualities; the limits of inquiry; heresies and the Church's
  confession of Christ's full humanity and divinity.
- Lines 374–539: the Good Shepherd and false shepherds; the
  marks of Christ's sheep; the duties and dangers of pastoral
  leadership.
- Lines 540–707: the dignity and dangers of the episcopal
  office; qualifications, appointment, the bishop's ten duties,
  and the signs of an upright bishop.
- Lines 708–819: the Good Samaritan as Christ; the wounded
  human nature; the Church as the inn and the shepherds as its
  keepers.
- Lines 820–976: the honour of humanity, the Fall, the two
  images in the human person, the causes of sin, and their
  remedies.
- Lines 977–1132: the eye as the body's lamp; the law,
  almsgiving, the rational mind and church leaders as lamps;
  seven ways in which sight fails, applied to spiritual faults.
- Lines 1133–1311: the Lord's Prayer and its petitions:
  praise, the Kingdom, God's will, daily bread, forgiveness,
  temptation and deliverance from evil.

## Notes on the text · Part 7

- The original Digilib text has one full stop without a
  following space, on its original line 64, before «Գ» in the
  enumeration of the three matters of the episcopal office.
  The sentence split is made at that point.
- Line 924 begins with the stray page number 303; it is
  retained in the translation.
- Line 26: «յետնէ լեառն» is an uncertain place-name; rendered
  as the mountain near Yednē.
- Line 151: the numeral «Շ» before «ամ» is read as six hundred
  years.
- Line 157: «ԲՌ» is read as two thousand.
- Line 383: the source breaks off at «մար»; the translation
  follows the apparent sense, “patriarchs and prophets”.
- Line 442: the story of the black child and the image is
  retained as given.
- Line 547: the name «Սատանաեյ» is unclear; rendered as
  Սադայել.
- Lines 618–619: the names Tamar, Perez and Zerah are rendered
  as Թամար, Փարես and Զարեհ.
- Line 782: «կալատրիսն հաւ» is an uncertain bird name; the
  translation provisionally renders it as «աքաղաղը».
- Line 1027: the comparison «քարտէզ անգիր» is rendered as a
  blank sheet.
- Line 1128: the Jonathan-and-honey passage is garbled and
  repetitive in the source; the translation follows its
  apparent sense.
- Line 1227: the source's phrase about every knee and tongue is
  rendered as the bowing of every knee and confession by every
  tongue.

Terms used: դահեկան and դանգ are kept as coin names; «հոգևոր
հաց» for spiritual bread; «հերձվածող» for heretic; «բարի
հովիվ» for good shepherd; «խոստովանահայր» for confessor.

## Part 8 · Գլուխ ԿԸ–ՀԸ (sermons 68–78)

- Lines 3–99: fasting and almsgiving, on Isaiah's «Cry
  aloud».
- Lines 100–253: the start of the fast and confession.
- Lines 254–392: general repentance, on Isaiah's «Wash
  you, make you clean».
- Lines 393–495: a Saturday sermon for St Theodore, on
  «So run, that ye may obtain».
- Lines 496–573: the second Sunday of the fast: the
  world passes away, but whoever does God's will abides.
- Lines 574–740: asking: «Seek ye first the kingdom»;
  the kingdom's six senses; what to ask for oneself and
  for others, enemies included.
- Lines 741–788: hospitality.
- Lines 789–1008: two sermons on mercy, «Be ye
  merciful».
- Lines 1009–1172: a Saturday sermon on spiritual and
  worldly leaders, on Proverbs' «be not surety»; the
  bishop's ten names (salt, light, shepherd, water,
  steward, surety and others).
- Lines 1173–1356: the third Sunday: the name, time and
  order of the Forty Days' fast.

## Notes on the text · Part 8

- The translation as first written lost the line
  pairing at line 659; it was realigned at the merge
  (two merged lines split, missing and extra blank
  lines moved, the repeated line below restored).
- Lines 1302–1303 repeat as 1304–1305 in the source;
  the translation repeats them too.
- Line 226: the source repeats «Երկրորդ»; the
  translation reads «Երրորդ», as the count requires.

## Part 9 · Գլուխ ՀԹ–ՁԷ (sermons 79–87)

- Lines 3–156: prayer, on Luke.
- Lines 157–335: the third Sunday of the fast, on the
  Gospel.
- Lines 336–556: two sermons on the prodigal son:
  repentance and confession.
- Lines 557–783: two sermons on Isaiah's «O thou
  afflicted»: the Church, the martyrs, asking the Lord.
- Lines 784–945: the fourth Sunday, on the Gospel.
- Lines 946–1107: anger, on the apostle.
- Lines 1108–1279: the steward, on the Gospel.

## Part 10 · Գլուխ ՁԸ–ՂԶ (sermons 88–96)

- Lines 3–223: the rich man and Lazarus, Luke 16:19;
  wealth and poverty, the trials of the righteous,
  Abraham's bosom, the afterlife and the rich man's
  thirst.
- Lines 224–310: the Saturday of the Forty Days and
  the Forty Martyrs of Sebaste; their martyrdom and
  the spiritual meaning of their number.
- Lines 311–388: the symbolism of forty, the martyrs'
  witness, fasting and imitation of the saints.
- Lines 389–552: the fifth Sunday, death and the end
  of the world; watchfulness, the four ages of human
  life, signs of death, the Antichrist and the Last
  Judgment.
- Lines 553–694: the fig tree in the vineyard, Luke
  13:6; Adam and the Church, the meaning of the
  vineyard and fig tree, spiritual cultivation and
  the three years without fruit.
- Lines 695–795: the soul and body; the human being
  as a small world; the benefits and dangers of
  their union.
- Lines 796–906: the unjust judge and the widow; the
  mind as judge, the soul's appeal against the body,
  free will and conscience.
- Lines 907–1058: prayer, Luke 18:10; its benefits
  and proper conduct, the Pharisee and the tax
  collector, and the forms of prayer.
- Lines 1059–1267: Isaiah's prophecy and Gregory the
  Illuminator; his ancestry, Trdat, the martyrdom and
  the years in Khor Virap, and the spiritual meaning
  of his sufferings.

## Notes on the text · Part 10

- The original Digilib text has three `։` marks without
  a following space, on original lines 27, 82 and 94;
  the sentence split is made at those points.
- Line 7 has the unclear/garbled form «վասեն»;
  translated by context as the reason for telling
  the parable.
- The chapter headings run from ՁԸ to ՂԶ, with no
  `ԳԼՈՒԽ` group lines; the headings are translated as
  `Գլուխ X.` so the Contents can read them.
- The names Լիկիանոս, Ագրիկոլայոս, Սոփի and Մելիտոն
  are retained in modern Armenian transliteration.

## Part 11 · Գլուխ ՂԷ–ՃԶ (sermons 97–106)

- Lines 3–215: Gregory the Illuminator; the martyrdom
  of Hripsime and Gayane, Trdat's affliction and cure,
  Gregory's preaching, Armenia's conversion,
  ordination and the first churches.
- Lines 216–334: the workers in the vineyard; work,
  idleness and spiritual labor.
- Lines 335–490: the wheat and tares; the origin of
  good and evil, sin, church discipline, judgment and
  the differing rewards of the righteous and wicked.
- Lines 491–597: faith and love; the Trinity, faith
  and works, and the forms of love.
- Lines 598–668: love of God; its motives,
  commandments and forms of service.
- Lines 669–747: love of neighbour; the body as an
  image of mutual care, mercy and practical love.
- Lines 748–820: Lazarus; his resurrection as a figure
  of the general resurrection.
- Lines 821–913: Lazarus again; Christ's compassion,
  the healing of sinners and the resurrection.
- Lines 914–1087: Palm Sunday; Jerusalem, the colt,
  the branches and Christ's kingship.
- Lines 1088–1314: the olive and palm branches; their
  spiritual meanings, the procession and the second
  coming.

## Notes on the text · Part 11

- The original Digilib text has three `։` marks without
  a following space, on original lines 34 (twice) and
  35 (once); the sentence split is made at those
  points.
- The chapter headings run from ՂԷ to ՃԶ, with no
  `ԳԼՈՒԽ` group lines; they are translated as
  `Գլուխ X.` so the Contents can read them.
- The source's figures for the arrival from Rome, the
  martyrdoms and the baptisms are retained as given.

## Part 12 · Գլուխ ՃԷ–ՃԺԴ (sermons 107–114)

- Lines 3–178: Palm Sunday; Christ's entry into
  Jerusalem as the Paschal Lamb; humility over worldly
  glory; Bethany, Bethphage and the Mount of Olives;
  the mission of teachers and the spiritual capture of
  Jericho.
- Lines 179–345: the donkey and colt; Adam's five
  losses and Christ's five restorations; Satan's bonds
  and the twelve-link chain of sin.
- Lines 346–508: Great Week as a pattern of creation,
  the ages of the world, Christ's Passion and the Last
  Judgment; the withered fig tree and twelve
  interpretations.
- Lines 509–663: the adornments of heaven and earth;
  the six meanings of earth and its spiritual readings
  in Job's words.
- Lines 664–883: Noah and the Flood; creation's six
  days, the ark's construction and dimensions, and the
  raven and dove as spiritual figures.
- Lines 884–1066: the ten virgins; the lamps, oil,
  virginity and mercy; readiness for the Bridegroom and
  the closed door of the Kingdom.
- Lines 1067–1211: the anointing at Bethany; Christ's
  name as poured oil, the Incarnation and the fragrance
  of virtue; Mary Magdalene's repentance.
- Lines 1212–1335: Christ as the merciful physician;
  the spiritual ailments of sinners, repentance, and
  six reasons people despair of God's mercy.

## Notes on the text · Part 12

- The original Digilib text has one `։` without a
  following space, on original line 20, before `եւ`;
  the sentence split is made at that point.
- The chapter headings run from ՃԷ to ՃԺԴ, with no
  `ԳԼՈՒԽ` group lines; the headings are translated as
  `Գլուխ X.` so the Contents can read them.
- The translation preserves the source's number of `«`
  and `»` marks on every reader line.
- The Grabar's `.` inside a line is rendered `.`, as
  in parts 1–11, never `։`; only the Grabar's `։`
  ends a line.

## Part 14 · Գլուխ ՃԻԴ–ՃԼԳ (sermons 124–133)

Great Thursday and Good Friday. Translated by
Claude (Claude Opus 5.5), 2026-12-19.

- Lines 3–130 (ՃԻԴ): the blessing of the chrism
  (Song 1:2); virtue hidden, whole and sincere; the
  rite; the seraphim, the fans (քշոց) and their
  twelve wings; the Trisagion; the alleluia.
- Lines 131–275 (ՃԻԵ): the washing of the feet (Jn
  13:5); Abraham's guests at Mamre on a Thursday;
  ten reasons for the washing; Peter; why only men's
  feet are washed and anointed.
- Lines 276–341 (ՃԻԶ): the mystery hidden from the
  ages; ten reasons for the washing, from the fifth
  day of creation to humility.
- Lines 342–457 (ՃԻԷ): the font (Ex 30:18); Jacob at
  the well, Rachel and the three rods; the well of
  the oath; confession; water, oil and olive oil.
- Lines 458–538 (ՃԻԸ): seven things in Solomon's
  temple as the seven sacraments; "you will all fall
  away"; the angels who strengthened Christ.
- Lines 539–646 (ՃԻԹ, by another author): a Good
  Friday lament; ten reasons to mourn; Judas; the
  Passion and Mary's lament at the cross.
- Lines 647–801 (ՃԼ): Jacob's blessing of Judah (Gen
  49:9); ten readings of "from a shoot you went up";
  the four woods and four arms of the cross.
- Lines 802–876 (ՃԼԱ): "between two living creatures"
  (Hab 3:2); the eclipse, the side pierced;
  Dionysius's account of the darkness.
- Lines 877–1004 (ՃԼԲ): Jn 12:32; ten reasons for the
  Incarnation; four ways of drawing others; fifteen
  reasons for death on a cross.
- Lines 1005–1142 (ՃԼԳ, by another author): the tree
  of life (Gen 2:9); Daniel's tree; the four woods
  as virtues; the seven words from the cross; the
  legend of the wood from Seth to Golgotha.

## Notes on the text · Part 14

- One `։` had no space after it (Digilib line 26,
  before `Ս`); the split is made there.
- Terms: միւռոն → մյուռոն; քշոց kept; ոտնլուա →
  Ոտնլվա; օրթի and պռօսխումէ (the deacon's calls)
  kept as օրթի, պռոսխումե; սերովբէ → սերովբե.
- Lines 243–246: two sentences are written twice
  (244 with the slip `իւրղն`); both are translated.
- Lines 866–867: the sentence `Եւ այսօր ըմբռնեցին
  զնա` comes twice, the first time ending
  `զաշխարհս`; both are translated as they stand.
- Line 371: two sentences on one line (no `։` before
  `Եւ թէ ոք ասիցէ`); kept on one line.
- Line 417: `կրկին է ուրախութիւն մեր` stands where
  the sense asks for ուրացութիւն (denial);
  translated as ուրացում.
- Line 503: `զիկ` (something on the lip, like the
  priest's tonsure) could not be identified; kept as
  զիկ.
- Line 657 is garbled (`գրակախառն գօտէմարտեաւ ...
  միչեգգւ`); read as Jacob wrestling till morning.
- Line 803: the verse lacks its opening «, as in
  the Grabar.
- Line 1031 is numbered `Երրրորդ` and 1034 `Երրորդ`
  (two thirds); both are translated as third.
- Lines 642, 645 and 1090 are notes to the
  preacher (expand, see the Palm Sunday sermon);
  translated as they are.

## Part 15 · Գլուխ ՃԼԴ–ՃԽ (sermons 134–140)

Holy Saturday and Easter. Translated by Claude
(Claude Opus 5.5), 2026-12-19.

- Lines 3–242 (ՃԼԴ): Holy Saturday, Mt 12:40
  (Jonah); five questions: the three days and
  nights; why Christ was buried and went down to
  hell (one hell or four; who came out); the
  Sabbath and the նավակատիք (fish, eggs and milk;
  against the Franks and Georgians eating fish in
  Lent); the hour of the resurrection (midnight)
  and how long he lay dead (30 hours, the soul
  33½); why the fast is broken on Saturday evening
  (the Illuminator, the holy fire); red eggs.
- Lines 244–380 (ՃԼԵ): Ex 15:21 «Օրհնեսցուք
  զՏէր»; three ways of blessing (thanks, witness,
  revealing); the crossing of the Red Sea as the
  Passion; a closing hymn of blessings.
- Lines 382–480 (ՃԼԶ): going up to Jerusalem, Is
  2:3; ten praises of the holy city (Shem and the
  bones of Adam and Eve, Abraham, the patriarchs'
  graves, Moses who saw it from afar, the land of
  milk and honey, the law going out from Zion, the
  places of the Incarnation, the last judgement in
  Jehoshaphat).
- Lines 482–619 (ՃԼԷ): 1 Cor 5:7; the sun setting
  and rising as the Passion; why only the Son's
  death saves (ten reasons); why we still die (ten);
  the Passover lamb in ten points (the tenth day,
  the doorposts, the bitter herbs, roasted not
  boiled, girded loins, sandals and staff).
- Lines 621–787 (ՃԼԸ): 1 Cor 15:12; what
  resurrection is; ten witnesses to Christ's
  rising and ten harms of denying it; ten proofs of
  the general resurrection (the seed, ten ways);
  the age of thirty; ten harms of the heresy.
- Lines 789–1050 (ՃԼԹ): Song 8:13 «Որ նստիսդ ի
  պարտեզս»; why parables; why Christ was nailed
  upright; six meanings of the garden; "others
  listen to you" (six); the four gifts of the
  risen body; the second coming on Pentecost.
- Lines 1052–1234 (ՃԽ, by another author): Lk
  24:34; eight appearances matched to the eight
  Beatitudes; why Christ had to rise (six);
  Samson at Gaza; the dialogue of Sadayel and
  Hell, the harrowing (Ps 23); Daniel in the den.

## Notes on the text · Part 15

- One `։` had no space after it (Digilib line 17,
  before `Ե`); the split is made there.
- Lines 672 and 673 say the same thing (673 with
  the slip `յաեանք`); both are translated.
- Line 79: `Դրունք եւ նիգք յետոյ ... կապեաց յետոյ
  ... յետոյ` makes no sense with յետոյ; read as
  երկու (the two), which «զերկոսինն» then takes up.
- Line 561 has a Latin `y` in `տyւաւ` (տուաւ);
  kept in the Grabar, translated as տրվեց.
- Line 409 `Ոսկեբերաց` for ոսկերաց (bones), 430
  `զմին քան քարն` for զմին քանքարն (one talent),
  433 `գազպէն` (read as honey), 676 `անօրէնութեան`
  where the sense asks for տնօրէնութեան, 697
  `չղչիկանք` (bats), 767 `օդեացն` for ոչխարաց,
  1188 `սպանէր` for սպասէր (waited): translated
  as meant.
- Line 891 quotes Jn 11:25 as «որ հաւատայ յիս՝
  մեռցի» (the «կեցցէ» is lost); translated as it
  stands.
- Line 1077: James vows not to eat till he sees
  «զնոսա» (them) risen; translated as «him».
- Line 1185: `գնաց եւ ես ըմբռնել` read as ել.
- Lines 1038 and 1039 are both numbered
  `Երրորդ`; kept.
- Line 804 is numbered `Չորրորդ` after a
  `Երկրորդ` (no third); kept.
- Quotations: 801 and 805 close a « never opened,
  803 opens one never closed; 933, 960 and 1074
  never close; 1091 and 1098 close one never
  opened; kept. Lines 168, 596, 748, 1085 and 1160
  start with a small letter; kept.
- Line 918 is a blank line inside a paragraph, as
  in the Grabar.
- Line 780 «լակոնացիքն» (Laconians) is kept as
  լակոնացիները, though Epicureans are meant.
- Terms: Սադայէլ → Սադայել (the prince of the
  demons); նաւակատիք → նավակատիք; կիրակամուտ,
  ճրագալույց, նախատոնակ kept.

## Part 16 · Գլուխ ՃԽԱ–ՃԽԸ (sermons 141–148)

Easter to Pentecost. Translated by Claude
(Claude Opus 5.5), 2026-12-22.

- Lines 3–299 (ՃԽԱ, by another author): Ps
  117:24; three properties of the day (the sun,
  the sick, the night creatures); who has a share
  in the feast; five questions: why the third day
  (the phoenix, the lion's cub); the seven seals
  opened; four kinds of seekers of Christ; why
  the cross was needed (the firstborn of Egypt,
  the oxen crossing a river, the high priest's
  death, the cloud); "the Nazarene" as a flower;
  four gains of the resurrection; fifteen and
  nine reasons for "touch me not" (Jn 20:17),
  with a passage of Nerses the Catholicos.
- Lines 301–481 (ՃԽԲ): New Sunday, Jn 20:26;
  the four kinds of names (homonym, synonym,
  paronym, polyonym) and the names of days; why
  New Sunday and Կրկնազատիկ; the readings of the
  Gospels; Thomas's hands and side; Judas, Peter
  and Thomas as three kinds of sinners; whose
  will comes first in conversion.
- Lines 483–587 (ՃԽԳ): the church, Ps 67:27; ten
  likenesses of the stone church and the human
  one; built for God, for men, for angels and
  against demons (the lion afraid of wheels,
  fire, the white cock and the beaten cub).
- Lines 589–635 (ՃԽԴ): the blessing of a church;
  the church as heaven, the world, paradise,
  Noah's ark, Abraham's tent, Sinai, the
  tabernacle, the temple and the upper room;
  why it is blessed (fire on the altars).
- Lines 637–824 (ՃԽԵ): the Ascension, Lk 24:50;
  where Christ stayed the forty days; why forty;
  the fifty days (Հինանց) without fasting; the
  nine days' fast; Bethany; the hands raised as
  an ordination; the cloud; why the apostles
  went back with joy; the King of glory at the
  gates.
- Lines 826–983 (ՃԽԶ): the Second Palm Sunday
  (Երկրորդ գալուստ), a feast of the Armenian
  Church only: the angels of the fourth order who
  told Gregory in the pit; ten likenesses with
  Palm Sunday; Lk 12:35, the girdle (four
  meanings) and the four lamps; the two
  weddings; the nine orders of angels.
- Lines 985–1164 (ՃԽԷ): Pentecost, Ps 67:15
  «ձիւնասցին ի Սաղմոն»; the fifty days (ten
  readings); Sunday as first, middle and last
  day; why the third hour (six likenesses of the
  Trinity); the apostles as kings; twelve
  likenesses of the Spirit and snow.
- Lines 1166–1316 (ՃԽԸ): the Ascension again, Eph
  4:9 and Am 9:6; the going down, the going up
  (the dividing wall broken: sin, idols, strife,
  the law), the ascending (what the angels
  learned from the Church), and the gift.

## Notes on the text · Part 16

- One `։` had no space after it (Digilib line 38,
  before `Ե`); the split is made there.
- Lines 94 and 95 both begin `Երկրորդ օր է
  աշխարհի...` (the first ends `ի հանգստեան`, as if
  for the third day); both are translated.
- Repeated words, translated as they stand: 171
  `մնան ի սէրն` twice; 359 `ներգործութեամբ ըստ
  մարմնոյ. յորում` twice; 363 a clause on those
  who believe at the second coming twice.
- Line 112 quotes Rev 5:5 with «վեց է կնիք նորա»
  (six seals) though seven are meant; kept as six.
- Line 1001 announces the gift of the `Դ` (fourth)
  hour, but the text then speaks of the third;
  translated as «(երրորդ)».
- Line 1030 `Ութներորդ յարձակեալ` is read as
  Ութներորդ (eighth).
- Line 419 `որպէս առնոյիւ` is read as `առ Նոյիւ`
  (in Noah's time).
- References kept as printed: 638 `Ղուկ. 24. 49`
  (the verse is 24:50–51), 828 `Ղուկ. 15. 35` (it is
  12:35).
- Line 973 `երինոս` read as Irenaeus (Իրենիոս, as
  at line 1256).
- Lines 84 and 88 start with a small letter, as in
  the Grabar.
- Quotations: 713 has `«յորժամ վերասցի, »`; 125,
  801, 1124, 1130, 1139, 1189 and 1260 open a «
  never closed, 359 and 1261 open two and close
  one; 583, 1150 and 1201 close one never opened
  (583 twice); kept.
- Terms: Կրկնազատիկ, Նոր կիրակի, Հինանց,
  Երկրորդ գալուստ (the Second Palm Sunday) kept;
  նաւակատիք → նավակատիք; կիրակմուտ → կիրակամուտ;
  the orders of angels as աթոռներ, քերովբեներ,
  սերովբեներ, տերություններ, զորություններ,
  իշխանություններ, պետություններ,
  հրեշտակապետներ, հրեշտակներ.

## Part 17 · Գլուխ ՃԽԹ–ՃԾԵ (sermons 149–155)

The Ascension and the Holy Spirit. Translated by
Claude (Claude Opus 5.5), 2026-12-22.

- Lines 3–210 (ՃԽԹ, by another author): Mk 16:19;
  work before rest (Satan sat down first); Christ
  as the fountain of life (the pipe of the Virgin);
  why he did not ascend at once (forty days, the
  sinner's rising shown by motion and the five
  senses); four things that draw (good, likeness,
  warmth, emptiness) and three that draw away; how
  far heaven is (Rabbi Moses' measures); the nine
  days in the nine orders of angels (the angel of
  the Illuminator's pit); the ladder of seven
  steps and Satan's ladder of the seven sins; the
  articles of faith as steps.
- Lines 212–411 (ՃԾ, by another author): Lk 24:50;
  the four chairs of Christ the teacher (womb,
  manger, world, cross); six reasons it was fit
  that he ascend; the four wheels of the chariot
  (Ps 23:3–5); Elijah's chariot, Bethel, Jericho
  and the Jordan; Enoch, Elijah and Christ; the egg
  of dew; Elijah's and Pharaoh's chariots; the
  double spirit and the mantle; the eagle, Jonathan
  on the rock, the barefoot climber.
- Lines 413–590 (ՃԾԱ, by another author): Mk 16:19
  again; he went up by going down; with joy (Jacob's
  two camps, the gift to the angry Father, the
  angels' three questions, Is 63, the winepress);
  the tree of life and the tree of death (Zacchaeus,
  the tree growing out of the miser in hell); the
  right hand of the Father; the rope let down to
  Jeremiah; five helps for a climber (a light load,
  going on foot, food at the inn, a staff, a girded
  robe); the complaint of the earth.
- Lines 592–742 (ՃԾԲ): Wis 7:22 «Գոյ ի նմա հոգի
  մտաւոր»; God as Է and Գոյ, ten likenesses of
  being; Solomon and John side by side; the
  homonym հոգի and the definition of man; ten
  likenesses of the Spirit and the wind.
- Lines 744–999 (ՃԾԳ): the same verse; six ways the
  Spirit is holy; why the Spirit is called
  «Միածին» (ten marks of the only-begotten Word);
  against Macedonius (five objections) and against
  the procession from the Son (eight arguments
  answered; questions, likenesses and eight
  witnesses, Chalcedon and Damascene among them).
- Lines 1001–1277 (ՃԾԴ): Wis 7:25–26 «ճաճանչ է
  Աստուծոյ զօրութեանն»; the sun and its yellow and
  white light as the Trinity (ten likenesses, ten
  differences); the Spirit as mirror and image;
  Arius and Sabellius; likenesses of three in one;
  ten things common to Father, Son and Spirit; a
  closing litany.
- Lines 1279–1437 (ՃԾԵ): Pentecost, Acts 2:1–3;
  the name (Syriac "fifth", Greek "fiftieth"); ten
  reasons the Spirit came after the Ascension; the
  sound, the fire, the tongues and the sitting
  (Ezekiel's four creatures, the four evangelists);
  six questions: the apostles' gifts, the tongues,
  no feast of the Father, the eight days, the fast,
  the dove and the fire.

## Notes on the text · Part 17

- One `։` had no space after it (Digilib line 22,
  before `Ն`); the split is made there.
- Repeated words and passages, translated as they
  stand: 91 `արտաքին` twice; 386 a clause on flying
  low; 611 `ուրեմն` twice; 655 `է` twice; 742
  `զմեզ` twice; 814 a whole clause twice; 1083
  `Աստուած զՈրդին` twice; 1159 and 1162 the same
  sentence; the closing litany (1250–1262) repeats
  three of its lines.
- Odd numbering kept: 846 the proofs go first,
  second, fourth; 1118 the third question is
  headed `Վասն երկրորդին`; 836 Adam, Eve and Seth
  are «երեքեանն» after naming two.
- Readings of slips: 12 `կերաց` as կրեաց; 39
  `դժոխայ ինքն` as դժոխայինքն; 97 `բարկութեամբն`
  as բարութեամբն; 283 `արտասուք` as a verb (gain,
  «(ձեռք բերենք)»); 520 `սովիմբ` as with it; 631
  `իմաստունսն` as ի մասունսն; 647 `Իսկն` as
  Սկիզբն; 704 `անդի ելի՞՞՞` as անգիտելի; 854
  `սիրեցէքն` as the book of Wisdom; 1360
  `չգընալն` as չգնալն; 1408 `ութն օրէք` as eight
  days without fasting (ուտիք); 1419 `ընդ օրեայ`
  as ութօրեայ.
- Added words in parentheses: 221 «(վարդապետն)»;
  223 «(աշխարհը)», the first of the three teachers
  is missing; 440 «(վերադարձավ)».
- Unclear: 601 `Կահաւորիմ ով դասք լուս երամից`,
  read as "I prepare, O ranks of the shining
  flocks"; 612 `փաղանուն` not identified, kept in
  Armenian letters.
- References kept as printed: 593 and 744 `Իմաս. 7.
  44` (the verse is 7:22), 1003 `Իմաս. 7. 27` (it is
  7:25–26).
- Quotations: 116 and 1005 have a » after a «...՝»
  or never opened; 205, 261, 726 close one never
  opened; 664 and 1037 start with a small letter
  and close one never opened; 680, 1105 open one
  never closed; 681, 879, 1373 open two and close
  one; kept. 985 starts with a small letter.
- Lines 527, 1107 and 1302 keep their leading `*`.
- Terms: մաշկեակ → թիկնոց; հաճամաթ →
  արյունառություն; the Grabar names of God Է and
  Գոյ kept as names; Պենտեկոստե; Ճրագալույց,
  Տյառնընդառաջ, Նոր կիրակի kept.

## Part 18 · Գլուխ ՃԾԶ–ՃԿԱ (sermons 156–161)

The coming of the Holy Spirit, the building of
Tatev, the indexes and the colophon. Translated by
Claude (Claude Opus 5.5), 2026-12-22.

- Lines 3–134 (ՃԾԶ, by another author): Lk 12:49
  «Հուր եկի արկանել յերկիր»; the seven lamps and
  the seven gifts against the seven deadly sins;
  how the fire is lit (flint, steel, tinder: Christ,
  the nails, the crown of thorns) and three ways it
  goes out; six reasons the Spirit came as fire
  (the broken bell recast, the king who burns the
  fortress, the old law and the new, the jubilee,
  silver tried seven times, Abel and Cain, the two
  travellers and the three houses).
- Lines 136–267 (ՃԾԷ): the same verse; the farmer
  who burns the forest; the Church as the garden
  kept by the fiery sword (milk on the fire and the
  flies); four signs of the fire in the heart; why
  tongues (three cities and three tongues, Ezekiel's
  river to the ankles, knees, loins and neck, four
  properties of the tongue, six tongues the unclean
  spirit loves and six the Holy Spirit loves); seven
  properties of fire and the seven gifts.
- Lines 269–397 (ՃԾԸ): Acts 2:3; the upper and the
  lower fire, two loves, five differences; the old
  coin melted down (the old law and the Pharisees'
  additions); four ways love is like fire; gifts as
  a sign of love, five ways the world's love is
  false; five things the soul does for the body and
  the Spirit for man (Ps 103:29–30).
- Lines 399–486 (ՃԾԹ): «Երեւեցան նոցա բաժանեալ
  լեզուք»; five signs of a full vessel; four things
  a jar needs before it is filled; six ways the
  apostles made ready; three times they received the
  Spirit; the Spirit as seal, pledge and anointing
  (four signs of oil).
- Lines 488–689 (ՃԿ): Acts 2:4; the king's four
  feasts; when (by day, the fiftieth day, the third
  hour), where (Jerusalem, the house, the upper
  room), by what signs (sound and sight, fire and
  tongues, the dove and the breath), the tongues of
  all nations; the seven gifts against the seven
  sins and as guards of the soul's three powers;
  Samson and the seven locks.
- Lines 691–721 (ՃԿԱ): bishop Hovhannes of Syunik,
  a poor boy from Norashen who fled to Tatev; the
  angel's plan of the cathedral of Peter and Paul,
  begun in the Armenian year 344 under king Smbat,
  prince Ashot and Catholicos Gevorg Garnetsi; its
  measures, the column of the Trinity, the buildings
  of the monastery; the consecration with king
  Smbat, Catholicos Hovhannes, Gagik of Vaspurakan
  and Catholicos Simeon of Albania; the bishop's
  dream of Peter with the key and Paul with the
  book.
- Lines 723–882: the list of chapters of the volume
  (titles as printed, with their numbers).
- Lines 883–1400: the alphabetical index of notable
  passages, with page numbers; the single-letter
  lines (Բ, Գ, Դ ...) stay as they are.
- Lines 1402–1432: the colophon of the 1740
  Constantinople edition (Armenian year ՌՃՁԹ,
  10 December) by Mahtesi Shahnazar, his four
  reasons for printing, the Summer volume promised,
  the names of his family, the printer Abraham of
  Thrace, the typesetter Tiratsu Anton, Ignatios,
  the illuminator Barsegh, and the corrector
  Martiros.

## Notes on the text · Part 18

- No `։` lacked a space after it. The two indexes
  (Digilib lines 34–711) were not split: one entry
  to a line, no blank lines, as in Digilib.
- The indexes are translated entry by entry in
  their Grabar order, so the modern entries are not
  in alphabetical order; the page numbers are kept
  as printed (the chapter list has 21 for the first
  sermon and 16 for 126, and skips 28 and 157). Line
  878 `Սուրբ Հո` is cut short in the Grabar; kept
  as «Սուրբ Հո...». Lines 962 and 1160 open a « that
  is never closed; line 1005 has no space before the
  page number; kept.
- Readings of slips: 82 `կային երկրագործէր` as
  Cain was a farmer; 83 `ի կոյսն` as Cain; 85
  `ի ջոյց` as իջոյց; 95 `ստանայի` as սատանայի; 185
  `զանիւ r ծննդեան` (a Latin r in the source) as the
  wheel of birth; 409 `ամանն Իսրայելի է` as «if the
  vessel is full» (լի է); 429 `կա մի` as կամի; 464
  reads «ով այս կնիքով կնքված է» as printed, though
  the sense wants «not sealed»; 331 and 332
  `գործելեացն`, `գործելի` read as coals
  (ածուխների); 680 `Ղումայն Սամփսոնի Գալիլա` as
  Samson's wife Գալիլա (Delilah), the name kept as
  printed.
- Repeated or odd passages kept: 355 repeats «loves
  someone in wealth» twice; 364 says the Spirit does
  «things» with no number (the soul does five); 405
  announces the fourth point as «how the Spirit is
  life», but 459 treats it as how the Spirit seals;
  583 has the near/far contrast unfinished.
- Unclear, kept in Armenian letters: 704
  `Բաղսձագիկ` (a place name); 708 `Գաղատոսաշէն`
  («գաղատոսաշեն»); 709 the two columns `Բոյսն ու
  Յարքումը` (Jachin and Boaz) as printed; the
  height «հարյուր կանգուն» as printed.
- Line 1421 keeps its leading `*`.
- Terms: Ավագ երկուշաբթի ... Ավագ ուրբաթ for the
  days of Holy Week; Տյառնընդառաջ, Ծաղկազարդ, Նոր
  կիրակի, Պենտեկոստե; մահտեսի, տիրացու kept.
