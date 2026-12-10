/* RU / EN switch for anfisa.link.
   Each pair is [ru, en]. Text nodes, alt and aria-label are matched on either
   side (whitespace-normalised) and set to the chosen language. */
(function () {
  var PAIRS = [
    ["Написать в тг", "Message on Telegram"],
    ["Арт-дирекшн", "Art Direction"],
    ["Графический дизайн", "Graphic Design"],
    ["10+ лет", "10+ Years"],
    ["Анфиса Уткина", "Anfisa Utkina"],
    ["Листайте ↓", "Scroll ↓"],
    ["Категории работ", "Work categories"],
    ["Брендинг", "Branding"],
    ["Книги", "Books"],
    ["Другие проекты", "Some Projects"],
    ["Моушн-графика", "Motion graphics"],
    ["Скоро", "Soon"],
    ["Вернуться на главную", "Back to home"],
    ["← Домой", "← Home"],
    ["БРЕНДИНГ", "BRANDING"],
    ["КНИГИ", "BOOKS"],

    ["Группа компаний Урбантех", "Urbantech Group"],
    ["Задача", "Task"],
    ["Ребрендинг без сильных изменений с сохранением идеи логотипа и духа компании.", "A rebrand without big changes that keeps the idea of the logo and the spirit of the company."],
    ["Проблема", "Problem"],
    ["Логотип был устаревшим во всём: начиная от форм, заканчивая цветовыми решениями.", "The logo was outdated in every way, from its shapes to its colours."],
    ["Логотип Урбантех — до и после ребрендинга", "Urbantech logo – before and after the rebrand"],
    ["Решение", "Solution"],
    ["Грубые формы были сглажены, цветовая палитра стала глубже. Логотип стал более дружелюбным для пользователей. Так же был запрос на несколько позиций мерча.", "The rough shapes were smoothed and the colour palette became deeper. The logo became friendlier for users. The client also asked for several merch items."],
    ["Корпоративный рюкзак Урбантех", "Urbantech corporate backpack"],
    ["Брендированный пакет Урбантех и обновлённый знак", "Urbantech branded bag and the updated mark"],
    ["Брендированный служебный автомобиль Урбантех", "Urbantech branded company car"],
    ["Финальный логотип Урбантех", "Final Urbantech logo"],
    ["Поддержание визуального языка Yappy", "Keeping Yappy's visual language"],
    ["в выездных мероприятиях", "at offline events"],
    ["Форум ПМЭФ", "SPIEF forum"],
    ["Чтобы поддержать стиль диджитал-продукта, была придумана инсталляция с подиумом в виде ноутбука, на котором показывались видео авторов Yappy в самом приложении и продукты компаний-партнёров.", "To carry the style of a digital product, we designed an installation with a laptop-shaped podium. It showed videos by Yappy creators inside the app and products of partner companies."],
    ["Стенд Yappy на ПМЭФ — подиум-ноутбук", "Yappy stand at SPIEF – laptop podium"],
    ["Инсталляция Yappy на ПМЭФ — большой экран ноутбука", "Yappy installation at SPIEF – the big laptop screen"],
    ["Музыкальный фестиваль Дикая Мята", "Dikaya Myata music festival"],
    ["Музыкальный лейбл Yappy Music ежегодно участвовал в этом фестивале. Ниже представлена застройка 2024 года. Было сделано множество игровых и зон отдыха. Наш стенд был одним из самых посещаемых за оба дня фестиваля.", "The Yappy Music label took part in this festival every year. Below is the 2024 build: many game and chill-out zones. Our stand was one of the most visited on both days of the festival."],
    ["Зона Yappy Music — гости фестиваля", "Yappy Music zone – festival guests"],
    ["Зона Yappy Music — маяк, общий план", "Yappy Music zone – the lighthouse, wide shot"],
    ["Световая арка Yappy Music", "Yappy Music light arch"],
    ["Зона Yappy Music — сцена и зрители", "Yappy Music zone – stage and audience"],
    ["Световой навес Yappy Music", "Yappy Music light canopy"],
    ["Гонка Шёлковый Путь", "Silk Way Rally"],
    ["«Шёлковый путь» — это международный ралли-марафон, проводимый с 2009 года на территории России. Был разработан дизайн для гоночной машины, которая участвовала в этом ралли в 2024 году.", "The Silk Way is an international rally marathon held in Russia since 2009. I designed the livery of a race car that took part in the 2024 rally."],
    ["3D-визуализация раллийной машины Yappy", "3D render of the Yappy rally car"],
    ["Раллийная машина Yappy на старте «Шёлкового пути»", "Yappy rally car at the Silk Way start"],
    ["Визуальный ряд на концертах артистов и застройка сцен", "Concert visuals and stage design for artists"],
    ["В рамках музыкального лейбла Yappy Music было оформлено несколько застроек сцен для артистов Эри и Маша Мирова.", "For the Yappy Music label I designed several stages for the artists Eri and Masha Mirova."],
    ["Сценография «Маша Мирова» — 3D-макет сцены", "Masha Mirova stage design – 3D mock-up"],
    ["Сценография «Маша Мирова» — кадр с концерта", "Masha Mirova stage design – concert shot"],
    ["Концертная застройка артистки Эри — портрет", "Eri concert stage – portrait"],
    ["Концертная застройка артистки Эри — общий план", "Eri concert stage – wide shot"],
    ["Визуальный ряд для медиафасада Гидропроект", "Visuals for the Gidroproekt media facade"],
    ["Медиафасад Гидропроект — Yappy Music, Собачий Lie", "Gidroproekt media facade – Yappy Music, Sobachiy Lie"],
    ["Медиафасад Гидропроект — «Всё в Yappy»", "Gidroproekt media facade – «Everything in Yappy»"],
    ["Медиафасад Гидропроект — «Качай Yappy»", "Gidroproekt media facade – «Download Yappy»"],

    ["Книга «Доберман и его взгляды»", "Book «The Doberman and His Views»"],
    ["Обложка книги «Доберман»", "Cover of the Doberman book"],
    ["Главы книги: 2, 3, 4, 5", "Book chapters 2, 3, 4, 5"],
    ["Разворот «3 месяца»", "Spread «3 months»"],
    ["Развороты со взрослыми доберманами", "Spreads with adult Dobermans"],
    ["Развороты «4 и 5 месяцев»", "Spreads «4 and 5 months»"],
    ["Разворот со щенком и игрушкой", "Spread with a puppy and a toy"],
    ["Книга «A look at the History, Evolution, and Impact of Sneakers»", "Book «A look at the History, Evolution, and Impact of Sneakers»"],
    ["Обложки книги о кроссовках", "Covers of the sneaker book"],
    ["Мозаика разворотов книги о кроссовках", "Spreads of the sneaker book"],
    ["И ещё немного книг…", "And a few more books…"],
    ["Стопка книг про архитектуру", "A stack of architecture books"],
    ["Разворот с текстовыми колонками", "Spread with text columns"],
    ["Разворот «Истоки 1903»", "Spread «Origins 1903»"],
    ["Разворот «Леонардо да Винчи» — портрет", "Leonardo da Vinci spread – portrait"],
    ["Разворот «Леонардо да Винчи» — анатомия", "Leonardo da Vinci spread – anatomy"],
    ["Обложка «Леонардо да Винчи / лёгкие и дыхание»", "Cover «Leonardo da Vinci / lungs and breathing»"],
    ["Разворот «Разыскивается злобный тролль»", "Spread «Wanted: an evil troll»"],

    ["KARTEL — витрина магазина", "KARTEL – shop window"],
    ["KARTEL — худи на вешалках", "KARTEL – hoodies on hangers"],
    ["KARTEL — стакан с фирменным знаком", "KARTEL – cup with the brand mark"],
    ["KARTEL — настенная роспись", "KARTEL – wall mural"],
    ["KARTEL — серебристые куртки", "KARTEL – silver jackets"],
    ["KARTEL — прозрачная сумка", "KARTEL – clear bag"],
    ["Joki Joya — постер «Мир вокруг нас»", "Joki Joya – «The World Around Us» poster"],
    ["Joki Joya — коробка «Мнемониксы»", "Joki Joya – «Mnemonics» box"],
    ["Ролл-апы", "Roll-ups"],
    ["Joki Joya — ролл-ап 1", "Joki Joya – roll-up 1"],
    ["Joki Joya — ролл-ап 2", "Joki Joya – roll-up 2"],
    ["Joki Joya — ролл-ап 3", "Joki Joya – roll-up 3"],

    ["Детская онлайн-школа Joki Joya", "Joki Joya online school for kids"],
    ["Редизайн сайта + сделать онлайн-платформу", "Redesign the website + build an online platform"],
    ["для обучения детей", "for teaching kids"],
    ["Результаты", "Results"],
    ["Выручка компании", "Company revenue"],
    ["Количество лидов", "Number of leads"],
    ["Joki Joya — онлайн-школа для детей 1-4 класса", "Joki Joya – online school for grades 1–4"],
    ["Онлайн-школа для чемпионов!", "An online school for champions!"],
    ["Дошкольная подготовка для детей 4-7 лет", "Pre-school classes for ages 4–7"],
    ["Интерфейс сайта отпугивал потенциальных клиентов. Он был успешен среди узкого круга пользователей, уже знакомых со школой, но масштабировать такой продукт — сложно.", "The website interface scared potential clients away. It worked for a small circle of users who already knew the school, but such a product is hard to scale."],
    ["Joki Joya — репетиторство для детей 4-12 лет", "Joki Joya – tutoring for ages 4–12"],
    ["Почему родители выбирают Joki Joya", "Why parents choose Joki Joya"],
    ["Репетиторы Joki Joya", "Joki Joya tutors"],
    ["Онлайн-школа / Репетиторство / Дошкольная подготовка", "Online school / Tutoring / Pre-school"],
    ["Заказчик не знал что он хочет увидеть. Была лишь фраза:", "The client did not know what they wanted to see. There was only one line:"],
    ["«Сделай красиво и для детей, и для родителей»", "«Make it beautiful for both kids and parents»"],
    ["Сфера не молодая. Казалось что у конкурентов есть уже все визуальные решения", "The field is not new. It seemed the competitors already had every visual solution"],
    ["Joki Joya — обучение", "Joki Joya – learning"],
    ["Онлайн-школа методики", "Online school methods"],
    ["Дошкольная подготовка программа", "Pre-school programme"],
    ["Так же сложность заключалась в том, что у компании было слишком много продуктов (онлайн-школа, репетиторы, дошкольная подготовка, курсы, мерч, настольные игры и прочее) которые нужно было отобразить на сайте.", "Another difficulty: the company had too many products to show on the website (online school, tutors, pre-school, courses, merch, board games and more)."],
    ["Стоимость участия / Записаться на бесплатный урок", "Price / Book a free lesson"],
    ["Магия английского: 50 новых слов за 60 минут", "The magic of English: 50 new words in 60 minutes"],
    ["Итоги за год:", "Results for the year:"],
    ["сделали 54 страницы сайта + 6 тематических акционных лендингов", "54 website pages + 6 themed promo landing pages"],
    ["количество лидов возросло в два раза", "the number of leads doubled"],
    ["количество выручки увеличилось в 3 раза", "revenue grew 3 times"],
    ["Чёрная пятница — Joki Joya", "Black Friday – Joki Joya"],
    ["Новогодние предложения", "New Year offers"],
    ["Подарки для самых любимых — курсы Joki Joya", "Gifts for your loved ones – Joki Joya courses"],
    ["Приложение вертикальных видео Yappy", "Yappy vertical-video app"],
    ["Сделать лендинги для основного сайта", "Build landing pages for the main website"],
    ["Лиды", "Leads"],
    ["Всё творится в Yappy", "It all happens in Yappy"],
    ["Сообщество авторов Yappy", "The Yappy creator community"],
    ["Кастинги в проекты Yappy", "Castings for Yappy projects"]
  ];
  var CV = { ru: "assets/CV_Utkina.pdf", en: "assets/CV_Utkina_EN.pdf" };

  var norm = function (s) { return s.replace(/\s+/g, " ").trim(); };
  var index = {};
  PAIRS.forEach(function (p) { index[norm(p[0])] = p; index[norm(p[1])] = p; });

  var nodes = [], attrs = [];
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var n;
  while ((n = walker.nextNode())) {
    var p = index[norm(n.nodeValue)];
    if (p) {
      var m = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
      nodes.push({ node: n, pair: p, pre: m[1], post: m[2] });
    }
  }
  document.querySelectorAll("[alt],[aria-label]").forEach(function (el) {
    ["alt", "aria-label"].forEach(function (a) {
      var v = el.getAttribute(a);
      if (v && index[norm(v)]) attrs.push({ el: el, attr: a, pair: index[norm(v)] });
    });
  });

  function apply(lang) {
    var i = lang === "ru" ? 0 : 1;
    nodes.forEach(function (x) { x.node.nodeValue = x.pre + x.pair[i] + x.post; });
    attrs.forEach(function (x) { x.el.setAttribute(x.attr, x.pair[i]); });
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-cv]").forEach(function (a) { a.href = CV[lang]; });
    document.querySelectorAll("[data-lang]").forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-lang") === lang);
      a.setAttribute("aria-pressed", a.getAttribute("data-lang") === lang ? "true" : "false");
    });
    try { localStorage.setItem("lang", lang); } catch (e) {}
  }

  var saved = null;
  var q = (location.search.match(/[?&]lang=(ru|en)/) || [])[1];
  try { saved = q || localStorage.getItem("lang"); } catch (e) { saved = q || null; }
  var lang = saved || ((navigator.language || "").toLowerCase().indexOf("ru") === 0 ? "ru" : "en");
  document.querySelectorAll("[data-lang]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); apply(a.getAttribute("data-lang")); });
  });
  apply(lang);
})();
