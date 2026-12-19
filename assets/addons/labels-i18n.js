/* SERU — localized labels for specialties, governorates and seafarer lists.
   ES5, no dependencies. Usage: SERU_LABELS.spec(key, lang, fallbackAr, fallbackEn) */
(function () {
  'use strict';
  var SPECS = {
    contracts: {
      fr: 'Procurations et contrats', es: 'Poderes y contratos', de: 'Vollmachten und Verträge',
      it: 'Procure e contratti', tr: 'Vekâletname ve sözleşmeler', ru: 'Доверенности и договоры',
      el: 'Πληρεξούσια και συμβάσεις', zh: '授权书与合同', hi: 'मुख्तारनामा और अनुबंध', fil: 'Kapangyarihan at kontrata'
    },
    family: {
      fr: 'Famille et état civil', es: 'Familia y estado civil', de: 'Familie und Personenstand',
      it: 'Famiglia e stato civile', tr: 'Aile ve kişisel haller', ru: 'Семья и гражданское состояние',
      el: 'Οικογένεια και προσωπική κατάσταση', zh: '家庭与身份事务', hi: 'परिवार और व्यक्तिगत स्थिति', fil: 'Pamilya at personal na kalagayan'
    },
    labor: {
      fr: 'Droit du travail', es: 'Derecho laboral', de: 'Arbeitsrecht',
      it: 'Diritto del lavoro', tr: 'İş hukuku', ru: 'Трудовое право',
      el: 'Εργατικό δίκαιο', zh: '劳动法', hi: 'श्रम कानून', fil: 'Batas sa paggawa'
    },
    property: {
      fr: 'Immobilier et baux', es: 'Inmobiliario y alquileres', de: 'Immobilien und Miete',
      it: 'Immobiliare e locazioni', tr: 'Gayrimenkul ve kira', ru: 'Недвижимость и аренда',
      el: 'Ακίνητα και μισθώσεις', zh: '房地产与租赁', hi: 'संपत्ति और किराया', fil: 'Real estate at upa'
    },
    corporate: {
      fr: 'Sociétés et commercial', es: 'Sociedades y comercial', de: 'Gesellschaften und Handel',
      it: 'Società e commerciale', tr: 'Şirketler ve ticaret', ru: 'Компании и коммерция',
      el: 'Εταιρείες και εμπορικό', zh: '公司与商事', hi: 'कंपनी और वाणिज्य', fil: 'Kompanya at komersyal'
    },
    criminal: {
      fr: 'Pénal', es: 'Penal', de: 'Strafrecht',
      it: 'Penale', tr: 'Ceza', ru: 'Уголовное',
      el: 'Ποινικό', zh: '刑事', hi: 'आपराधिक', fil: 'Kriminal'
    },
    admin: {
      fr: 'Administratif et indemnisation', es: 'Administrativo e indemnización', de: 'Verwaltung und Entschädigung',
      it: 'Amministrativo e indennizzi', tr: 'İdari ve tazminat', ru: 'Административное и компенсации',
      el: 'Διοικητικό και αποζημιώσεις', zh: '行政与赔偿', hi: 'प्रशासनिक और मुआवज़ा', fil: 'Administratibo at kabayaran'
    },
    tax: {
      fr: 'Fiscalité et assurances sociales', es: 'Impuestos y seguridad social', de: 'Steuern und Sozialversicherung',
      it: 'Fisco e previdenza', tr: 'Vergi ve sosyal güvenlik', ru: 'Налоги и социальное страхование',
      el: 'Φορολογία και κοινωνική ασφάλιση', zh: '税务与社会保险', hi: 'कर और सामाजिक बीमा', fil: 'Buwis at social insurance'
    },
    compensation: {
      fr: 'Indemnisation et accidents', es: 'Indemnizaciones y accidentes', de: 'Entschädigung und Unfälle',
      it: 'Indennizzi e infortuni', tr: 'Tazminat ve kazalar', ru: 'Компенсации и несчастные случаи',
      el: 'Αποζημιώσεις και ατυχήματα', zh: '赔偿与事故', hi: 'मुआवज़ा और दुर्घटनाएँ', fil: 'Kabayaran at aksidente'
    },
    ip: {
      fr: 'Propriété intellectuelle et marques', es: 'Propiedad intelectual y marcas', de: 'Geistiges Eigentum und Marken',
      it: 'Proprietà intellettuale e marchi', tr: 'Fikri mülkiyet ve markalar', ru: 'Интеллектуальная собственность и товарные знаки',
      el: 'Πνευματική ιδιοκτησία και σήματα', zh: '知识产权与商标', hi: 'बौद्धिक संपदा और ट्रेडमार्क', fil: 'Intellectual property at trademark'
    },
    enforcement: {
      fr: "Exécution des jugements et arbitrage", es: 'Ejecución de sentencias y arbitraje', de: 'Urteilsvollstreckung und Schiedsverfahren',
      it: 'Esecuzione delle sentenze e arbitrato', tr: 'Karar icrası ve tahkim', ru: 'Исполнение решений и арбитраж',
      el: 'Εκτέλεση αποφάσεων και διαιτησία', zh: '判决执行与仲裁', hi: 'निर्णय निष्पादन और मध्यस्थता', fil: 'Pagpapatupad ng hatol at arbitrasyon'
    },
    immigration: {
      fr: 'Immigration et visas', es: 'Inmigración y visados', de: 'Einwanderung und Visa',
      it: 'Immigrazione e visti', tr: 'Göç ve vizeler', ru: 'Иммиграция и визы',
      el: 'Μετανάστευση και βίζες', zh: '移民与签证', hi: 'आव्रजन और वीज़ा', fil: 'Imigrasyon at visa'
    }
  };

  function spec(key, lang, ar, en) {
    if (!key) return '';
    if (lang === 'ar') return ar || '';
    if (lang === 'en') return en || ar || '';
    var row = SPECS[key];
    return (row && row[lang]) || en || ar || '';
  }

  var GOVS = {
    cairo:      { ru: 'Каир', el: 'Κάιρο', zh: '开罗', hi: 'काहिरा' },
    giza:       { ru: 'Гиза', el: 'Γκίζα', zh: '吉萨', hi: 'गीज़ा' },
    alexandria: { ru: 'Александрия', el: 'Αλεξάνδρεια', zh: '亚历山大', hi: 'अलेक्जेंड्रिया' },
    qalyubia:   { ru: 'Кальюбия', el: 'Καλιούμπια', zh: '卡柳比亚', hi: 'कल्यूबिया' },
    sharqia:    { ru: 'Шаркия', el: 'Σαρκία', zh: '谢尔基亚', hi: 'शरक़िया' },
    dakahlia:   { ru: 'Дакахлия', el: 'Ντακάχλια', zh: '达卡赫利亚', hi: 'दक़हलिया' },
    gharbia:    { ru: 'Гарбия', el: 'Γαρμπία', zh: '加尔比亚', hi: 'ग़रबिया' },
    monufia:    { ru: 'Менуфия', el: 'Μενούφια', zh: '梅努菲亚', hi: 'मनूफ़िया' },
    beheira:    { ru: 'Бухейра', el: 'Μπεχέιρα', zh: '布海拉', hi: 'बुहैरा' },
    kafrelsheikh: { ru: 'Кафр-эш-Шейх', el: 'Καφρ ελ Σέιχ', zh: '谢赫村', hi: 'कफ़्र एल-शेख़' },
    damietta:   { ru: 'Дамиетта', el: 'Νταμιέτα', zh: '达米埃塔', hi: 'दम्यात' },
    portsaid:  { ru: 'Порт-Саид', el: 'Πορτ Σάιντ', zh: '塞得港', hi: 'पोर्ट सईद' },
    ismailia:   { ru: 'Исмаилия', el: 'Ισμαηλία', zh: '伊斯梅利亚', hi: 'इस्माइलिया' },
    suez:       { ru: 'Суэц', el: 'Σουέζ', zh: '苏伊士', hi: 'सुएज़' },
    northsinai: { ru: 'Северный Синай', el: 'Βόρειο Σινά', zh: '北西奈', hi: 'उत्तर सिनाई' },
    southsinai: { ru: 'Южный Синай', el: 'Νότιο Σινά', zh: '南西奈', hi: 'दक्षिण सिनाई' },
    benisuef:   { ru: 'Бени-Суэйф', el: 'Μπένι Σουέιφ', zh: '贝尼苏韦夫', hi: 'बनी सुएफ़' },
    fayoum:     { ru: 'Файюм', el: 'Φαγιούμ', zh: '法尤姆', hi: 'फ़य्यूम' },
    minya:      { ru: 'Минья', el: 'Μίνια', zh: '明亚', hi: 'मिन्या' },
    asyut:      { ru: 'Асьют', el: 'Ασιούτ', zh: '艾斯尤特', hi: 'अस्यूत' },
    sohag:      { ru: 'Сохаг', el: 'Σοχάγκ', zh: '索哈杰', hi: 'सोहाग' },
    qena:       { ru: 'Кена', el: 'Κένα', zh: '基纳', hi: 'क़ेना' },
    luxor:      { ru: 'Луксор', el: 'Λούξορ', zh: '卢克索', hi: 'लक्सर' },
    aswan:      { ru: 'Асуан', el: 'Ασουάν', zh: '阿斯旺', hi: 'असवान' }
  };

  function gov(key, lang, ar, en) {
    if (!key) return '';
    if (lang === 'ar') return ar || '';
    var row = GOVS[key];
    if (row && row[lang]) return row[lang];
    return en || ar || '';
  }

  window.SERU_LABELS = { specs: SPECS, spec: spec, govs: GOVS, gov: gov };
})();
