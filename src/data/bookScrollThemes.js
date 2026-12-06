/**
 * Four Bespoke Book-Cover & Pull-to-Reveal Tassel Scroll Themes for Wisal
 * 1. rose-blush     — Blush pink & maroon with falling rose petals
 * 2. royal-marigold — Deep crimson & saffron gold with golden petals
 * 3. midnight-gold  — Night-sky navy with drifting golden stardust
 * 4. ivory-sage     — Soft ivory & sage green with drifting leaves
 */

export const BOOK_SCROLL_THEMES = {
  'rose-blush': {
    themeClass: 'bs-theme-rose-blush',
    invitationId: 'inv_rose_blush',
    slug: 'rose-blush',
    coverTitle: 'دعوة زفاف',
    coverSub: 'أفراح آل المنشاوي وآل شوقي',
    monogram: 'ز·ر',
    groom: {
      name: 'زياد',
      parents: 'نجل أ. حسام المنشاوي وحرمه'
    },
    bride: {
      name: 'ريم',
      parents: 'كريمة د. طارق شوقي وحرمه'
    },
    inviteLine: 'يسعدنا ويشرفنا دعوتكم لمشاركتنا فرحة العمر في حفل زفافنا',
    wedding: {
      datetime: '2027-01-28T19:30:00+02:00',
      dow: 'الخميس',
      day: '٢٨',
      month: 'يناير',
      year: '٢٠٢٧',
      timeLabel: 'تبدأ الزفّة الساعة ٧:٣٠ مساءً',
      seeYou: 'ننتظركم بكل حب يوم الخميس، ٢٨ يناير ٢٠٢٧'
    },
    heroPhoto: '/img/rosearch/arch-pink-roses.webp',
    music: '/audio/veil.mp3',
    petalColors: ['#f4a7b9', '#e8798f', '#fbd3dc'],
    petalShape: 'petal',
    events: [
      {
        name: 'عقد القران',
        icon: 'rings',
        date: 'الخميس ٢٨ يناير',
        time: '٥:٠٠ مساءً',
        place: 'مسجد الشرطة — التجمع الخامس',
        dress: 'أبيض وكريمي هادئ',
        colors: ['#f7e1e6', '#c9a15a']
      },
      {
        name: 'ليلة الحنّة',
        icon: 'henna',
        date: 'الخميس ٢٨ يناير',
        time: '٦:٠٠ مساءً',
        place: 'حديقة فيلا شوقي',
        dress: 'وردي ناعم وزهري',
        colors: ['#fad4de', '#c95172']
      },
      {
        name: 'استقبال الضيوف',
        icon: 'music',
        date: 'الخميس ٢٨ يناير',
        time: '٧:٠٠ مساءً',
        place: 'قاعة الورد — نايل ريتز كارلتون',
        dress: 'أزياء السهرة الرسمية',
        colors: ['#f4dce3', '#8c1d40']
      },
      {
        name: 'الزفّة وحفل الزفاف',
        icon: 'celebrate',
        date: 'الخميس ٢٨ يناير',
        time: '٨:٣٠ مساءً',
        place: 'القاعة الكبرى — نايل ريتز كارلتون',
        dress: 'وردي داكن وذهبي',
        colors: ['#f7a8b3', '#8c1d40']
      }
    ],
    story: [
      { photo: '/img/rosearch/couple-blush.webp', caption: 'أول لقاء وبداية الحكاية', when: '٢٠٢٣' },
      { photo: '/img/rosearch/gate-pink-roses.webp', caption: 'أجمل أيام الخطوبة', when: '٢٠٢٥' },
      { photo: '/img/rosearch/cake-ivory-flowers.webp', caption: 'وعد بالعمر كله', when: '٢٠٢٦' },
      { photo: '/img/wedding/cover.jpg', caption: 'واليوم نبدأ معاً', when: '٢٠٢٧' }
    ],
    reception: {
      title: 'حفل العشاء والزفاف',
      when: 'الخميس، ٢٨ يناير ٢٠٢٧',
      where: 'من الساعة ٧:٣٠ مساءً · القاعة الكبرى — فندق نايل ريتز كارلتون، القاهرة',
      dress: 'أزياء رسمية بألوان هادئة'
    },
    venue: {
      name: 'فندق نايل ريتز كارلتون',
      address: 'ميدان التحرير — كورنيش النيل، القاهرة'
    },
    closing: 'بكل الحب، عائلتا المنشاوي وشوقي',
    families: 'فرحتنا لا تكتمل إلا بحضوركم الغالي'
  },

  'royal-marigold': {
    themeClass: 'bs-theme-royal-marigold',
    invitationId: 'inv_royal_marigold',
    slug: 'royal-marigold',
    coverTitle: 'أفراح ملكية',
    coverSub: 'دعوة زفاف آل الحسيني وآل البدري',
    monogram: 'أ·د',
    groom: {
      name: 'أحمد',
      parents: 'نجل م. خالد الحسيني وحرمه'
    },
    bride: {
      name: 'دينا',
      parents: 'كريمة أ. سامي البدري وحرمه'
    },
    inviteLine: 'يتشرفان بدعوتكم لحضور حفل زفافهما الملكي ومشاركتهما بهجة الليلة',
    wedding: {
      datetime: '2027-01-28T20:00:00+02:00',
      dow: 'الخميس',
      day: '٢٨',
      month: 'يناير',
      year: '٢٠٢٧',
      timeLabel: 'مراسم الزفاف الساعة ٨:٠٠ مساءً',
      seeYou: 'نراكم على خير يوم الخميس، ٢٨ يناير ٢٠٢٧'
    },
    heroPhoto: '/img/ivory/arcade.jpg',
    music: '/audio/pearl.mp3',
    petalColors: ['#f59e0b', '#fbbf24', '#ea580c'],
    petalShape: 'petal',
    events: [
      {
        name: 'كتب الكتاب',
        icon: 'rings',
        date: 'الخميس ٢٨ يناير',
        time: '٤:٣٠ مساءً',
        place: 'مسجد محمد علي — القلعة',
        dress: 'كريمي وذهبي تقليدي',
        colors: ['#fae4b8', '#c8902e']
      },
      {
        name: 'ليلة الحنّة التراثية',
        icon: 'henna',
        date: 'الخميس ٢٨ يناير',
        time: '٦:٣٠ مساءً',
        place: 'ساحة قصر البدري',
        dress: 'ألوان دافئة وزعفراني',
        colors: ['#ffd875', '#d97706']
      },
      {
        name: 'الزفّة الملكية',
        icon: 'celebrate',
        date: 'الخميس ٢٨ يناير',
        time: '٨:٠٠ مساءً',
        place: 'حدائق قصر محمد علي — المنيل',
        dress: 'قرمزي وذهبي ملكي',
        colors: ['#f9c5b4', '#a3120f']
      },
      {
        name: 'العشاء والاحتفال',
        icon: 'dinner',
        date: 'الخميس ٢٨ يناير',
        time: '٩:٣٠ مساءً',
        place: 'القاعة الذهبية — قصر المنيل',
        dress: 'سهرة رسمية',
        colors: ['#f5d79b', '#a3120f']
      }
    ],
    story: [
      { photo: '/img/ivory/gazebo.jpg', caption: 'اللقاء الأول', when: '٢٠٢٢' },
      { photo: '/img/ivory/stairs.jpg', caption: 'خطوات نحو الحلم', when: '٢٠٢٤' },
      { photo: '/img/ivory/walk.jpg', caption: 'أجمل الذكريات', when: '٢٠٢٥' },
      { photo: '/img/ivory/lift.jpg', caption: 'ليلة العمر الملكية', when: '٢٠٢٧' }
    ],
    reception: {
      title: 'حفل الاستقبال الملكي',
      when: 'الخميس، ٢٨ يناير ٢٠٢٧',
      where: 'من الساعة ٨:٠٠ مساءً · حدائق وقاعات قصر محمد علي — المنيل، القاهرة',
      dress: 'أزياء رسمية · لمسات ذهبية'
    },
    venue: {
      name: 'قصر محمد علي — المنيل',
      address: 'شارع السرايا — المنيل، القاهرة'
    },
    closing: 'بكل التقدير والمحبة، عائلتا الحسيني والبدري',
    families: 'حضوركم تاج فرحتنا وبهجة ليلتنا'
  },

  'midnight-gold': {
    themeClass: 'bs-theme-midnight-gold',
    invitationId: 'inv_midnight_gold',
    slug: 'midnight-gold',
    coverTitle: 'ليلة من ذهب',
    coverSub: 'دعوة زفاف مصطفى ولينا',
    monogram: 'م·ل',
    groom: {
      name: 'مصطفى',
      parents: 'نجل أ. شريف عاصم وحرمه'
    },
    bride: {
      name: 'لينا',
      parents: 'كريمة د. عادل نصار وحرمه'
    },
    inviteLine: 'تحت ضوء النجوم، يسعدنا دعوتكم لمشاركتنا ليلة زفافنا الساحرة',
    wedding: {
      datetime: '2027-01-28T20:30:00+02:00',
      dow: 'الخميس',
      day: '٢٨',
      month: 'يناير',
      year: '٢٠٢٧',
      timeLabel: 'تبدأ الأمسية الساعة ٨:٣٠ مساءً',
      seeYou: 'موعدنا تحت النجوم يوم الخميس، ٢٨ يناير ٢٠٢٧'
    },
    heroPhoto: '/img/lune/gate.jpg',
    music: '/audio/velvet-voice.mp3',
    petalColors: ['#f1d79b', '#e6c27a', '#fff3cf'],
    petalShape: 'dust',
    events: [
      {
        name: 'عقد القران',
        icon: 'rings',
        date: 'الخميس ٢٨ يناير',
        time: '٦:٠٠ مساءً',
        place: 'قاعة اللؤلؤة — سانت ريجيس',
        dress: 'كحلي وأبيض أنيق',
        colors: ['#24346b', '#e6c27a']
      },
      {
        name: 'أمسية الترحيب',
        icon: 'music',
        date: 'الخميس ٢٨ يناير',
        time: '٨:٣٠ مساءً',
        place: 'تراس النيل — سانت ريجيس',
        dress: 'سمارت كاجوال ليلي',
        colors: ['#1e2b58', '#d8b26a']
      },
      {
        name: 'حفل الزفاف الكبير',
        icon: 'celebrate',
        date: 'الخميس ٢٨ يناير',
        time: '٨:٣٠ مساءً',
        place: 'القاعة الماسية — فندق سانت ريجيس',
        dress: 'أسود، كحلي، وذهبي',
        colors: ['#1a254d', '#e6c27a']
      },
      {
        name: 'سهرة ما بعد الحفل',
        icon: 'dinner',
        date: 'الخميس ٢٨ يناير',
        time: '١١:٣٠ مساءً',
        place: 'لاونج السماء المفتوح',
        dress: 'أزياء سهرة مريحة',
        colors: ['#283873', '#f1d79b']
      }
    ],
    story: [
      { photo: '/img/lune/scene-couple.jpg', caption: 'تحت ضوء القمر', when: '٢٠٢٣' },
      { photo: '/img/velvet/p1.webp', caption: 'أيام لا تُنسى', when: '٢٠٢٤' },
      { photo: '/img/velvet/p3.webp', caption: 'لحظة الارتباط', when: '٢٠٢٦' },
      { photo: '/img/velvet/p4.webp', caption: 'ليلتنا الذهبية', when: '٢٠٢٧' }
    ],
    reception: {
      title: 'حفل العشاء والسهرة',
      when: 'الخميس، ٢٨ يناير ٢٠٢٧',
      where: 'من الساعة ٨:٣٠ مساءً · القاعة الماسية — فندق سانت ريجيس، كورنيش النيل',
      dress: 'بلاك تاي · كحلي وذهبي'
    },
    venue: {
      name: 'فندق سانت ريجيس القاهرة',
      address: '١١٨٩ كورنيش النيل — بولاق، القاهرة'
    },
    closing: 'بكل الحب، عائلتا عاصم ونصار',
    families: 'نسعد بوجودكم لتضيئوا ليلتنا'
  },

  'ivory-sage': {
    themeClass: 'bs-theme-ivory-sage',
    invitationId: 'inv_ivory_sage',
    slug: 'ivory-sage',
    coverTitle: 'حديقة المريمية',
    coverSub: 'دعوة زفاف خالد ومي',
    monogram: 'خ·م',
    groom: {
      name: 'خالد',
      parents: 'نجل أ. وليد الديب وحرمه'
    },
    bride: {
      name: 'مي',
      parents: 'كريمة أ. أيمن كامل وحرمه'
    },
    inviteLine: 'في أجواء الطبيعة الهادئة، يسعدنا دعوتكم لحضور حفل زفافنا النهاري',
    wedding: {
      datetime: '2027-01-28T16:30:00+02:00',
      dow: 'الخميس',
      day: '٢٨',
      month: 'يناير',
      year: '٢٠٢٧',
      timeLabel: 'يبدأ الحفل الساعة ٤:٣٠ عصراً',
      seeYou: 'نتشوق للقائكم في الحديقة يوم الخميس، ٢٨ يناير ٢٠٢٧'
    },
    heroPhoto: '/templates/sage-garden/p-venue.webp',
    music: '/audio/sage-garden.mp3',
    petalColors: ['#a3b899', '#7f9a74', '#cfdcc5'],
    petalShape: 'leaf',
    events: [
      {
        name: 'عقد القران بالحديقة',
        icon: 'rings',
        date: 'الخميس ٢٨ يناير',
        time: '٤:٣٠ عصراً',
        place: 'جناح الياسمين — الشيخ زايد',
        dress: 'أخضر مريمي وأوف وايت',
        colors: ['#dce3d3', '#4f6b4a']
      },
      {
        name: 'جلسة التصوير والضيافة',
        icon: 'henna',
        date: 'الخميس ٢٨ يناير',
        time: '٥:٣٠ مساءً',
        place: 'الممر الزهري المفتوح',
        dress: 'ألوان طبيعية باستيل',
        colors: ['#e5eadb', '#7f9a74']
      },
      {
        name: 'دخول العروسين',
        icon: 'celebrate',
        date: 'الخميس ٢٨ يناير',
        time: '٦:٣٠ مساءً',
        place: 'حديقة الزيتون الرئيسية',
        dress: 'بيج، شامبين، وزيتوني',
        colors: ['#d8e2ce', '#4f6b4a']
      },
      {
        name: 'العشاء تحت الأضواء',
        icon: 'dinner',
        date: 'الخميس ٢٨ يناير',
        time: '٨:٠٠ مساءً',
        place: 'تراس فيلا الياسمين',
        dress: 'أنيق ومريح للحدائق',
        colors: ['#e9e5d6', '#b59a63']
      }
    ],
    story: [
      { photo: '/templates/sage-garden/p-story.webp', caption: 'بداية الربيع بيننا', when: '٢٠٢٣' },
      { photo: '/templates/sage-garden/p-strip-1.webp', caption: 'ضحكات لا تنتهي', when: '٢٠٢٤' },
      { photo: '/templates/sage-garden/p-strip-2.webp', caption: 'حكاية حب هادئة', when: '٢٠٢٦' },
      { photo: '/templates/sage-garden/p-strip-3.webp', caption: 'إلى الأبد معاً', when: '٢٠٢٧' }
    ],
    reception: {
      title: 'حفل العشاء في الحديقة',
      when: 'الخميس، ٢٨ يناير ٢٠٢٧',
      where: 'من الساعة ٦:٣٠ مساءً · فيلا الياسمين للحدائق — الشيخ زايد، الجيزة',
      dress: 'أوف وايت · مريمي · شامبين'
    },
    venue: {
      name: 'فيلا الياسمين للحدائق',
      address: 'الحي الثامن — الشيخ زايد، الجيزة'
    },
    closing: 'بكل الحب، عائلتا الديب وكامل',
    families: 'بكم تزهر حديقتنا وتكتمل سعادتنا'
  }
};
