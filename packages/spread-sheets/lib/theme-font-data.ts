// [headingFont, bodyFont, heading script fallbacks, body script fallbacks], read
// from the trial through `ThemeFonts.X.toJSON()` (black-box observation). The two
// table strings are '|'-separated 'script=typeface' entries in the reference order.
export const FONT_DATA: Record<string, [string, string, string, string]> = {
  Office: [
    'Calibri Light',
    'Calibri',
    'Jpan=游ゴシック Light|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Times New Roman|Hebr=Times New Roman|Thai=Tahoma|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur|Geor=Sylfaen',
    'Jpan=游ゴシック|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Arial|Hebr=Arial|Thai=Tahoma|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur|Geor=Sylfaen',
  ],
  Office2007: [
    'Cambria',
    'Calibri',
    'Jpan=ＭＳ Ｐゴシック|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Times New Roman|Hebr=Times New Roman|Thai=Tahoma|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
    'Jpan=ＭＳ Ｐゴシック|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Arial|Hebr=Arial|Thai=Tahoma|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
  ],
  LucidaBook: [
    'Lucida Sans',
    'Book Antiqua',
    'Grek=Arial|Cyrl=Arial|Jpan=HG丸ｺﾞｼｯｸM-PRO|Hang=휴먼옛체|Hans=黑体|Hant=微軟正黑體|Arab=Tahoma|Hebr=Levenim MT|Thai=FreesiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Grek=Times New Roman|Cyrl=Times New Roman|Jpan=HG明朝B|Hang=돋움|Hans=宋体|Hant=新細明體|Arab=Times New Roman|Hebr=David|Thai=EucrosiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  Verdana: [
    'Verdana',
    'Verdana',
    'Jpan=ＭＳ ゴシック|Hang=굴림|Hans=微软雅黑|Hant=微軟正黑體|Arab=Tahoma|Hebr=Tahoma|Thai=FreesiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Verdana|Uigh=Microsoft Uighur',
    'Jpan=ＭＳ ゴシック|Hang=굴림|Hans=微软雅黑|Hant=微軟正黑體|Arab=Tahoma|Hebr=Tahoma|Thai=FreesiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Verdana|Uigh=Microsoft Uighur',
  ],
  LucidaSansUnicode: [
    'Lucida Sans Unicode',
    'Lucida Sans Unicode',
    'Jpan=ＭＳ Ｐゴシック|Hang=맑은 고딕|Hans=黑体|Hant=微軟正黑體|Arab=Arial|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Uigh=Microsoft Uighur',
    'Jpan=ＭＳ Ｐゴシック|Hang=맑은 고딕|Hans=黑体|Hant=微軟正黑體|Arab=Arial|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Uigh=Microsoft Uighur',
  ],
  Georgia: [
    'Georgia',
    'Georgia',
    'Jpan=ＭＳ Ｐゴシック|Hang=돋움|Hans=方正舒体|Hant=微軟正黑體|Arab=Arial|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
    'Jpan=ＭＳ Ｐ明朝|Hang=바탕|Hans=方正舒体|Hant=新細明體|Arab=Times New Roman|Hebr=Times New Roman|Thai=Angsana New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  CenturySchoolbook: [
    'Century Schoolbook',
    'Century Schoolbook',
    'Jpan=ＭＳ Ｐ明朝|Hang=휴먼매직체|Hans=华文楷体|Hant=新細明體|Arab=Times New Roman|Hebr=Times New Roman|Thai=KodchiangUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
    'Jpan=ＭＳ Ｐ明朝|Hang=휴먼매직체|Hans=宋体|Hant=新細明體|Arab=Times New Roman|Hebr=Times New Roman|Thai=KodchiangUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  BookmanGillSansMT: [
    'Bookman Old Style',
    'Gill Sans MT',
    'Grek=Cambria|Cyrl=Cambria|Jpan=HG明朝E|Hang=돋움|Hans=宋体|Hant=標楷體|Arab=Times New Roman|Hebr=Times New Roman|Thai=Browallia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
    'Grek=Calibri|Cyrl=Calibri|Jpan=ＭＳ Ｐゴシック|Hang=맑은 고딕|Hans=华文新魏|Hant=新細明體|Arab=Arial|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
  ],
  Constantia: [
    'Constantia',
    'Constantia',
    'Jpan=HG明朝E|Hang=궁서|Hans=华文新魏|Hant=標楷體|Arab=Times New Roman|Hebr=Times New Roman|Thai=Browallia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
    'Jpan=HG明朝E|Hang=궁서|Hans=华文新魏|Hant=標楷體|Arab=Times New Roman|Hebr=Times New Roman|Thai=Browallia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  GillSansMT: [
    'Gill Sans MT',
    'Gill Sans MT',
    'Grek=Corbel|Cyrl=Corbel|Jpan=HGｺﾞｼｯｸE|Hang=휴먼매직체|Hans=华文中宋|Hant=微軟正黑體|Arab=Majalla UI|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Grek=Corbel|Cyrl=Corbel|Jpan=HGｺﾞｼｯｸE|Hang=HY엽서L|Hans=华文中宋|Hant=微軟正黑體|Arab=Majalla UI|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
  ],
  FranklinGothicArial: [
    'Franklin Gothic Book',
    'Arial',
    'Jpan=ＭＳ Ｐゴシック|Hang=HY견고딕|Hans=宋体|Hant=微軟正黑體|Arab=Tahoma|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
    'Jpan=HGｺﾞｼｯｸM|Hang=HY중고딕|Hans=黑体|Hant=微軟正黑體|Arab=Tahoma|Hebr=Levenim MT|Thai=LilyUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
  ],
  FranklinGothic: [
    'Franklin Gothic Medium',
    'Franklin Gothic Book',
    'Jpan=HG創英角ｺﾞｼｯｸUB|Hang=돋움|Hans=隶书|Hant=微軟正黑體|Arab=Tahoma|Hebr=Aharoni|Thai=LilyUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
    'Jpan=HGｺﾞｼｯｸE|Hang=돋움|Hans=华文楷体|Hant=微軟正黑體|Arab=Tahoma|Hebr=Aharoni|Thai=LilyUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
  ],
  TrebuchetGeorgia: [
    'Trebuchet MS',
    'Georgia',
    'Jpan=HGｺﾞｼｯｸM|Hang=맑은 고딕|Hans=方正姚体|Hant=微軟正黑體|Arab=Tahoma|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Jpan=HG明朝B|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Arial|Hebr=Times New Roman|Thai=Angsana New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  CenturyGothic: [
    'Century Gothic',
    'Century Gothic',
    'Jpan=HGｺﾞｼｯｸM|Hang=HY중고딕|Hans=幼圆|Hant=微軟正黑體|Arab=Tahoma|Hebr=Gisha|Thai=DilleniaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Jpan=ＭＳ ゴシック|Hang=HY중고딕|Hans=幼圆|Hant=微軟正黑體|Arab=Tahoma|Hebr=Gisha|Thai=DilleniaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Verdana|Uigh=Microsoft Uighur',
  ],
  FranklinGothicPerpetua: [
    'Franklin Gothic Book',
    'Perpetua',
    'Grek=Calibri|Cyrl=Calibri|Jpan=HGｺﾞｼｯｸM|Hang=바탕|Hans=幼圆|Hant=微軟正黑體|Arab=Tahoma|Hebr=Aharoni|Thai=LilyUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Grek=Cambria|Cyrl=Cambria|Jpan=HG創英ﾌﾟﾚｾﾞﾝｽEB|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Times New Roman|Hebr=Aharoni|Thai=EucrosiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  CalibriConstantia: [
    'Calibri',
    'Constantia',
    'Jpan=ＭＳ Ｐゴシック|Hang=HY중고딕|Hans=隶书|Hant=微軟正黑體|Arab=Traditional Arabic|Hebr=Arial|Thai=Cordia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
    'Jpan=HGP明朝E|Hang=HY신명조|Hans=宋体|Hant=新細明體|Arab=Majalla UI|Hebr=David|Thai=Browallia New|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  Rockwell: [
    'Rockwell',
    'Rockwell',
    'Grek=Cambria|Cyrl=Cambria|Jpan=HG明朝B|Hang=바탕|Hans=方正姚体|Hant=微軟正黑體|Arab=Times New Roman|Hebr=David|Thai=JasmineUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
    'Grek=Cambria|Cyrl=Cambria|Jpan=HG明朝B|Hang=바탕|Hans=方正姚体|Hant=標楷體|Arab=Times New Roman|Hebr=David|Thai=JasmineUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=MoolBoran|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Times New Roman|Uigh=Microsoft Uighur',
  ],
  TwCenMT: [
    'Tw Cen MT',
    'Tw Cen MT',
    'Grek=Calibri|Cyrl=Calibri|Jpan=HGPｺﾞｼｯｸE|Hang=HY얕은샘물M|Hans=华文仿宋|Hant=微軟正黑體|Arab=Arial|Hebr=Levenim MT|Thai=FreesiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Grek=Calibri|Cyrl=Calibri|Jpan=HGPｺﾞｼｯｸE|Hang=HY얕은샘물M|Hans=华文仿宋|Hant=微軟正黑體|Arab=Arial|Hebr=Levenim MT|Thai=FreesiaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
  ],
  ConsolasCorbel: [
    'Consolas',
    'Corbel',
    'Jpan=HG丸ｺﾞｼｯｸM-PRO|Hang=HY중고딕|Hans=华文楷体|Hant=新細明體|Arab=Tahoma|Hebr=Levenim MT|Thai=DilleniaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Jpan=HGｺﾞｼｯｸM|Hang=맑은 고딕|Hans=宋体|Hant=新細明體|Arab=Tahoma|Hebr=Miriam|Thai=DilleniaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
  ],
  Corbel: [
    'Corbel',
    'Corbel',
    'Jpan=HGｺﾞｼｯｸM|Hang=HY엽서L|Hans=华文楷体|Hant=新細明體|Arab=Tahoma|Hebr=Miriam|Thai=DilleniaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
    'Jpan=HGｺﾞｼｯｸM|Hang=HY엽서L|Hans=华文楷体|Hant=新細明體|Arab=Tahoma|Hebr=Miriam|Thai=DilleniaUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
  ],
  TrebuchetMS: [
    'Trebuchet MS',
    'Trebuchet MS',
    'Jpan=HG丸ｺﾞｼｯｸM-PRO|Hang=HY그래픽M|Hans=黑体|Hant=微軟正黑體|Arab=Tahoma|Hebr=Gisha|Thai=IrisUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Tahoma|Uigh=Microsoft Uighur',
    'Jpan=HG丸ｺﾞｼｯｸM-PRO|Hang=HY그래픽M|Hans=华文新魏|Hant=微軟正黑體|Arab=Tahoma|Hebr=Gisha|Thai=IrisUPC|Ethi=Nyala|Beng=Vrinda|Gujr=Shruti|Khmr=DaunPenh|Knda=Tunga|Guru=Raavi|Cans=Euphemia|Cher=Plantagenet Cherokee|Yiii=Microsoft Yi Baiti|Tibt=Microsoft Himalaya|Thaa=MV Boli|Deva=Mangal|Telu=Gautami|Taml=Latha|Syrc=Estrangelo Edessa|Orya=Kalinga|Mlym=Kartika|Laoo=DokChampa|Sinh=Iskoola Pota|Mong=Mongolian Baiti|Viet=Arial|Uigh=Microsoft Uighur',
  ],
};
