(function () {
  "use strict";

  const {
    agents,
    weapons,
    roles,
    maps = [],
    skins: skinData = null,
  } = window.VALO_DATA;

  const SKINS = skinData && Array.isArray(skinData.skins) ? skinData.skins : [];
  const SKIN_TIERS =
    skinData && Array.isArray(skinData.tiers) && skinData.tiers.length
      ? skinData.tiers
      : [{ id: "", name: "Стандартный скин", short: "Стандарт", color: "#8b949e", rank: -1 }];

  const skinsByWeapon = new Map();
  const skinById = new Map();
  const skinTierById = new Map();
  SKIN_TIERS.forEach((tier) => skinTierById.set(tier.id, tier));
  SKINS.forEach((skin) => {
    skinById.set(skin.id, skin);
    if (!skinsByWeapon.has(skin.weapon)) skinsByWeapon.set(skin.weapon, []);
    skinsByWeapon.get(skin.weapon).push(skin);
  });

  const CATEGORY_LABELS = {
    Sidearm: "Пистолеты",
    SMG: "ПП",
    Shotgun: "Дробовики",
    Rifle: "Винтовки",
    Sniper: "Снайперские",
    Heavy: "Тяжёлое",
    Melee: "Ножи",
  };

  const CATEGORY_ORDER = ["Sidearm", "SMG", "Shotgun", "Rifle", "Sniper", "Heavy", "Melee"];

  const SLOT_KEY = {
    Grenade: "C",
    Ability1: "Q",
    Ability2: "E",
    Ultimate: "X",
    Passive: "P",
  };

  // Порядок ролей в фильтре — как в макете: Дуэлянт, Зачинщик, Страж, Специалист.
  const ROLE_ORDER = [
    "dbe8757e-9e92-4ed4-b39f-9dfc589691d4",
    "1b47567f-8f7b-444b-aae3-b0c634622d10",
    "5fc02f99-4091-4486-a531-98459a3e95e9",
    "4ee40330-ecdd-4f2f-98a8-eb1243428373",
  ];

  // Короткая характеристика роли для подписи на карточке агента.
  const ROLE_TAGLINE = {
    "dbe8757e-9e92-4ed4-b39f-9dfc589691d4": "мобильность и риск",
    "1b47567f-8f7b-444b-aae3-b0c634622d10": "вход и информация",
    "5fc02f99-4091-4486-a531-98459a3e95e9": "защита флангов",
    "4ee40330-ecdd-4f2f-98a8-eb1243428373": "контроль пространства",
  };

  const TEAM_SIZE = 5;

  // Закупка: ориентировочные цены способностей (сигнатурная E бесплатна).
  const ECO_MODES = ["auto", "eco", "force", "full"];
  const ECO_MODE_TITLES = {
    eco: "Эко-раунд",
    force: "Форс-закуп",
    full: "Фулл-закуп",
  };
  const SHIELD_OPTIONS = {
    none: { name: "Без щитов", cost: 0 },
    light: { name: "Лёгкие щиты", cost: 400 },
    heavy: { name: "Тяжёлые щиты", cost: 1000 },
  };
  const ABILITY_COST = {
    Grenade: 200,
    Ability1: 200,
    Ability2: 0,
    Ultimate: 0,
    Passive: 0,
  };

  // Испытания на раунд. Чтобы добавить новое — просто допиши объект в массив.
  const CHALLENGES = [
    {
      id: "pistol-round",
      tag: "Оружие",
      title: "Пистолетный раунд",
      text: "Никакого основного оружия: весь раунд играй только пистолетами.",
    },
    {
      id: "one-gun",
      tag: "Оружие",
      title: "Один ствол навсегда",
      text: "Выбери оружие в начале раунда и не меняй его до конца — даже на подобранное.",
    },
    {
      id: "sniper-patrol",
      tag: "Оружие",
      title: "Снайперский патруль",
      text: "Весь раунд играй только со снайперской винтовкой. Нет снайперки — бери Sheriff.",
    },
    {
      id: "shotgun-close",
      tag: "Оружие",
      title: "Дробовик в упор",
      text: "Возьми Shorty, Judge или Bucky и не стреляй с дистанции дальше восьми метров.",
    },
    {
      id: "polite-shooter",
      tag: "Точность",
      title: "Вежливый стрелок",
      text: "Не стреляй первым: открывай огонь только после первого выстрела врага.",
    },
    {
      id: "single-fire",
      tag: "Точность",
      title: "Только одиночными",
      text: "Стреляй исключительно одиночными выстрелами, без автоматического огня.",
    },
    {
      id: "no-ads",
      tag: "Точность",
      title: "Без прицела",
      text: "Не используй прицеливание (ПКМ) до конца раунда.",
    },
    {
      id: "jump-kill",
      tag: "Точность",
      title: "В прыжке",
      text: "Сделай хотя бы одно убийство, находясь в прыжке.",
    },
    {
      id: "no-scope",
      tag: "Точность",
      title: "No-scope",
      text: "Сделай убийство со снайперской винтовки без прицеливания.",
    },
    {
      id: "eco-round",
      tag: "Экономика",
      title: "Экономный раунд",
      text: "Не покупай ничего в этом раунде — играй тем, что осталось с прошлого.",
    },
    {
      id: "no-armor",
      tag: "Экономика",
      title: "Без брони",
      text: "Не покупай броню, даже если кредитов хватает.",
    },
    {
      id: "budget-1000",
      tag: "Экономика",
      title: "Бюджет 1000",
      text: "Потрать в этом раунде не больше 1000 кредитов.",
    },
    {
      id: "walk-only",
      tag: "Движение",
      title: "Только шагом",
      text: "Не отпускай Shift: весь раунд двигайся только шагом, без бега.",
    },
    {
      id: "crouch-round",
      tag: "Движение",
      title: "На корточках",
      text: "Проведи весь раунд на корточках: ни бега, ни прыжков.",
    },
    {
      id: "ability-kill",
      tag: "Способности",
      title: "Сила способностей",
      text: "Убей хотя бы одного врага способностью или ультимейтом, не стреляя в него.",
    },
    {
      id: "ult-in-play",
      tag: "Способности",
      title: "Ультимейт в бой",
      text: "Используй ультимейт до конца раунда, как только он накопится.",
    },
    {
      id: "no-flash",
      tag: "Способности",
      title: "Без флешек",
      text: "Не используй ослепляющие способности весь раунд.",
    },
    {
      id: "anchor",
      tag: "Позиция",
      title: "Якорь",
      text: "Выбери точку A или B в начале раунда и не покидай её до конца.",
    },
    {
      id: "swap-site",
      tag: "Позиция",
      title: "Смена точки",
      text: "Начни раунд на одной точке, а через 30 секунд обязательно перейди на другую.",
    },
    {
      id: "back-to-back",
      tag: "Команда",
      title: "Спина к спине",
      text: "Держись не дальше пяти метров от ближайшего союзника весь раунд.",
    },
    {
      id: "smg-round",
      tag: "Оружие",
      title: "ПП-раунд",
      text: "Весь раунд стреляй только из Stinger или Spectre.",
    },
    {
      id: "heavy-caliber",
      tag: "Оружие",
      title: "Тяжёлый калибр",
      text: "Возьми Ares или Odin и не меняй пулемёт до конца раунда.",
    },
    {
      id: "sheriff-loyalty",
      tag: "Оружие",
      title: "Верность Шерифу",
      text: "Весь раунд играй только с Sheriff: один выстрел — одна цель.",
    },
    {
      id: "knife-kill",
      tag: "Оружие",
      title: "Только нож",
      text: "Убей хотя бы одного врага ножом, не стреляя в него.",
    },
    {
      id: "headshot-hunter",
      tag: "Точность",
      title: "Хедшот-охотник",
      text: "Сделай хотя бы одно убийство в голову.",
    },
    {
      id: "two-bullets",
      tag: "Точность",
      title: "Два патрона",
      text: "Сделай убийство, потратив на врага не больше двух патронов.",
    },
    {
      id: "strafe-kill",
      tag: "Точность",
      title: "Стрейф-стрельба",
      text: "Каждое убийство совершай в движении, не останавливаясь для выстрела.",
    },
    {
      id: "long-shot",
      tag: "Точность",
      title: "Дальний выстрел",
      text: "Убей врага с дистанции больше 30 метров.",
    },
    {
      id: "wallbang",
      tag: "Точность",
      title: "Через стену",
      text: "Сделай убийство через стену или дым, не видя врага напрямую.",
    },
    {
      id: "full-buy",
      tag: "Экономика",
      title: "Полный бак",
      text: "Потрать все кредиты до копейки при закупке.",
    },
    {
      id: "big-spender",
      tag: "Экономика",
      title: "Широкий жест",
      text: "Потрать в этом раунде больше 3500 кредитов.",
    },
    {
      id: "no-ability-buy",
      tag: "Экономика",
      title: "Без закупа способностей",
      text: "Не покупай способности в этом раунде — играй тем, что уже есть.",
    },
    {
      id: "loot-only",
      tag: "Экономика",
      title: "Трофейный ствол",
      text: "Не покупай оружие в этом раунде — используй только подобранное или стартовое.",
    },
    {
      id: "nonstop",
      tag: "Движение",
      title: "Без остановок",
      text: "Весь раунд двигайся без остановок — не стой на месте дольше секунды.",
    },
    {
      id: "jumper",
      tag: "Движение",
      title: "Попрыгун",
      text: "Каждые 10 секунд подпрыгивай, пока жив.",
    },
    {
      id: "quiet-start",
      tag: "Движение",
      title: "Тихий старт",
      text: "Первые 20 секунд раунда не двигайся с места.",
    },
    {
      id: "reverse-walk",
      tag: "Движение",
      title: "Задний ход",
      text: "Перемещайся по карте только спиной вперёд.",
    },
    {
      id: "all-abilities",
      tag: "Способности",
      title: "Всё по максимуму",
      text: "Используй все три базовые способности (C, Q и E) хотя бы по разу за раунд.",
    },
    {
      id: "one-ability",
      tag: "Способности",
      title: "Одна способность",
      text: "Используй только одну способность весь раунд, остальные не трогай.",
    },
    {
      id: "no-ult",
      tag: "Способности",
      title: "Без ульты",
      text: "Не используй ультимейт до конца раунда, даже если он готов.",
    },
    {
      id: "ability-first",
      tag: "Способности",
      title: "Сначала способность",
      text: "Каждую дуэль начинай со способности, и только потом стреляй.",
    },
    {
      id: "silence",
      tag: "Способности",
      title: "Тишина",
      text: "Не используй ни одной способности до конца раунда.",
    },
    {
      id: "ambush",
      tag: "Позиция",
      title: "Засада",
      text: "Первые 20 секунд раунда сиди в укрытии и не выходи на открытое пространство.",
    },
    {
      id: "reposition",
      tag: "Позиция",
      title: "Смена позиции",
      text: "После каждого убийства меняй укрытие: не оставайся там, где только что убил.",
    },
    {
      id: "opposite-side",
      tag: "Позиция",
      title: "Другая сторона",
      text: "Иди на точку, куда обычно не ходишь, и проведи там весь раунд.",
    },
    {
      id: "mid-only",
      tag: "Позиция",
      title: "Через центр",
      text: "Перемещайся только через центр карты, не заходя на точки.",
    },
    {
      id: "first-in",
      tag: "Команда",
      title: "Первым в бой",
      text: "В каждой стычке заходи на врага раньше союзников.",
    },
    {
      id: "mirror-ally",
      tag: "Команда",
      title: "Зеркало",
      text: "Выбери союзника и повторяй его маршрут весь раунд.",
    },
    {
      id: "revenge",
      tag: "Команда",
      title: "Обмен",
      text: "Если союзник погиб — убей его убийцу до конца раунда.",
    },
    {
      id: "scout",
      tag: "Команда",
      title: "Разведчик",
      text: "Заходи на точку первым и пингуй врагов для команды.",
    },
    {
      id: "sponsor",
      tag: "Команда",
      title: "Спонсор",
      text: "Если у тебя больше кредитов, чем у союзника, купи и скинь ему оружие в начале раунда.",
    },
    {
      id: "weapon-swap",
      tag: "Команда",
      title: "Обмен стволами",
      text: "В начале раунда поменяйся с союзником оружием и играй его стволом до конца раунда.",
    },
    {
      id: "duo-entry",
      tag: "Команда",
      title: "Напарники",
      text: "Выбери союзника и весь раунд заходите на точку одновременно.",
    },
    {
      id: "ally-first-blood",
      tag: "Команда",
      title: "Первый блин",
      text: "Не стреляй по врагам, пока союзник не сделает первое убийство в раунде.",
    },
    {
      id: "bodyguard",
      tag: "Команда",
      title: "Телохранитель",
      text: "Выбери союзника и постарайся, чтобы он выжил до конца раунда: будь рядом и прикрывай.",
    },
    {
      id: "spotter",
      tag: "Команда",
      title: "На связи",
      text: "Сообщай о каждом замеченном враге: пингуй или говори в голосовой чат.",
    },
    {
      id: "cover-fire",
      tag: "Команда",
      title: "Огневая поддержка",
      text: "Открывай огонь только после того, как союзник первым вступит в перестрелку.",
    },
    {
      id: "assist-kill",
      tag: "Команда",
      title: "Добей раненого",
      text: "Добей хотя бы одного врага, которого до тебя ранил союзник.",
    },
    {
      id: "all-for-one",
      tag: "Команда",
      title: "Один за всех",
      text: "Не заходи на точку, пока хотя бы один союзник не зайдёт туда первым.",
    },
    {
      id: "ability-support",
      tag: "Команда",
      title: "Поддержка способностью",
      text: "Используй хотя бы одну способность, чтобы помочь союзнику: дым, стену, лечение или ускорение.",
    },
    {
      id: "classic-only",
      tag: "Оружие",
      title: "Классика",
      text: "Весь раунд стреляй только из Classic, даже если есть кредиты на другое оружие.",
    },
    {
      id: "no-reload",
      tag: "Оружие",
      title: "Без перезарядки",
      text: "Не перезаряжай оружие до конца раунда — стреляй экономно.",
    },
    {
      id: "weapon-roulette",
      tag: "Оружие",
      title: "Оружейная рулетка",
      text: "После каждого убийства меняй оружие на другое.",
    },
    {
      id: "burst-fire",
      tag: "Оружие",
      title: "Короткие очереди",
      text: "Стреляй только короткими очередями — не больше пяти патронов за раз.",
    },
    {
      id: "double-headshot",
      tag: "Точность",
      title: "Двойной хедшот",
      text: "Сделай два убийства в голову за раунд.",
    },
    {
      id: "no-miss",
      tag: "Точность",
      title: "Без промахов",
      text: "Сделай убийство, не промахнувшись ни разу в этой дуэли.",
    },
    {
      id: "point-blank",
      tag: "Точность",
      title: "В упор",
      text: "Убей врага с дистанции меньше трёх метров.",
    },
    {
      id: "last-bullet",
      tag: "Точность",
      title: "Последний патрон",
      text: "Убей врага последним патроном в магазине.",
    },
    {
      id: "always-ads",
      tag: "Точность",
      title: "Всегда с прицелом",
      text: "Каждый выстрел делай только после прицеливания (ПКМ), даже в упор.",
    },
    {
      id: "moving-headshot",
      tag: "Точность",
      title: "Хедшот на ходу",
      text: "Убей врага в голову, находясь в движении.",
    },
    {
      id: "all-in-weapon",
      tag: "Экономика",
      title: "Всё на оружие",
      text: "Потрать все кредиты только на оружие — без брони и способностей.",
    },
    {
      id: "heavy-armor-only",
      tag: "Экономика",
      title: "Только тяжёлая броня",
      text: "Из покупок — только тяжёлая броня, если кредитов хватает.",
    },
    {
      id: "budget-2000",
      tag: "Экономика",
      title: "Бюджет 2000",
      text: "Потрать в этом раунде не больше 2000 кредитов.",
    },
    {
      id: "pistol-only-buy",
      tag: "Экономика",
      title: "Пистолет и всё",
      text: "Купи только пистолет — без брони и способностей.",
    },
    {
      id: "abilities-only-buy",
      tag: "Экономика",
      title: "Только способности",
      text: "Не покупай оружие и броню — потрать кредиты только на способности.",
    },
    {
      id: "no-strafe",
      tag: "Движение",
      title: "Только вперёд",
      text: "Не используй стрейфы A и D — двигайся только вперёд и назад.",
    },
    {
      id: "no-jump",
      tag: "Движение",
      title: "Без прыжков",
      text: "Не прыгай до конца раунда.",
    },
    {
      id: "silent-after-shot",
      tag: "Движение",
      title: "Тихий выстрел",
      text: "После каждого выстрела переходи на шаг (Shift) на пять секунд.",
    },
    {
      id: "direction-change",
      tag: "Движение",
      title: "Змейка",
      text: "Каждые пять секунд меняй направление движения.",
    },
    {
      id: "run-only",
      tag: "Движение",
      title: "Только бегом",
      text: "Не переходи на шаг: весь раунд двигайся только бегом.",
    },
    {
      id: "zigzag",
      tag: "Движение",
      title: "Зигзаг",
      text: "Не ходи по прямой: двигайся зигзагом или по дуге.",
    },
    {
      id: "ult-only",
      tag: "Способности",
      title: "Только ульта",
      text: "Не используй базовые способности (C, Q, E), но обязательно используй ультимейт, если он готов.",
    },
    {
      id: "combo-abilities",
      tag: "Способности",
      title: "Комбинация",
      text: "Используй две разные способности в одной дуэли.",
    },
    {
      id: "early-ability",
      tag: "Способности",
      title: "Ранний старт",
      text: "Используй хотя бы одну способность в первые пять секунд раунда.",
    },
    {
      id: "one-cast",
      tag: "Способности",
      title: "Один заряд",
      text: "Потрать за весь раунд не больше одной заряженной способности.",
    },
    {
      id: "ability-after-hit",
      tag: "Способности",
      title: "Ответ способностью",
      text: "Получив урон, первым делом используй способность, а уже потом стреляй.",
    },
    {
      id: "wall-hugger",
      tag: "Позиция",
      title: "Спина к стене",
      text: "Держись спиной к стене или в углу и не выходи на открытое пространство без нужды.",
    },
    {
      id: "move-every-10s",
      tag: "Позиция",
      title: "Не сиди на месте",
      text: "Каждые 10 секунд меняй укрытие или позицию, пока жив.",
    },
    {
      id: "spawn-camp",
      tag: "Позиция",
      title: "Долгий старт",
      text: "Не выходи из стартовой зоны первые 25 секунд раунда.",
    },
    {
      id: "high-ground",
      tag: "Позиция",
      title: "На высоте",
      text: "Занимай только возвышенности и не спускайся на один уровень с врагом без нужды.",
    },
    {
      id: "shoot-and-scoot",
      tag: "Позиция",
      title: "Стреляй и уходи",
      text: "После каждого выстрела меняй позицию, даже если промахнулся.",
    },
    {
      id: "team-eco",
      tag: "Команда",
      title: "Командный эко",
      text: "Если союзники не покупают оружие, последуй их примеру и играй с пистолетом.",
    },
    {
      id: "last-in",
      tag: "Команда",
      title: "Последний в очереди",
      text: "Заходи на точку последним из команды и прикрывай спины.",
    },
    {
      id: "countdown",
      tag: "Команда",
      title: "Три, два, один",
      text: "Перед заходом на точку отсчитай три секунды в голосовом чате и заходи вместе с союзником.",
    },
    {
      id: "focus-fire",
      tag: "Команда",
      title: "Двойной фокус",
      text: "Атакуй только того врага, по которому уже стреляет союзник.",
    },
    {
      id: "split-push",
      tag: "Команда",
      title: "Разделение",
      text: "Договорись с союзником, кто идёт на какую точку, и иди на свою.",
    },
    {
      id: "combo-ally",
      tag: "Команда",
      title: "Связка",
      text: "Используй свою способность одновременно с способностью союзника.",
    },
    {
      id: "cover-retreat",
      tag: "Команда",
      title: "Прикрытие отхода",
      text: "Если союзник отступает, не отходи, пока он не выйдет из боя.",
    },
    {
      id: "follow-orders",
      tag: "Команда",
      title: "Слушай командира",
      text: "Выбери союзника и выполняй его команды и пинги весь раунд.",
    },
    {
      id: "rescue",
      tag: "Команда",
      title: "Спасение",
      text: "Если союзник получил тяжёлый урон, первым беги к нему на помощь и прикрой.",
    },
    {
      id: "guardian-only",
      tag: "Оружие",
      title: "Только Guardian",
      text: "Весь раунд играй только с Guardian: один точный выстрел решает всё.",
    },
    {
      id: "pistol-roulette",
      tag: "Оружие",
      title: "Пистолетная рулетка",
      text: "После каждого убийства меняй пистолет на другой.",
    },
    {
      id: "pistol-until-kill",
      tag: "Оружие",
      title: "Пистолет до первого убийства",
      text: "До первого убийства не доставай основное оружие: играй только пистолетом.",
    },
    {
      id: "pistol-and-knife",
      tag: "Оружие",
      title: "Пистолет и нож",
      text: "Сделай одно убийство пистолетом, а второе — ножом.",
    },
    {
      id: "no-guns",
      tag: "Оружие",
      title: "Без стрельбы",
      text: "Не стреляй из оружия весь раунд: только способности и нож.",
    },
    {
      id: "min-13-ammo",
      tag: "Оружие",
      title: "Минимум 13 в обойме",
      text: "Во время перестрелок в обойме должно оставаться не меньше 13 патронов.",
    },
    {
      id: "triple-headshot",
      tag: "Точность",
      title: "Три хедшота",
      text: "Сделай три убийства в голову за раунд.",
    },
    {
      id: "pistol-headshot",
      tag: "Точность",
      title: "Хедшот с пистолета",
      text: "Убей врага в голову из пистолета.",
    },
    {
      id: "sniper-headshot",
      tag: "Точность",
      title: "Снайперский хедшот",
      text: "Убей врага в голову со снайперской винтовки.",
    },
    {
      id: "first-blood-headshot",
      tag: "Точность",
      title: "Первая кровь в голову",
      text: "Сделай первое убийство раунда в голову.",
    },
    {
      id: "mid-range-kill",
      tag: "Точность",
      title: "Средняя дистанция",
      text: "Убей врага с дистанции от 10 до 20 метров.",
    },
    {
      id: "180-kill",
      tag: "Точность",
      title: "Разворот на 180",
      text: "Убей врага, развернувшись к нему на 180 градусов.",
    },
    {
      id: "crouch-kill",
      tag: "Точность",
      title: "Убийство в приседе",
      text: "Убей врага, находясь на корточках.",
    },
    {
      id: "collateral",
      tag: "Точность",
      title: "Двойное убийство",
      text: "Сделай двойное убийство одним выстрелом.",
    },
    {
      id: "falling-kill",
      tag: "Точность",
      title: "Убийство в падении",
      text: "Убей врага, пока падаешь после прыжка.",
    },
    {
      id: "no-buy-until-kill",
      tag: "Экономика",
      title: "Без покупок до убийства",
      text: "Не покупай ничего, пока не сделаешь первое убийство в раунде.",
    },
    {
      id: "give-away",
      tag: "Экономика",
      title: "Скинь всё",
      text: "Купи оружие и скинь его союзнику, оставшись с пистолетом.",
    },
    {
      id: "weapon-only-buy",
      tag: "Экономика",
      title: "Только оружие",
      text: "Покупай только оружие: без брони и способностей.",
    },
    {
      id: "exact-3000",
      tag: "Экономика",
      title: "Ровно 3000",
      text: "Потрать в этом раунде ровно 3000 кредитов.",
    },
    {
      id: "cheap-buy",
      tag: "Экономика",
      title: "Дешёвый закуп",
      text: "Купи самое дешёвое оружие и лёгкую броню.",
    },
    {
      id: "light-armor-only",
      tag: "Экономика",
      title: "Только лёгкая броня",
      text: "Из брони — только лёгкая, тяжёлую не покупай.",
    },
    {
      id: "jump-entry",
      tag: "Движение",
      title: "Прыжок на точку",
      text: "Заходи на точку только прыжком.",
    },
    {
      id: "edge-only",
      tag: "Движение",
      title: "По краю",
      text: "Двигайся только по краю карты, не срезай через центр.",
    },
    {
      id: "jump-shot",
      tag: "Движение",
      title: "Прыжок перед выстрелом",
      text: "Перед каждым выстрелом подпрыгивай.",
    },
    {
      id: "retreat-start",
      tag: "Движение",
      title: "Шаг назад",
      text: "Начни раунд с отхода назад на 10 секунд, только потом иди вперёд.",
    },
    {
      id: "walk-after-kill",
      tag: "Движение",
      title: "Тише едешь",
      text: "После каждого убийства двигайся только шагом до конца раунда.",
    },
    {
      id: "strafe-only",
      tag: "Движение",
      title: "Только стрейфы",
      text: "Не двигайся вперёд и назад: только стрейфы A и D.",
    },
    {
      id: "quiet-entry",
      tag: "Движение",
      title: "Тихий заход",
      text: "Заходи на точку только шагом, не бегом.",
    },
    {
      id: "ult-first-fight",
      tag: "Способности",
      title: "Ульта в первой дуэли",
      text: "Используй ультимейт в первой же дуэли раунда.",
    },
    {
      id: "abilities-on-site",
      tag: "Способности",
      title: "Способности на точке",
      text: "Используй способности, только когда находишься на точке.",
    },
    {
      id: "no-ability-until-kill",
      tag: "Способности",
      title: "Без способностей до убийства",
      text: "Не используй способности, пока не сделаешь первое убийство.",
    },
    {
      id: "ability-after-kill",
      tag: "Способности",
      title: "Способность после убийства",
      text: "После каждого убийства используй любую способность.",
    },
    {
      id: "defensive-ult",
      tag: "Способности",
      title: "Ульта в защиту",
      text: "Используй ультимейт только для защиты точки или союзника.",
    },
    {
      id: "ult-combo",
      tag: "Способности",
      title: "Комбо с ультой",
      text: "Используй базовую способность сразу после ультимейта.",
    },
    {
      id: "ability-on-peek",
      tag: "Способности",
      title: "Способность на выходе",
      text: "Используй способность каждый раз, когда выходишь на открытое пространство.",
    },
    {
      id: "counter-ability",
      tag: "Способности",
      title: "Ответ на способность",
      text: "Используй способность в ответ на способность врага.",
    },
    {
      id: "site-a",
      tag: "Позиция",
      title: "Только точка A",
      text: "Весь раунд играй только на точке A.",
    },
    {
      id: "site-b",
      tag: "Позиция",
      title: "Только точка B",
      text: "Весь раунд играй только на точке B.",
    },
    {
      id: "no-site",
      tag: "Позиция",
      title: "Вне точек",
      text: "Весь раунд держись вне точек и играй на подходах.",
    },
    {
      id: "one-corner",
      tag: "Позиция",
      title: "Один угол",
      text: "Выбери один угол на карте и играй только из него.",
    },
    {
      id: "keep-distance",
      tag: "Позиция",
      title: "Держи дистанцию",
      text: "Не подпускай врага ближе 15 метров.",
    },
    {
      id: "flank-only",
      tag: "Позиция",
      title: "Только с фланга",
      text: "Каждый заход на точку делай только с фланга, не в лоб.",
    },
    {
      id: "protect-sniper",
      tag: "Команда",
      title: "Щит для снайпера",
      text: "Прикрой союзника-снайпера: держись рядом и не давай врагам подойти.",
    },
    {
      id: "hold-together",
      tag: "Команда",
      title: "Двойка на точке",
      text: "Договорись с союзником держать одну точку и не расходиться до конца раунда.",
    },
    {
      id: "cover-entry",
      tag: "Команда",
      title: "Прикрытие захода",
      text: "Используй способность, чтобы прикрыть заход союзника на точку.",
    },
    {
      id: "team-ult",
      tag: "Команда",
      title: "Командный ультимейт",
      text: "Синхронизируй свой ультимейт с ультимейтом союзника.",
    },
    {
      id: "call-retreat",
      tag: "Команда",
      title: "Сигнал к отступлению",
      text: "Если команда проигрывает бой, подай сигнал к отступлению и выведи хотя бы одного союзника.",
    },
    {
      id: "cover-plant",
      tag: "Команда",
      title: "Прикрой установку",
      text: "Прикрой союзника, который ставит Spike или разминирует.",
    },
    {
      id: "ready-check",
      tag: "Команда",
      title: "Перекличка",
      text: "В начале раунда пингом или голосом подтверди, что готов.",
    },
    {
      id: "trust-ally",
      tag: "Команда",
      title: "Доверься союзнику",
      text: "Весь раунд следуй за союзником и не принимай решений первым.",
    },
  ];

  const STORAGE_KEY = "valorand:v1";
  const HISTORY_LIMIT = 20;
  const CHALLENGE_HISTORY_LIMIT = 8;

  const state = {
    tab: "roll",
    mode: "agent",
    roles: [],
    categories: [],
    disabledAgents: [],
    currentAgent: null,
    build: null,
    team: [],
    credits: 3900,
    ecoMode: "auto",
    history: [],
    challenge: null,
    challengeHistory: [],
    map: null,
    mapTarget: null,
    skinWeapon: null,
    skinDisabled: {},
    skinCurrent: null,
  };

  let spinning = false;
  let building = false;
  let challengeRolling = false;
  let mapRolling = false;
  let teamRolling = false;
  let skinRolling = false;
  let pickerMode = "pool";

  // Состояние меню выбора скинов (не сохраняется между сессиями).
  let skinPickerWeapon = null;
  let skinPickerRarities = [];
  let skinPickerSearch = "";
  let skinPickerOrder = [];

  const $ = (sel) => document.querySelector(sel);

  const tg =
    window.Telegram && window.Telegram.WebApp
      ? window.Telegram.WebApp
      : null;
  const inTelegram = !!(tg && tg.platform && tg.platform !== "unknown");

  const el = {
    rollView: $("#rollView"),
    teamView: $("#teamView"),
    buildView: $("#buildView"),
    skinsView: $("#skinsView"),
    mapView: $("#mapView"),
    challengeView: $("#challengeView"),
    skinsMeta: $("#skinsMeta"),
    skinWeaponSelectBtn: $("#skinWeaponSelectBtn"),
    skinWeaponSelectIcon: $("#skinWeaponSelectIcon"),
    skinWeaponSelectName: $("#skinWeaponSelectName"),
    skinWeaponModal: $("#skinWeaponModal"),
    skinWeaponPicker: $("#skinWeaponPicker"),
    skinWeaponPoolNote: $("#skinWeaponPoolNote"),
    skinCard: $("#skinCard"),
    skinTierName: $("#skinTierName"),
    skinPickBtn: $("#skinPickBtn"),
    skinPoolCount: $("#skinPoolCount"),
    skinPlaceholder: $("#skinPlaceholder"),
    skinImage: $("#skinImage"),
    skinEyebrow: $("#skinEyebrow"),
    skinName: $("#skinName"),
    skinNameEn: $("#skinNameEn"),
    skinSpin: $("#skinSpinBtn"),
    skinModal: $("#skinModal"),
    skinModalTitle: $("#skinModalTitle"),
    skinRarityChips: $("#skinRarityChips"),
    skinSearch: $("#skinSearch"),
    skinSearchClear: $("#skinSearchClear"),
    skinPicker: $("#skinPicker"),
    skinPickerEmpty: $("#skinPickerEmpty"),
    skinFilterReset: $("#skinFilterReset"),
    skinModalNote: $("#skinModalNote"),
    skinSelectAll: $("#skinSelectAll"),
    skinSelectNone: $("#skinSelectNone"),
    board: $("#board"),
    agentCard: $("#agentCard"),
    weaponCard: $("#weaponCard"),
    agentImg: $("#agentImg"),
    agentName: $("#agentName"),
    agentSub: $("#agentSub"),
    agentRoleIcon: $("#agentRoleIcon"),
    agentRoleName: $("#agentRoleName"),
    agentPlaceholder: $("#agentPlaceholder"),
    weaponImg: $("#weaponImg"),
    weaponName: $("#weaponName"),
    weaponSub: $("#weaponSub"),
    weaponPlaceholder: $("#weaponPlaceholder"),
    agentCount: $("#agentCount"),
    weaponCount: $("#weaponCount"),
    spin: $("#spinBtn"),
    buildSpin: $("#buildSpinBtn"),
    rollModeLabel: $("#rollModeLabel"),
    roleChipsRow: $("#roleChipsRow"),
    roleChips: $("#roleChips"),
    catChipsRow: $("#catChipsRow"),
    catChips: $("#catChips"),
    pickAgentBtn: $("#pickAgentBtn"),
    pickBuildAgentBtn: $("#pickBuildAgentBtn"),
    teamMeta: $("#teamMeta"),
    teamRoster: $("#teamRoster"),
    teamSummary: $("#teamSummary"),
    teamSummaryValue: $("#teamSummaryValue"),
    teamSpin: $("#teamSpinBtn"),
    teamSpinLabel: $("#teamSpinLabel"),
    historyList: $("#historyList"),
    clearBtn: $("#clearBtn"),
    buildEyebrow: $("#buildEyebrow"),
    buildAgent: $("#buildAgent"),
    buildPicked: $("#buildPicked"),
    buildNote: $("#buildNote"),
    buildNoteValue: $("#buildNoteValue"),
    abilityGrid: $("#abilityGrid"),
    ecoModeLabel: $("#ecoModeLabel"),
    ecoCredits: $("#ecoCredits"),
    ecoRange: $("#ecoRange"),
    ecoMinus: $("#ecoMinus"),
    ecoPlus: $("#ecoPlus"),
    ecoWeaponImg: $("#ecoWeaponImg"),
    ecoWeaponName: $("#ecoWeaponName"),
    ecoWeaponCost: $("#ecoWeaponCost"),
    ecoShieldName: $("#ecoShieldName"),
    ecoShieldCost: $("#ecoShieldCost"),
    ecoAbilities: $("#ecoAbilities"),
    ecoAbilityCost: $("#ecoAbilityCost"),
    ecoTotal: $("#ecoTotal"),
    ecoLeft: $("#ecoLeft"),
    ecoNote: $("#ecoNote"),
    modal: $("#agentModal"),
    modalTitle: $("#agentModalTitle"),
    modalDesc: $("#agentModalDesc"),
    modalBulk: $("#modalBulk"),
    agentPicker: $("#agentPicker"),
    agentsAll: $("#agentsAll"),
    agentsNone: $("#agentsNone"),
    mapModal: $("#mapModal"),
    mapPicker: $("#mapPicker"),
    mapPoolNote: $("#mapPoolNote"),
    mapSelectBtn: $("#mapSelectBtn"),
    challengeCard: $("#challengeCard"),
    challengeCatRow: $("#challengeCatRow"),
    challengeCat: $("#challengeCat"),
    challengeNum: $("#challengeNum"),
    challengeMark: $("#challengeMark"),
    challengeTitle: $("#challengeTitle"),
    challengeText: $("#challengeText"),
    challengeHint: $("#challengeHint"),
    challengeFootValue: $("#challengeFootValue"),
    challengeCode: $("#challengeCode"),
    challengeBtn: $("#challengeBtn"),
    challengeHistoryList: $("#challengeHistoryList"),
    challengeHistoryCount: $("#challengeHistoryCount"),
    mapName: $("#mapName"),
    mapCountMeta: $("#mapCountMeta"),
    mapStage: $("#mapStage"),
    mapImage: $("#mapImage"),
    mapSites: $("#mapSites"),
    mapDot: $("#mapDot"),
    mapTargetLabel: $("#mapTargetLabel"),
    mapEmpty: $("#mapEmpty"),
    mapFootLeft: $("#mapFootLeft"),
    mapFootRight: $("#mapFootRight"),
    mapTargetName: $("#mapTargetName"),
    mapInfoHint: $("#mapInfoHint"),
    mapInfoBadge: $("#mapInfoBadge"),
    mapRollBtn: $("#mapRollBtn"),
  };

  /* ---------- состояние ---------- */

  function load() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      saved = null;
    }
    if (!saved || typeof saved !== "object") return;

    if (["build", "map", "challenges", "roll", "team", "skins"].includes(saved.tab)) {
      state.tab = saved.tab;
    }
    if (saved.mode === "agent" || saved.mode === "weapon") state.mode = saved.mode;
    if (Array.isArray(saved.roles)) {
      state.roles = saved.roles.filter((id) => roles.some((r) => r.id === id));
    }
    if (Array.isArray(saved.categories)) {
      state.categories = saved.categories.filter((c) =>
        weapons.some((w) => w.category === c)
      );
    }
    if (Array.isArray(saved.disabledAgents)) {
      state.disabledAgents = saved.disabledAgents.filter((id) =>
        agents.some((a) => a.id === id)
      );
    }
    if (typeof saved.currentAgent === "string" && agents.some((a) => a.id === saved.currentAgent)) {
      state.currentAgent = saved.currentAgent;
    }
    if (saved.build && agents.some((a) => a.id === saved.build.agentId)) {
      state.build = saved.build;
    }
    if (Array.isArray(saved.team)) {
      const ids = saved.team.filter(
        (id, index, list) =>
          typeof id === "string" &&
          agents.some((a) => a.id === id) &&
          list.indexOf(id) === index
      );
      if (ids.length === TEAM_SIZE) state.team = ids;
    }
    if (Number.isFinite(saved.credits)) {
      state.credits = Math.max(0, Math.min(9000, Math.round(saved.credits / 100) * 100));
    }
    if (ECO_MODES.includes(saved.ecoMode)) state.ecoMode = saved.ecoMode;
    if (Array.isArray(saved.history)) {
      state.history = saved.history
        .filter((h) => h && typeof h === "object")
        .slice(0, HISTORY_LIMIT);
    }
    if (typeof saved.challenge === "string" && CHALLENGES.some((c) => c.id === saved.challenge)) {
      state.challenge = saved.challenge;
    }
    if (Array.isArray(saved.challengeHistory)) {
      state.challengeHistory = saved.challengeHistory
        .filter((id) => CHALLENGES.some((c) => c.id === id))
        .slice(0, CHALLENGE_HISTORY_LIMIT);
    }
    if (typeof saved.skinWeapon === "string" && skinsByWeapon.has(saved.skinWeapon)) {
      state.skinWeapon = saved.skinWeapon;
    }
    if (
      saved.skinDisabled &&
      typeof saved.skinDisabled === "object" &&
      !Array.isArray(saved.skinDisabled)
    ) {
      Object.keys(saved.skinDisabled).forEach((weaponId) => {
        const list = saved.skinDisabled[weaponId];
        const weaponSkins = skinsByWeapon.get(weaponId);
        if (!Array.isArray(list) || !weaponSkins) return;
        const valid = new Set(weaponSkins.map((skin) => skin.id));
        const ids = list.filter(
          (id, index, arr) =>
            typeof id === "string" && valid.has(id) && arr.indexOf(id) === index
        );
        if (ids.length) state.skinDisabled[weaponId] = ids;
      });
    }
    if (typeof saved.skinCurrent === "string") {
      const skin = skinById.get(saved.skinCurrent);
      if (skin && skin.weapon === currentSkinWeapon().id) {
        state.skinCurrent = skin.id;
      }
    }
    if (typeof saved.map === "string" && maps.some((m) => m.id === saved.map)) {
      state.map = saved.map;
    }
    const activeMapId = state.map || (maps[0] && maps[0].id) || null;
    if (
      saved.mapTarget &&
      typeof saved.mapTarget === "object" &&
      Number.isFinite(saved.mapTarget.x) &&
      Number.isFinite(saved.mapTarget.y) &&
      (!saved.mapTarget.map || saved.mapTarget.map === activeMapId)
    ) {
      state.mapTarget = {
        x: saved.mapTarget.x,
        y: saved.mapTarget.y,
        site: !!saved.mapTarget.site,
        siteIndex: Number.isInteger(saved.mapTarget.siteIndex)
          ? saved.mapTarget.siteIndex
          : null,
        map: activeMapId,
      };
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* приватный режим — не страшно */
    }
  }

  /* ---------- Telegram Web App ---------- */

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function tgCall(fn) {
    if (!inTelegram) return;
    try {
      fn();
    } catch (err) {
      /* метод недоступен в этой версии Telegram */
    }
  }

  function haptic(type, style) {
    if (!inTelegram || !tg.HapticFeedback) return;
    try {
      if (type === "impact") tg.HapticFeedback.impactOccurred(style || "light");
      else if (type === "selection") tg.HapticFeedback.selectionChanged();
      else if (type === "notify") {
        tg.HapticFeedback.notificationOccurred(style || "success");
      }
    } catch (err) {
      /* haptic недоступен */
    }
  }

  function onTelegramBack() {
    if (!el.skinWeaponModal.hidden) {
      haptic("selection");
      closeSkinWeaponModal();
      return;
    }
    if (!el.skinModal.hidden) {
      haptic("selection");
      closeSkinModal();
      return;
    }
    if (!el.mapModal.hidden) {
      haptic("selection");
      closeMapModal();
      return;
    }
    if (!el.modal.hidden) {
      haptic("selection");
      closePicker();
      return;
    }
    if (state.tab !== "roll") {
      haptic("selection");
      setTab("roll");
    }
  }

  function syncTelegramBack() {
    if (!inTelegram || !tg.BackButton) return;
    const show =
      !el.skinWeaponModal.hidden ||
      !el.skinModal.hidden ||
      !el.modal.hidden ||
      !el.mapModal.hidden ||
      state.tab !== "roll";
    tgCall(() => (show ? tg.BackButton.show() : tg.BackButton.hide()));
  }

  function initTelegram() {
    if (!inTelegram) return;

    tgCall(() => tg.ready());
    tgCall(() => tg.expand());
    tgCall(() => tg.disableVerticalSwipes && tg.disableVerticalSwipes());
    tgCall(() => tg.setHeaderColor && tg.setHeaderColor("#0c1015"));
    tgCall(() => tg.setBackgroundColor && tg.setBackgroundColor("#0c1015"));
    tgCall(() => tg.setBottomBarColor && tg.setBottomBarColor("#0c1015"));

    try {
      if (tg.onEvent) tg.onEvent("backButtonClicked", onTelegramBack);
    } catch (err) {
      /* старая версия клиента */
    }

    syncTelegramBack();
  }

  /* ---------- экран загрузки ---------- */

  const BOOT_MIN_MS = 1000;
  const BOOT_HOLD_MS = 220;

  const boot = {
    el: document.getElementById("boot"),
    bar: document.getElementById("bootBar"),
    fill: document.getElementById("bootFill"),
    percent: document.getElementById("bootPercent"),
    started: performance.now(),
    target: 0,
    shown: 0,
    ready: false,
    finishAt: 0,
    finished: false,
  };

  function setBootProgress(ratio) {
    if (boot.ready) return;
    boot.target = Math.max(boot.target, Math.min(1, Math.max(0, ratio)));
  }

  function finishBoot() {
    if (boot.finished || !boot.el) return;
    boot.finished = true;
    boot.el.classList.add("is-done");
    setTimeout(() => boot.el && boot.el.remove(), 500);
  }

  function renderBoot(now) {
    if (boot.finished) return;

    const elapsed = now - boot.started;
    // Полоска не доходит до 100% раньше BOOT_MIN_MS, даже если всё уже загружено.
    const allowed = Math.min(1, elapsed / BOOT_MIN_MS);
    const goal = Math.min(boot.target, allowed);

    if (goal > boot.shown) {
      boot.shown = Math.min(goal, boot.shown + 0.045);
    }

    const pct = Math.round(boot.shown * 100);
    if (boot.fill) boot.fill.style.width = `${(boot.shown * 100).toFixed(1)}%`;
    if (boot.percent) boot.percent.textContent = `${pct}%`;
    if (boot.bar) boot.bar.setAttribute("aria-valuenow", String(pct));

    if (boot.ready && boot.shown >= 0.999) {
      boot.shown = 1;
      if (!boot.finishAt) boot.finishAt = now + BOOT_HOLD_MS;
      if (now >= boot.finishAt) {
        finishBoot();
        return;
      }
    }

    requestAnimationFrame(renderBoot);
  }

  /* ---------- утилиты ---------- */

  const randomOf = (list) => list[Math.floor(Math.random() * list.length)];

  const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const pad3 = (n) => String(n).padStart(3, "0");

  function plural(n, forms) {
    const mod100 = n % 100;
    const mod10 = n % 10;
    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];
    return forms[2];
  }

  // Способности, которые участвуют в билде на раунд:
  // пассивка всегда активна, ультимейт копится отдельно — их не крутим.
  const roundAbilities = (agent) =>
    (agent.abilities || []).filter(
      (ab) => ab.slot !== "Passive" && ab.slot !== "Ultimate"
    );

  /* ---------- пулы ---------- */

  function poolAgents() {
    return agents.filter(
      (a) =>
        !state.disabledAgents.includes(a.id) &&
        (!state.roles.length || (a.role && state.roles.includes(a.role.id)))
    );
  }

  function poolWeapons() {
    return state.categories.length
      ? weapons.filter((w) => state.categories.includes(w.category))
      : weapons.slice();
  }

  /* ---------- карточки прокрута ---------- */

  function renderAgent(agent) {
    if (!agent) {
      el.agentImg.hidden = true;
      el.agentPlaceholder.hidden = false;
      el.agentName.textContent = "—";
      el.agentSub.textContent = "Нажми «Крутить»";
      el.agentRoleIcon.hidden = true;
      el.agentRoleName.textContent = "Агент";
      return;
    }
    el.agentImg.src = agent.icon;
    el.agentImg.alt = agent.name;
    el.agentImg.hidden = false;
    el.agentPlaceholder.hidden = true;
    el.agentName.textContent = agent.name;

    const roleName = agent.role ? agent.role.name : "Агент";
    const tagline = agent.role ? ROLE_TAGLINE[agent.role.id] : "";
    el.agentSub.textContent = tagline ? `${roleName} · ${tagline}` : roleName;
    el.agentRoleName.textContent = roleName;

    if (agent.roleIcon) {
      el.agentRoleIcon.src = agent.roleIcon;
      el.agentRoleIcon.alt = "";
      el.agentRoleIcon.hidden = false;
    } else {
      el.agentRoleIcon.hidden = true;
    }
  }

  function renderWeapon(weapon) {
    if (!weapon) {
      el.weaponImg.hidden = true;
      el.weaponPlaceholder.hidden = false;
      el.weaponName.textContent = "—";
      el.weaponSub.textContent = "Нажми «Крутить»";
      return;
    }
    el.weaponImg.src = weapon.icon;
    el.weaponImg.alt = weapon.name;
    el.weaponImg.hidden = false;
    el.weaponPlaceholder.hidden = true;

    el.weaponName.textContent = weapon.name;
    el.weaponName.title = weapon.name;

    const parts = [CATEGORY_LABELS[weapon.category] || weapon.category];
    if (weapon.category !== "Melee") {
      parts.push(weapon.cost ? `${weapon.cost} кр.` : "бесплатно");
    }
    el.weaponSub.textContent = parts.join(" · ");
  }

  function applyAgent(agent) {
    if (!agent) return;
    renderAgent(agent);
    state.currentAgent = agent.id;
    renderBuildAgent();
    save();
  }

  function resetCards() {
    el.agentImg.hidden = true;
    el.agentPlaceholder.hidden = false;
    el.agentName.textContent = "—";
    el.agentSub.textContent = "Нажми «Крутить»";
    el.agentRoleIcon.hidden = true;
    el.agentRoleName.textContent = "Агент";

    el.weaponImg.hidden = true;
    el.weaponPlaceholder.hidden = false;
    el.weaponName.textContent = "—";
    el.weaponSub.textContent = "Нажми «Крутить»";
  }

  /* ---------- счётчики и фильтры ---------- */

  function renderCounts() {
    const pa = poolAgents().length;
    const pw = poolWeapons().length;
    el.agentCount.textContent = `${pa} / ${agents.length}`;
    el.weaponCount.textContent = `${pw} / ${weapons.length}`;

    const available = state.mode === "weapon" ? pw : pa;
    el.spin.disabled = spinning || available === 0;
  }

  function renderMode() {
    el.board.dataset.mode = state.mode;
    document.querySelectorAll(".mode").forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    el.rollModeLabel.textContent =
      state.mode === "weapon" ? "Только оружие" : "Только агент";
    el.roleChipsRow.hidden = state.mode !== "agent";
    el.catChipsRow.hidden = state.mode !== "weapon";
  }

  function renderChips() {
    el.roleChips.innerHTML = "";

    // «Все роли» — сброс фильтра, с иконкой перед названием.
    const allBtn = document.createElement("button");
    allBtn.className = "chip chip--all";
    allBtn.type = "button";
    allBtn.dataset.role = "all";
    const allActive = state.roles.length === 0;
    allBtn.classList.toggle("is-active", allActive);
    allBtn.setAttribute("aria-pressed", String(allActive));
    // Инлайн-SVG, чтобы иконка работала и при открытии с file:// (без CORS-запросов).
    const allIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    allIcon.setAttribute("class", "chip__icon chip__icon--all");
    allIcon.setAttribute("viewBox", "0 0 24 24");
    allIcon.setAttribute("aria-hidden", "true");
    const allPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    allPath.setAttribute(
      "d",
      "M7 1.6l4.3 4.3L7 10.2 2.7 5.9 7 1.6zm10 0l4.3 4.3-4.3 4.3-4.3-4.3L17 1.6zM7 13.8l4.3 4.3L7 22.4l-4.3-4.3L7 13.8zm10 0l4.3 4.3-4.3 4.3-4.3-4.3 4.3-4.3z"
    );
    allIcon.appendChild(allPath);
    const allLabel = document.createElement("span");
    allLabel.textContent = "Все роли";
    allBtn.append(allIcon, allLabel);
    allBtn.addEventListener("click", () => {
      if (!state.roles.length) return;
      haptic("selection");
      state.roles = [];
      save();
      renderChips();
      renderCounts();
    });
    el.roleChips.appendChild(allBtn);

    const ordered = roles.slice().sort((a, b) => {
      const ia = ROLE_ORDER.indexOf(a.id);
      const ib = ROLE_ORDER.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    ordered.forEach((role) => {
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.type = "button";
      btn.dataset.role = role.id;
      const active = state.roles.includes(role.id);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));

      // Иконка роли всегда перед названием.
      const icon = document.createElement("img");
      icon.className = "chip__icon";
      icon.src = role.icon;
      icon.alt = "";
      icon.width = 14;
      icon.height = 14;
      const label = document.createElement("span");
      label.textContent = role.name;
      btn.append(icon, label);

      btn.addEventListener("click", () => {
        haptic("selection");
        toggleInArray(state.roles, role.id);
        save();
        renderChips();
        renderCounts();
      });
      el.roleChips.appendChild(btn);
    });

    el.catChips.innerHTML = "";
    const categories = CATEGORY_ORDER.filter((cat) =>
      weapons.some((w) => w.category === cat)
    );

    const allCat = document.createElement("button");
    allCat.className = "chip";
    allCat.type = "button";
    const allCatActive = state.categories.length === 0;
    allCat.classList.toggle("is-active", allCatActive);
    allCat.setAttribute("aria-pressed", String(allCatActive));
    const allCatLabel = document.createElement("span");
    allCatLabel.textContent = "Все категории";
    allCat.append(allCatLabel);
    allCat.addEventListener("click", () => {
      if (!state.categories.length) return;
      haptic("selection");
      state.categories = [];
      save();
      renderChips();
      renderCounts();
    });
    el.catChips.appendChild(allCat);

    categories.forEach((cat) => {
      const count = weapons.filter((w) => w.category === cat).length;
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.type = "button";
      const active = state.categories.includes(cat);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
      const label = document.createElement("span");
      label.textContent = CATEGORY_LABELS[cat] || cat;
      const num = document.createElement("small");
      num.textContent = String(count);
      btn.append(label, num);
      btn.addEventListener("click", () => {
        haptic("selection");
        toggleInArray(state.categories, cat);
        save();
        renderChips();
        renderCounts();
      });
      el.catChips.appendChild(btn);
    });
  }

  function toggleInArray(arr, value) {
    const i = arr.indexOf(value);
    if (i === -1) arr.push(value);
    else arr.splice(i, 1);
  }

  /* ---------- история ---------- */

  function renderHistory() {
    el.historyList.innerHTML = "";
    if (!state.history.length) {
      const li = document.createElement("li");
      li.className = "history-empty";
      li.textContent = "Пока пусто — крути!";
      el.historyList.appendChild(li);
      return;
    }

    state.history.forEach((entry) => {
      const agent = agents.find((a) => a.id === entry.agent) || null;
      const weapon = weapons.find((w) => w.id === entry.weapon) || null;
      if (!agent && !weapon) return;

      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = agent ? "hist-dot hist-dot--agent" : "hist-dot hist-dot--weapon";

      const parts = [];
      if (agent) parts.push(agent.name);
      if (weapon) parts.push(weapon.name);
      const label = parts.join(" · ");
      btn.title = label;
      btn.setAttribute("aria-label", `${label} — применить`);

      if (agent) {
        const img = document.createElement("img");
        img.src = agent.icon;
        img.alt = "";
        btn.appendChild(img);
      }

      if (weapon) {
        if (agent) {
          const badge = document.createElement("span");
          badge.className = "hist-dot__badge";
          const wimg = document.createElement("img");
          wimg.src = weapon.icon;
          wimg.alt = "";
          badge.appendChild(wimg);
          btn.appendChild(badge);
        } else {
          const img = document.createElement("img");
          img.src = weapon.icon;
          img.alt = "";
          btn.appendChild(img);
        }
      }

      btn.addEventListener("click", () => {
        haptic("selection");
        if (agent && state.mode !== "weapon") {
          applyAgent(agent);
          flashCard(el.agentCard);
        }
        if (weapon && state.mode !== "agent") {
          renderWeapon(weapon);
          flashCard(el.weaponCard);
        }
      });

      li.appendChild(btn);
      el.historyList.appendChild(li);
    });
  }

  function flashCard(card) {
    if (!card) return;
    card.classList.remove("is-landed");
    void card.offsetWidth;
    card.classList.add("is-landed");
    setTimeout(() => card.classList.remove("is-landed"), 500);
  }

  /* ---------- команда ---------- */

  function roleDisplayName(roleId) {
    const role = roles.find((item) => item.id === roleId);
    return role ? role.name : "Агент";
  }

  function teamAgents() {
    return Array.from({ length: TEAM_SIZE }, (_, index) => {
      const id = state.team[index];
      return id ? agents.find((agent) => agent.id === id) || null : null;
    });
  }

  function teamSlotRole(index) {
    return index < ROLE_ORDER.length ? ROLE_ORDER[index] : null;
  }

  function makeTeamSlot(agent, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "team-slot";
    button.dataset.slot = String(index);
    if (!agent) button.classList.add("is-empty");
    if (teamRolling) button.classList.add("is-rolling");

    const requiredRole = teamSlotRole(index);
    const requiredName = requiredRole ? roleDisplayName(requiredRole) : "Флекс";
    const actualName = agent && agent.role ? agent.role.name : "";
    const roleText = requiredRole
      ? requiredName
      : agent
        ? `Флекс · ${actualName}`
        : "Флекс";

    button.setAttribute(
      "aria-label",
      agent
        ? `${requiredName}: ${agent.name}, ${actualName}. Перекрутить агента`
        : `${requiredName}: свободный слот. Собрать состав`
    );

    const avatar = document.createElement("span");
    avatar.className = "team-slot__avatar";
    if (agent) {
      const img = document.createElement("img");
      img.src = agent.icon;
      img.alt = "";
      img.draggable = false;
      avatar.appendChild(img);
      if (agent.roleIcon) {
        const badge = document.createElement("img");
        badge.className = "team-slot__badge";
        badge.src = agent.roleIcon;
        badge.alt = "";
        avatar.appendChild(badge);
      }
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "team-slot__placeholder";
      placeholder.textContent = "?";
      avatar.appendChild(placeholder);
    }

    const text = document.createElement("span");
    text.className = "team-slot__text";

    const role = document.createElement("span");
    role.className = "team-slot__role";
    const roleIcon = roles.find(
      (item) => item.id === (requiredRole || (agent && agent.role ? agent.role.id : null))
    );
    if (roleIcon && (requiredRole || agent)) {
      const icon = document.createElement("img");
      icon.src = roleIcon.icon;
      icon.alt = "";
      role.appendChild(icon);
    }
    role.appendChild(document.createTextNode(roleText));

    const name = document.createElement("strong");
    name.className = "team-slot__name";
    name.textContent = agent ? agent.name : "—";

    text.append(role, name);

    const action = document.createElement("span");
    action.className = "team-slot__action";
    action.setAttribute("aria-hidden", "true");
    action.innerHTML = agent
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h11a4 4 0 0 1 4 4v1"/><path d="m4 7 3-3M4 7l3 3"/><path d="M20 17H9a4 4 0 0 1-4-4v-1"/><path d="m20 17-3-3M20 17l-3 3"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>';

    button.append(avatar, text, action);
    return button;
  }

  function renderTeam(fresh) {
    const list = teamAgents();
    const filled = list.filter(Boolean).length;
    el.teamRoster.innerHTML = "";

    list.forEach((agent, index) => {
      const item = document.createElement("li");
      item.className = "team-roster__item";
      const slot = makeTeamSlot(agent, index);
      if (fresh && agent) {
        slot.classList.add("is-fresh");
        slot.style.animationDelay = `${index * 45}ms`;
      }
      item.appendChild(slot);
      el.teamRoster.appendChild(item);
    });

    el.teamMeta.textContent = `${filled} / ${TEAM_SIZE}`;
    el.teamSpinLabel.textContent = filled ? "Пересобрать состав" : "Собрать состав";
    el.teamSpin.disabled = teamRolling;

    if (filled === TEAM_SIZE) {
      const flex = list[TEAM_SIZE - 1];
      const flexRole = flex && flex.role ? flex.role.name : "—";
      el.teamSummaryValue.textContent = `5 уникальных агентов · флекс: ${flexRole}`;
      el.teamSummary.hidden = false;
    } else {
      el.teamSummary.hidden = true;
    }
  }

  function makeBalancedTeam() {
    const used = new Set();
    const result = [];

    const take = (pool) => {
      const free = pool.filter((agent) => !used.has(agent.id));
      if (!free.length) return null;
      const agent = randomOf(free);
      used.add(agent.id);
      return agent.id;
    };

    ROLE_ORDER.forEach((roleId) => {
      const id = take(agents.filter((agent) => agent.role && agent.role.id === roleId));
      if (id) result.push(id);
    });

    const flex = take(agents);
    if (flex) result.push(flex);

    while (result.length < TEAM_SIZE) {
      const id = take(agents);
      if (!id) break;
      result.push(id);
    }

    return result.slice(0, TEAM_SIZE);
  }

  function makePreviewTeam() {
    const used = new Set();
    const result = [];

    for (let index = 0; index < TEAM_SIZE; index += 1) {
      const roleId = teamSlotRole(index);
      let pool = agents.filter(
        (agent) =>
          !used.has(agent.id) && (!roleId || (agent.role && agent.role.id === roleId))
      );
      if (!pool.length) pool = agents.filter((agent) => !used.has(agent.id));
      const agent = randomOf(pool);
      if (!agent) break;
      used.add(agent.id);
      result.push(agent.id);
    }

    return result;
  }

  function spinTeam() {
    if (teamRolling) return;
    teamRolling = true;
    el.teamSpin.disabled = true;
    haptic("impact", "medium");

    const finalTeam = makeBalancedTeam();
    const started = performance.now();
    const duration = 1050;

    function step() {
      const progress = Math.min(1, (performance.now() - started) / duration);
      if (progress < 1) {
        state.team = makePreviewTeam();
        renderTeam();
        setTimeout(step, 55 + 190 * progress * progress * progress);
        return;
      }

      state.team = finalTeam;
      save();
      teamRolling = false;
      renderTeam(true);
      haptic("notify", "success");
    }

    step();
  }

  function rerollTeamSlot(index) {
    if (teamRolling) return;
    if (state.team.length !== TEAM_SIZE) {
      spinTeam();
      return;
    }

    const used = new Set(state.team.filter((_, i) => i !== index));
    const roleId = teamSlotRole(index);
    let pool = agents.filter(
      (agent) =>
        !used.has(agent.id) && (!roleId || (agent.role && agent.role.id === roleId))
    );
    if (!pool.length) pool = agents.filter((agent) => !used.has(agent.id));
    if (!pool.length) return;

    const currentId = state.team[index];
    const fresh = pool.filter((agent) => agent.id !== currentId);
    const finalPool = fresh.length ? fresh : pool;
    const finalAgent = randomOf(finalPool);

    teamRolling = true;
    el.teamSpin.disabled = true;
    haptic("impact", "light");

    const started = performance.now();
    const duration = 480;

    function step() {
      const progress = Math.min(1, (performance.now() - started) / duration);
      if (progress < 1) {
        const preview = randomOf(finalPool);
        state.team[index] = preview.id;
        renderTeam();
        setTimeout(step, 45 + 110 * progress * progress * progress);
        return;
      }

      state.team[index] = finalAgent.id;
      save();
      teamRolling = false;
      renderTeam(true);
      haptic("notify", "success");
    }

    step();
  }

  /* ---------- билд на раунд ---------- */

  function renderBuildAgent() {
    const agent = agents.find((a) => a.id === state.currentAgent) || null;
    el.buildAgent.innerHTML = "";

    if (!agent) {
      const empty = document.createElement("span");
      empty.className = "build-agent__empty";
      empty.textContent = "Агент не выбран";
      el.buildAgent.appendChild(empty);
      el.buildEyebrow.textContent = "Агент не выбран";
      el.pickBuildAgentBtn.textContent = "Выбрать";
      el.buildPicked.textContent = "Нет агента";
      el.abilityGrid.innerHTML =
        '<p class="ability-empty">Выбери агента, чтобы увидеть его способности и прокрутить билд на раунд.</p>';
      el.buildNoteValue.textContent = "—";
      el.buildSpin.disabled = true;
      renderEconomy();
      return;
    }

    const icon = document.createElement("img");
    icon.className = "build-agent__icon";
    icon.src = agent.icon;
    icon.alt = "";
    const text = document.createElement("div");
    text.className = "build-agent__text";
    const name = document.createElement("strong");
    name.textContent = agent.name;
    const role = document.createElement("span");
    role.className = "build-agent__role";
    if (agent.roleIcon) {
      const ri = document.createElement("img");
      ri.src = agent.roleIcon;
      ri.alt = "";
      role.appendChild(ri);
    }
    const count = roundAbilities(agent).length;
    const countLabel = plural(count, ["способность", "способности", "способностей"]);
    role.appendChild(
      document.createTextNode(`${agent.role ? agent.role.name : "Агент"} · ${count} ${countLabel}`)
    );
    text.append(name, role);
    el.buildAgent.append(icon, text);

    el.buildEyebrow.textContent = `Агент · ${agent.name}`;
    el.pickBuildAgentBtn.textContent = "Сменить";

    const picks =
      state.build && state.build.agentId === agent.id && Array.isArray(state.build.picks)
        ? state.build.picks
        : null;

    renderAbilities(agent, picks);
    el.buildSpin.disabled = building;

    if (picks) updateBuildNote(agent, picks);
    else {
      el.buildPicked.textContent = `В прокруте ${count}`;
      el.buildNoteValue.textContent = "Нажми «Крутить билд»";
    }
    renderEconomy();
  }

  function makeAbilityCard(ability, stateName) {
    const card = document.createElement("article");
    card.className = "ability";
    card.dataset.slot = ability.slot;
    if (ability.desc) card.title = ability.desc;
    if (stateName === "picked") card.classList.add("is-picked");
    else if (stateName === "skipped") card.classList.add("is-skipped");
    else if (stateName === "ult") card.classList.add("ability--ult");

    const key = document.createElement("span");
    key.className = "ability__key";
    key.textContent = SLOT_KEY[ability.slot] || "?";

    const wrap = document.createElement("span");
    wrap.className = "ability__icon-wrap";
    const img = document.createElement("img");
    img.className = "ability__icon";
    img.src = ability.icon;
    img.alt = "";
    wrap.appendChild(img);

    const name = document.createElement("h3");
    name.className = "ability__name";
    name.textContent = ability.name;

    const status = document.createElement("span");
    status.className = "ability__state";
    if (stateName === "picked") status.textContent = "В билде";
    else if (stateName === "skipped") status.textContent = "Пропуск";
    else if (stateName === "ult") status.textContent = "Ультимейт · всегда";

    card.append(key, wrap, name, status);
    return card;
  }

  function renderAbilities(agent, picks) {
    el.abilityGrid.innerHTML = "";
    roundAbilities(agent).forEach((ability) => {
      const stateName = picks ? (picks.includes(ability.slot) ? "picked" : "skipped") : "idle";
      el.abilityGrid.appendChild(makeAbilityCard(ability, stateName));
    });

    const ultimate = (agent.abilities || []).find((ab) => ab.slot === "Ultimate");
    if (ultimate) el.abilityGrid.appendChild(makeAbilityCard(ultimate, "ult"));
  }

  function updateBuildNote(agent, picks) {
    const list = roundAbilities(agent);
    const names = list.filter((a) => picks.includes(a.slot)).map((a) => a.name);
    el.buildPicked.textContent = `Выбрано ${picks.length} из ${list.length}`;
    el.buildNoteValue.textContent = names.length ? names.join(" · ") : "—";
  }

  function flashBuild() {
    el.abilityGrid.querySelectorAll(".is-picked").forEach((card) => {
      card.classList.remove("is-fresh");
      void card.offsetWidth;
      card.classList.add("is-fresh");
      setTimeout(() => card.classList.remove("is-fresh"), 500);
    });
  }

  async function spinBuild() {
    if (building) return;
    const agent = agents.find((a) => a.id === state.currentAgent) || null;
    if (!agent) return;

    const list = roundAbilities(agent);
    if (!list.length) return;

    const slots = list.map((a) => a.slot);
    const pickCount = randInt(1, Math.max(1, slots.length - 1));
    const finalPicks = shuffle(slots).slice(0, pickCount);

    const subset = () => shuffle(slots).slice(0, randInt(1, Math.max(1, slots.length - 1)));

    building = true;
    el.buildSpin.disabled = true;
    haptic("impact", "medium");

    const started = performance.now();
    const duration = 950;

    function step() {
      const progress = Math.min(1, (performance.now() - started) / duration);
      renderAbilities(agent, subset());

      if (progress < 1) {
        setTimeout(step, 45 + 280 * Math.pow(progress, 3));
        return;
      }

      setTimeout(() => {
        renderAbilities(agent, finalPicks);
        state.build = { agentId: agent.id, picks: finalPicks };
        save();
        building = false;
        el.buildSpin.disabled = false;
        updateBuildNote(agent, finalPicks);
        renderEconomy();
        flashBuild();
        haptic("notify", "success");
      }, 110);
    }

    step();
  }

  /* ---------- экономика ---------- */

  function weaponByName(name) {
    return weapons.find((weapon) => weapon.name === name) || null;
  }

  function effectiveEcoMode(mode, credits) {
    if (mode !== "auto") return mode;
    if (credits >= 3900) return "full";
    if (credits >= 1900) return "force";
    return "eco";
  }

  function orderedEconomyAbilities(agent, picks) {
    if (!agent) return [];
    const picked = Array.isArray(picks) ? picks : [];
    const order = { Ability2: 0, Ability1: 1, Grenade: 2 };
    return roundAbilities(agent)
      .map((ability) => ({
        ...ability,
        cost: ABILITY_COST[ability.slot] || 0,
        picked: picked.includes(ability.slot),
      }))
      .sort((a, b) => {
        if (a.picked !== b.picked) return a.picked ? -1 : 1;
        return (order[a.slot] ?? 9) - (order[b.slot] ?? 9);
      });
  }

  function economyPlan() {
    const credits = state.credits;
    const requested = state.ecoMode;
    let mode = effectiveEcoMode(requested, credits);
    let weaponName = "Classic";
    let shieldKey = "none";

    if (mode === "full") {
      if (credits >= 2900) {
        weaponName = "Vandal";
        shieldKey = credits >= 3900 ? "heavy" : credits >= 3300 ? "light" : "none";
      } else {
        mode = "force";
      }
    }

    if (mode === "force") {
      if (credits >= 2600) {
        weaponName = "Spectre";
        shieldKey = "heavy";
      } else if (credits >= 2000) {
        weaponName = "Spectre";
        shieldKey = "light";
      } else if (credits >= 1950) {
        weaponName = "Marshal";
        shieldKey = "heavy";
      } else if (credits >= 1350) {
        weaponName = "Marshal";
        shieldKey = "light";
      } else if (credits >= 900) {
        weaponName = "Ghost";
        shieldKey = "light";
      } else if (credits >= 500) {
        weaponName = "Ghost";
        shieldKey = "none";
      } else {
        weaponName = "Classic";
        shieldKey = "none";
      }
    }

    if (mode === "eco") {
      weaponName = credits >= 500 ? "Ghost" : "Classic";
      shieldKey = "none";
    }

    const weapon = weaponByName(weaponName) || weapons[0];
    const shield = SHIELD_OPTIONS[shieldKey] || SHIELD_OPTIONS.none;
    const agent = agents.find((item) => item.id === state.currentAgent) || null;
    const picks =
      state.build && state.build.agentId === state.currentAgent && Array.isArray(state.build.picks)
        ? state.build.picks
        : [];
    const abilities = orderedEconomyAbilities(agent, picks);

    let remaining = credits - weapon.cost - shield.cost;
    const paidLimit = mode === "full" ? Infinity : mode === "force" ? 1 : 0;
    let paidCount = 0;
    const chosen = [];
    abilities.forEach((ability) => {
      if (ability.cost === 0) {
        chosen.push(ability);
        return;
      }
      if (paidCount < paidLimit && remaining >= ability.cost) {
        chosen.push(ability);
        remaining -= ability.cost;
        paidCount += 1;
      }
    });

    const abilityCost = chosen.reduce((sum, ability) => sum + ability.cost, 0);
    const total = weapon.cost + shield.cost + abilityCost;
    const left = credits - total;
    const labelMode = requested === "auto" ? mode : requested;

    let note;
    if (requested === "full" && total < 3900) {
      note = `До фулл-закупа не хватает ${3900 - total} кр. — бери по бюджету.`;
    } else if (requested === "force" && credits < 900) {
      note = "На форс не хватает — играй эко и копи кредиты.";
    } else if (mode === "full") {
      note = "Полный закуп: винтовка, тяжёлые щиты и способности.";
    } else if (mode === "force") {
      note = "Форс: закупайся на этот раунд и играй агрессивно.";
    } else {
      note =
        left > 0
          ? `Эко: сохрани ${left} кр. к следующему раунду.`
          : "Эко: играй тем, что есть, и копи на следующий раунд.";
    }
    if (!agent) note += " Выбери агента, чтобы учесть способности.";

    return {
      mode,
      labelMode,
      weapon,
      shield,
      abilities,
      chosen,
      abilityCost,
      total,
      left,
      note,
    };
  }

  function renderEconomy() {
    const plan = economyPlan();

    el.ecoCredits.textContent = String(state.credits);
    el.ecoRange.value = String(state.credits);
    el.ecoModeLabel.textContent = ECO_MODE_TITLES[plan.labelMode] || "Закуп";

    document.querySelectorAll(".eco-mode").forEach((button) => {
      const active = button.dataset.ecoMode === state.ecoMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    el.ecoWeaponImg.src = plan.weapon.icon;
    el.ecoWeaponImg.alt = plan.weapon.name;
    el.ecoWeaponName.textContent = plan.weapon.name;
    el.ecoWeaponCost.textContent = String(plan.weapon.cost);

    el.ecoShieldName.textContent = plan.shield.name;
    el.ecoShieldCost.textContent = String(plan.shield.cost);

    el.ecoAbilities.innerHTML = "";
    if (!plan.abilities.length) {
      const empty = document.createElement("span");
      empty.className = "eco-abilities__empty";
      empty.textContent = "Выбери агента";
      el.ecoAbilities.appendChild(empty);
    } else {
      plan.abilities.forEach((ability, index) => {
        const chip = document.createElement("span");
        chip.className = "eco-ability";
        chip.classList.toggle("is-on", plan.chosen.includes(ability));
        chip.classList.toggle("is-picked", ability.picked);
        chip.title = `${ability.name} · ${ability.picked ? "в билде" : "не в билде"}`;

        const rank = document.createElement("span");
        rank.className = "eco-ability__rank";
        rank.textContent = String(index + 1);

        const icon = document.createElement("img");
        icon.src = ability.icon;
        icon.alt = "";

        const key = document.createElement("span");
        key.className = "eco-ability__key";
        key.textContent = SLOT_KEY[ability.slot] || "?";

        const cost = document.createElement("span");
        cost.className = "eco-ability__cost";
        cost.textContent = String(ability.cost);

        chip.append(rank, icon, key, cost);
        el.ecoAbilities.appendChild(chip);
      });
    }

    el.ecoAbilityCost.textContent = String(plan.abilityCost);
    el.ecoTotal.textContent = String(plan.total);
    el.ecoLeft.textContent = String(plan.left);
    el.ecoNote.textContent = plan.note;
  }

  function setEconomyCredits(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
      renderEconomy();
      return;
    }
    const next = Math.max(0, Math.min(9000, Math.round(number / 100) * 100));
    if (next === state.credits) {
      renderEconomy();
      return;
    }
    state.credits = next;
    save();
    renderEconomy();
  }

  function setEconomyMode(mode) {
    if (!ECO_MODES.includes(mode)) return;
    haptic("selection");
    state.ecoMode = mode;
    save();
    renderEconomy();
  }

  /* ---------- прокрут ---------- */

  function roll(card, pool, render, finalItem, duration) {
    return new Promise((resolve) => {
      const started = performance.now();
      card.classList.add("is-rolling");

      function step() {
        const progress = Math.min(1, (performance.now() - started) / duration);
        render(randomOf(pool));

        if (progress < 1) {
          const delay = 40 + 340 * Math.pow(progress, 3);
          setTimeout(step, delay);
          return;
        }

        setTimeout(() => {
          render(finalItem);
          card.classList.remove("is-rolling");
          flashCard(card);
          resolve();
        }, 110);
      }

      step();
    });
  }

  async function spin() {
    if (spinning) return;

    const pa = poolAgents();
    const pw = poolWeapons();
    const wantAgent = state.mode !== "weapon";
    const wantWeapon = state.mode !== "agent";

    if ((wantAgent && !pa.length) || (wantWeapon && !pw.length)) return;

    spinning = true;
    el.spin.disabled = true;
    haptic("impact", "medium");

    const finalAgent = wantAgent ? randomOf(pa) : null;
    const finalWeapon = wantWeapon ? randomOf(pw) : null;

    const tasks = [];
    if (finalAgent) tasks.push(roll(el.agentCard, pa, renderAgent, finalAgent, 1150));
    if (finalWeapon) tasks.push(roll(el.weaponCard, pw, renderWeapon, finalWeapon, 1350));
    await Promise.all(tasks);

    spinning = false;
    el.spin.disabled = false;
    renderCounts();

    if (finalAgent) applyAgent(finalAgent);

    state.history.unshift({
      agent: finalAgent ? finalAgent.id : null,
      weapon: finalWeapon ? finalWeapon.id : null,
      t: Date.now(),
    });
    state.history = state.history.slice(0, HISTORY_LIMIT);
    save();
    renderHistory();
    haptic("notify", "success");
  }

  /* ---------- испытания на раунд ---------- */

  function challengeById(id) {
    return CHALLENGES.find((c) => c.id === id) || null;
  }

  function renderChallenge(challenge) {
    const has = !!challenge;
    const idx = has ? CHALLENGES.indexOf(challenge) + 1 : 0;
    const num = has ? pad3(idx) : "—";
    el.challengeCard.classList.toggle("is-empty", !has);
    el.challengeCatRow.hidden = !has;
    el.challengeHint.textContent = has ? "Выбрано на раунд" : `В пуле ${CHALLENGES.length} испытаний`;
    el.challengeFootValue.textContent = has ? challenge.tag : "Случайный челлендж";
    el.challengeCode.textContent = has ? `VR-${num}` : "VR-000";
    el.challengeMark.textContent = has ? num : "?";
    el.challengeNum.textContent = `# ${num}`;

    if (!has) {
      el.challengeCat.textContent = "";
      el.challengeTitle.textContent = "Случайное испытание";
      el.challengeText.textContent =
        "Нажми «Бросить испытание», и игра выберет челлендж на следующий раунд.";
      return;
    }

    el.challengeCat.textContent = challenge.tag;
    el.challengeTitle.textContent = challenge.title;
    el.challengeText.textContent = challenge.text;
  }

  function renderChallengeHistory() {
    el.challengeHistoryList.innerHTML = "";

    const items = state.challengeHistory.map(challengeById).filter(Boolean);
    el.challengeHistoryCount.textContent = `${items.length} ${plural(items.length, [
      "испытание",
      "испытания",
      "испытаний",
    ])}`;

    if (!items.length) {
      const li = document.createElement("li");
      li.className = "history-empty";
      li.textContent = "Пока пусто — брось испытание!";
      el.challengeHistoryList.appendChild(li);
      return;
    }

    items.forEach((challenge) => {
      const idx = CHALLENGES.indexOf(challenge) + 1;
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "hist-row";
      btn.type = "button";
      btn.title = challenge.text;

      const num = document.createElement("span");
      num.className = "hist-row__num";
      num.textContent = pad3(idx);

      const body = document.createElement("span");
      body.className = "hist-row__body";
      const name = document.createElement("span");
      name.className = "hist-row__name";
      name.textContent = challenge.title;
      const meta = document.createElement("span");
      meta.className = "hist-row__meta";
      meta.textContent = `${challenge.tag} · #${pad3(idx)}`;
      body.append(name, meta);

      const arrow = document.createElement("span");
      arrow.className = "hist-row__arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.innerHTML =
        '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

      btn.append(num, body, arrow);
      btn.addEventListener("click", () => {
        if (challengeRolling) return;
        haptic("selection");
        state.challenge = challenge.id;
        save();
        renderChallenge(challenge);
        flashCard(el.challengeCard);
      });

      li.appendChild(btn);
      el.challengeHistoryList.appendChild(li);
    });
  }

  function spinChallenge() {
    if (challengeRolling) return;

    // Не выдаём то же испытание два раза подряд.
    const current = challengeById(state.challenge);
    const pool = CHALLENGES.filter((c) => !current || c.id !== current.id);
    const final = randomOf(pool.length ? pool : CHALLENGES);

    challengeRolling = true;
    el.challengeBtn.disabled = true;
    el.challengeCard.classList.add("is-rolling");
    el.challengeCard.classList.remove("is-landed");
    haptic("impact", "medium");

    const started = performance.now();
    const duration = 1000;

    function step() {
      const progress = Math.min(1, (performance.now() - started) / duration);

      if (progress < 1) {
        renderChallenge(randomOf(CHALLENGES));
        el.challengeNum.textContent = "";
        setTimeout(step, 55 + 240 * Math.pow(progress, 3));
        return;
      }

      setTimeout(() => {
        renderChallenge(final);
        el.challengeCard.classList.remove("is-rolling");
        flashCard(el.challengeCard);

        state.challenge = final.id;
        state.challengeHistory = [
          final.id,
          ...state.challengeHistory.filter((id) => id !== final.id),
        ].slice(0, CHALLENGE_HISTORY_LIMIT);
        save();
        renderChallengeHistory();

        challengeRolling = false;
        el.challengeBtn.disabled = false;
        haptic("notify", "success");
      }, 110);
    }

    step();
  }

  /* ---------- карта и точка на раунд ---------- */

  const MAP_DIRS4 = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const mapGridCache = new Map();
  const mapInfoCache = new Map();

  function currentMap() {
    return maps.find((m) => m.id === state.map) || maps[0] || null;
  }

  function mapGrid(map) {
    if (!mapGridCache.has(map.id)) {
      mapGridCache.set(
        map.id,
        map.grid.map((row) => Uint8Array.from(row, (ch) => (ch === "1" ? 1 : 0)))
      );
    }
    return mapGridCache.get(map.id);
  }

  function mapInfo(map) {
    if (mapInfoCache.has(map.id)) return mapInfoCache.get(map.id);

    const grid = mapGrid(map);
    const gh = grid.length;
    const gw = grid[0].length;
    const cell = map.cell;

    const startCx = Math.max(0, Math.min(gw - 1, Math.floor(map.start[0] / cell)));
    const startCy = Math.max(0, Math.min(gh - 1, Math.floor(map.start[1] / cell)));

    const reach = Array.from({ length: gh }, () => new Uint8Array(gw));
    if (grid[startCy][startCx]) {
      const queue = [[startCx, startCy]];
      reach[startCy][startCx] = 1;
      for (let qi = 0; qi < queue.length; qi += 1) {
        const [x, y] = queue[qi];
        for (const [dx, dy] of MAP_DIRS4) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          if (!grid[ny][nx] || reach[ny][nx]) continue;
          reach[ny][nx] = 1;
          queue.push([nx, ny]);
        }
      }
    }

    const isClear = (x, y) => {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) return false;
          if (!reach[ny][nx]) return false;
        }
      }
      return true;
    };

    const candidates = [];
    for (let y = 1; y < gh - 1; y += 1) {
      for (let x = 1; x < gw - 1; x += 1) {
        if (!reach[y][x] || !isClear(x, y)) continue;
        if (Math.hypot(x - startCx, y - startCy) < 9) continue;
        candidates.push([x, y]);
      }
    }

    const siteCells = [];
    (map.sites || []).forEach(([sx, sy], siteIndex) => {
      const cx = Math.floor(sx / cell);
      const cy = Math.floor(sy / cell);
      let added = 0;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
          if (!reach[y][x] || !isClear(x, y)) continue;
          siteCells.push({ cell: [x, y], siteIndex });
          added += 1;
        }
      }
      if (!added) {
        let best = null;
        let bestDist = Infinity;
        for (const c of candidates) {
          const d = Math.hypot(c[0] - cx, c[1] - cy);
          if (d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
        if (best) siteCells.push({ cell: best, siteIndex });
      }
    });

    const info = { grid, gh, gw, reach, candidates, siteCells };
    mapInfoCache.set(map.id, info);
    return info;
  }

  function pickMapTarget(map) {
    const info = mapInfo(map);
    const useSite =
      info.siteCells.length > 0 && (Math.random() < 0.62 || !info.candidates.length);
    const rawPool = useSite ? info.siteCells : info.candidates;
    if (!rawPool.length) return null;
    const pool = useSite
      ? rawPool
      : rawPool.map((c) => ({ cell: c, siteIndex: null }));

    const prev = state.mapTarget;
    const prevX = prev ? Math.floor(prev.x / map.cell) : null;
    const prevY = prev ? Math.floor(prev.y / map.cell) : null;

    let pick = randomOf(pool);
    for (let i = 0; i < 10 && prev; i += 1) {
      if (Math.hypot(pick.cell[0] - prevX, pick.cell[1] - prevY) >= 4) break;
      pick = randomOf(pool);
    }
    return { cell: pick.cell, site: useSite, siteIndex: useSite ? pick.siteIndex : null };
  }

  function siteLetter(index) {
    return String.fromCharCode(65 + index);
  }

  function targetLetter(target) {
    if (!target || !target.site || !Number.isInteger(target.siteIndex)) return null;
    const map = currentMap();
    const count = map && map.sites ? map.sites.length : 0;
    if (target.siteIndex < 0 || target.siteIndex >= count) return null;
    return siteLetter(target.siteIndex);
  }

  function setMapDotPos(x, y) {
    el.mapDot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  function hideMapDot() {
    el.mapDot.classList.remove("is-visible", "is-searching", "is-landed");
  }

  function mapTargetLabel(target) {
    const letter = targetLetter(target);
    if (letter) return `Точка ${letter}`;
    return target && target.site ? "Точка на сайте" : "Точка на карте";
  }

  function updateMapSites(map, target) {
    el.mapSites.innerHTML = "";
    const activeLetter = targetLetter(target);
    (map.sites || []).forEach(([sx, sy], i) => {
      const letter = siteLetter(i);
      const badge = document.createElement("span");
      badge.className = "map-site";
      if (activeLetter === letter) badge.classList.add("is-target");
      badge.style.left = `${(sx / 1024) * 100}%`;
      badge.style.top = `${(sy / 1024) * 100}%`;
      badge.textContent = letter;
      el.mapSites.appendChild(badge);
    });
  }

  function updateMapTargetUI(map, target, stateName) {
    const letter = targetLetter(target);
    const sector = `Сектор ${String(map.name).toUpperCase()}`;

    if (stateName === "landed" && target) {
      updateMapSites(map, target);
      const lx = (target.x / 1024) * 100;
      const ly = (target.y / 1024) * 100;
      el.mapTargetLabel.textContent = letter ? `Точка ${letter}` : "Цель";
      el.mapTargetLabel.style.left = `${lx}%`;
      el.mapTargetLabel.style.top = `${ly}%`;
      el.mapTargetLabel.classList.toggle("is-below", target.y < 230);
      el.mapTargetLabel.classList.add("is-visible");
      el.mapFootLeft.textContent = `${sector} · цель ${letter || "—"}`;
      el.mapFootRight.textContent = `X ${Math.round(target.x)} · Y ${Math.round(target.y)}`;
      if (letter) {
        el.mapInfoBadge.textContent = letter;
      } else {
        el.mapInfoBadge.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
      }
      el.mapInfoBadge.classList.remove("is-idle", "is-point");
      el.mapTargetName.textContent = mapTargetLabel(target);
      el.mapInfoHint.textContent = letter
        ? `Сайт ${letter} · отмечено на карте`
        : "Точка на карте · вне сайта";
      return;
    }

    el.mapTargetLabel.classList.remove("is-visible");

    if (stateName === "searching") {
      updateMapSites(map, null);
      el.mapFootLeft.textContent = `${sector} · цель —`;
      el.mapFootRight.textContent = "X — · Y —";
      el.mapInfoBadge.textContent = "…";
      el.mapInfoBadge.classList.remove("is-idle", "is-point");
      el.mapTargetName.textContent = "Ищем точку…";
      el.mapInfoHint.textContent = "Красная точка выбирает место на карте";
      return;
    }

    updateMapSites(map, null);
    el.mapFootLeft.textContent = `${sector} · цель —`;
    el.mapFootRight.textContent = "X — · Y —";
    el.mapInfoBadge.textContent = "?";
    el.mapInfoBadge.classList.add("is-idle");
    el.mapInfoBadge.classList.remove("is-point");
    el.mapTargetName.textContent = "—";
    el.mapInfoHint.textContent = "Точка появится после прокрута";
  }

  function renderMap() {
    const map = currentMap();
    if (!map) return;

    if (state.map !== map.id) {
      state.map = map.id;
      save();
    }

    el.mapName.textContent = map.name;
    el.mapCountMeta.textContent = `${maps.length} ${plural(maps.length, [
      "карта",
      "карты",
      "карт",
    ])}`;

    if (el.mapImage.dataset.map !== map.id) {
      el.mapImage.dataset.map = map.id;
      el.mapImage.classList.add("is-loading");
      el.mapImage.src = map.image;
      el.mapImage.alt = `Карта ${map.name}`;
    }

    const target = state.mapTarget;
    if (target) {
      setMapDotPos(target.x, target.y);
      el.mapDot.classList.add("is-visible");
      el.mapDot.classList.remove("is-searching", "is-landed");
      el.mapEmpty.classList.add("is-hidden");
      el.mapStage.dataset.state = "landed";
      updateMapTargetUI(map, target, "landed");
    } else {
      hideMapDot();
      el.mapEmpty.classList.remove("is-hidden");
      el.mapStage.dataset.state = "idle";
      updateMapTargetUI(map, null, "idle");
    }
  }

  function resetMapTarget() {
    state.mapTarget = null;
    hideMapDot();
    el.mapEmpty.classList.remove("is-hidden");
    el.mapStage.dataset.state = "idle";
    const map = currentMap();
    if (map) updateMapTargetUI(map, null, "idle");
  }

  function spinMap() {
    if (mapRolling || !maps.length) return;
    const map = currentMap();
    if (!map) return;

    const info = mapInfo(map);
    const target = pickMapTarget(map);
    if (!target) return;

    const targetX = (target.cell[0] + 0.5) * map.cell;
    const targetY = (target.cell[1] + 0.5) * map.cell;

    mapRolling = true;
    el.mapRollBtn.disabled = true;
    el.mapSelectBtn.disabled = true;
    el.mapStage.dataset.state = "rolling";
    el.mapEmpty.classList.add("is-hidden");
    updateMapTargetUI(map, null, "searching");
    el.mapDot.classList.add("is-visible");
    el.mapDot.classList.remove("is-landed");
    el.mapDot.classList.add("is-searching");
    haptic("impact", "medium");

    const pool = info.candidates.length
      ? info.candidates
      : info.siteCells.map((entry) => entry.cell);
    const started = performance.now();
    const duration = 1150;

    function step() {
      if (!mapRolling) return;
      const progress = Math.min(1, (performance.now() - started) / duration);

      if (progress < 1) {
        const c = randomOf(pool);
        setMapDotPos((c[0] + 0.5) * map.cell, (c[1] + 0.5) * map.cell);
        setTimeout(step, 55 + 170 * Math.pow(progress, 2.4));
        return;
      }

      setMapDotPos(targetX, targetY);
      el.mapDot.classList.remove("is-searching");
      el.mapDot.classList.add("is-landed");
      el.mapStage.dataset.state = "landed";
      el.mapEmpty.classList.add("is-hidden");

      state.mapTarget = {
        x: targetX,
        y: targetY,
        site: target.site,
        siteIndex: target.siteIndex,
        map: map.id,
      };
      save();

      updateMapTargetUI(map, state.mapTarget, "landed");

      mapRolling = false;
      el.mapRollBtn.disabled = false;
      el.mapSelectBtn.disabled = false;
      haptic("notify", "success");
    }

    step();
  }

  function renderMapSelect() {
    const current = currentMap();
    el.mapPicker.innerHTML = "";

    maps.forEach((map) => {
      const isCurrent = current && map.id === current.id;
      const count = map.sites ? map.sites.length : 0;
      const sitesLabel = `${count} ${plural(count, ["сайт", "сайта", "сайтов"])}`;

      const pick = document.createElement("button");
      pick.type = "button";
      pick.className = "map-pick";
      pick.dataset.map = map.id;
      pick.classList.toggle("is-current", isCurrent);
      pick.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      pick.setAttribute("aria-label", `${map.name}, ${sitesLabel}`);

      const thumb = document.createElement("span");
      thumb.className = "map-pick__thumb";

      const img = document.createElement("img");
      img.src = map.cover || map.image;
      img.alt = "";
      img.loading = "lazy";
      img.draggable = false;
      thumb.appendChild(img);

      const check = document.createElement("span");
      check.className = "map-pick__check";
      check.setAttribute("aria-hidden", "true");
      check.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
      thumb.appendChild(check);

      const row = document.createElement("span");
      row.className = "map-pick__row";

      const name = document.createElement("span");
      name.className = "map-pick__name";
      name.textContent = map.name;

      const meta = document.createElement("span");
      meta.className = "map-pick__meta";
      meta.textContent = isCurrent ? "Выбрана" : sitesLabel;

      row.append(name, meta);
      pick.append(thumb, row);
      pick.addEventListener("click", () => selectMap(map.id));
      el.mapPicker.appendChild(pick);
    });

    el.mapPoolNote.textContent = `${maps.length} ${plural(maps.length, [
      "карта",
      "карты",
      "карт",
    ])} в ротации`;
  }

  function syncBodyLock() {
    document.body.classList.toggle(
      "no-scroll",
      !el.skinWeaponModal.hidden ||
        !el.skinModal.hidden ||
        !el.modal.hidden ||
        !el.mapModal.hidden
    );
  }

  function openMapModal() {
    if (mapRolling) return;
    renderMapSelect();
    el.mapModal.hidden = false;
    syncBodyLock();
    syncTelegramBack();
    const active =
      el.mapPicker.querySelector(".map-pick.is-current") || el.mapPicker.querySelector(".map-pick");
    if (active) active.focus();
  }

  function closeMapModal() {
    if (el.mapModal.hidden) return;
    el.mapModal.hidden = true;
    syncBodyLock();
    syncTelegramBack();
  }

  function selectMap(id) {
    if (mapRolling) return;
    const map = maps.find((item) => item.id === id);
    if (!map) return;
    haptic("selection");
    if (state.map !== map.id) {
      state.map = map.id;
      resetMapTarget();
      save();
      renderMap();
    }
    closeMapModal();
  }

  /* ---------- выбор агентов ---------- */

  function setDisabled(id, disabled) {
    const i = state.disabledAgents.indexOf(id);
    if (disabled && i === -1) state.disabledAgents.push(id);
    if (!disabled && i !== -1) state.disabledAgents.splice(i, 1);
  }

  function pickElement(agent, tagName) {
    const cell = document.createElement(tagName);
    cell.className = "pick";

    const img = document.createElement("img");
    img.className = "pick__avatar";
    img.src = agent.icon;
    img.alt = "";

    const name = document.createElement("span");
    name.className = "pick__name";
    name.textContent = agent.name;

    const role = document.createElement("span");
    role.className = "pick__role";
    if (agent.roleIcon) {
      const roleIcon = document.createElement("img");
      roleIcon.src = agent.roleIcon;
      roleIcon.alt = "";
      role.appendChild(roleIcon);
    }
    role.appendChild(document.createTextNode(agent.role ? agent.role.name : ""));

    cell.append(img, name, role);
    return cell;
  }

  function renderPicker() {
    el.agentPicker.innerHTML = "";

    agents.forEach((agent) => {
      if (pickerMode === "pool") {
        // Пул прокрута: вся карточка — чекбокс, клик по агенту включает/выключает.
        const off = state.disabledAgents.includes(agent.id);
        const cell = pickElement(agent, "label");
        cell.classList.toggle("is-off", off);
        cell.title = "Включить или выключить в случайном прокруте";

        const input = document.createElement("input");
        input.type = "checkbox";
        input.className = "pick__input";
        input.checked = !off;
        input.setAttribute("aria-label", `${agent.name}: участвует в прокруте`);

        const box = document.createElement("span");
        box.className = "pick__check";

        cell.prepend(input, box);
        input.addEventListener("change", () => {
          setDisabled(agent.id, !input.checked);
          cell.classList.toggle("is-off", !input.checked);
          save();
          renderCounts();
        });

        el.agentPicker.appendChild(cell);
        return;
      }

      // Выбор агента для билда: клик сразу выбирает агента.
      const cell = pickElement(agent, "button");
      cell.type = "button";
      cell.classList.toggle("is-current", agent.id === state.currentAgent);
      cell.addEventListener("click", () => {
        haptic("selection");
        applyAgent(agent);
        closePicker();
      });
      el.agentPicker.appendChild(cell);
    });
  }

  function openPicker(mode) {
    pickerMode = mode === "select" ? "select" : "pool";
    const isPool = pickerMode === "pool";

    el.modalTitle.textContent = isPool ? "Пул агентов" : "Выбор агента";
    el.modalDesc.textContent = isPool
      ? "Нажми на агента, чтобы включить или выключить его в случайном прокруте."
      : "Нажми на агента, чтобы выбрать его и прокрутить билд.";
    el.modalBulk.hidden = !isPool;

    renderPicker();
    el.modal.hidden = false;
    syncBodyLock();
    syncTelegramBack();
    const close = el.modal.querySelector(".modal__close");
    if (close) close.focus();
  }

  function closePicker() {
    if (el.modal.hidden) return;
    el.modal.hidden = true;
    syncBodyLock();
    syncTelegramBack();
  }

  /* ---------- скины ---------- */

  function normalizeSkinText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/\u00a0/g, " ")
      .replace(/["'«»„“”`´’]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function skinTier(skin) {
    return (
      skinTierById.get(skin && skin.tier) ||
      skinTierById.get("") || {
        id: "",
        name: "Стандартный скин",
        short: "Стандарт",
        color: "#8b949e",
        rank: -1,
      }
    );
  }

  function skinsWeapons() {
    const rank = (category) => {
      const index = CATEGORY_ORDER.indexOf(category);
      return index === -1 ? 99 : index;
    };
    return weapons
      .filter((weapon) => (skinsByWeapon.get(weapon.id) || []).length > 0)
      .sort(
        (a, b) => rank(a.category) - rank(b.category) || a.name.localeCompare(b.name, "en")
      );
  }

  function currentSkinWeapon() {
    const known = state.skinWeapon
      ? weapons.find(
          (weapon) => weapon.id === state.skinWeapon && skinsByWeapon.has(weapon.id)
        )
      : null;
    if (known) return known;
    const vandal = weapons.find(
      (weapon) => weapon.name === "Vandal" && skinsByWeapon.has(weapon.id)
    );
    if (vandal) return vandal;
    return skinsWeapons()[0] || { id: null, name: "Оружие", icon: "", category: "" };
  }

  function disabledSkins(weaponId) {
    const list = state.skinDisabled[weaponId];
    return Array.isArray(list) ? list : [];
  }

  function poolSkins(weaponId) {
    const all = skinsByWeapon.get(weaponId) || [];
    const off = disabledSkins(weaponId);
    if (!off.length) return all.slice();
    return all.filter((skin) => !off.includes(skin.id));
  }

  function currentSkin() {
    if (!state.skinCurrent) return null;
    const skin = skinById.get(state.skinCurrent);
    if (!skin) return null;
    const weapon = currentSkinWeapon();
    return skin.weapon === weapon.id ? skin : null;
  }

  function setSkinDisabled(weaponId, skinId, disabled) {
    if (!skinsByWeapon.has(weaponId)) return;
    const list = disabledSkins(weaponId).slice();
    const index = list.indexOf(skinId);
    if (disabled && index === -1) list.push(skinId);
    if (!disabled && index !== -1) list.splice(index, 1);
    if (list.length) state.skinDisabled[weaponId] = list;
    else delete state.skinDisabled[weaponId];
    save();
  }

  function renderSkinWeaponSelect() {
    const weapon = currentSkinWeapon();
    el.skinWeaponSelectIcon.src = weapon.icon || "";
    el.skinWeaponSelectIcon.alt = "";
    el.skinWeaponSelectName.textContent = weapon.name;
    el.skinWeaponSelectBtn.disabled = skinRolling;
    el.skinWeaponSelectBtn.setAttribute(
      "aria-label",
      weapon.id
        ? `Оружие для скина: ${weapon.name}. Сменить`
        : "Выбрать оружие для скина"
    );
  }

  function renderSkinWeaponPicker() {
    const list = skinsWeapons();
    const weaponNow = currentSkinWeapon();
    el.skinWeaponPicker.innerHTML = "";

    list.forEach((weapon) => {
      const isCurrent = weapon.id === weaponNow.id;
      const count = (skinsByWeapon.get(weapon.id) || []).length;
      const countLabel = `${count} ${plural(count, [
        "скин",
        "скина",
        "скинов",
      ])}`;

      const pick = document.createElement("button");
      pick.type = "button";
      pick.className = "map-pick weapon-pick";
      pick.dataset.weapon = weapon.id;
      pick.classList.toggle("is-current", isCurrent);
      pick.setAttribute("aria-pressed", String(isCurrent));
      pick.setAttribute("aria-label", `${weapon.name}, ${countLabel}`);

      const stage = document.createElement("span");
      stage.className = "weapon-pick__stage";

      const img = document.createElement("img");
      img.src = weapon.icon;
      img.alt = "";
      img.loading = "lazy";
      img.draggable = false;
      stage.appendChild(img);

      const check = document.createElement("span");
      check.className = "map-pick__check";
      check.setAttribute("aria-hidden", "true");
      check.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
      stage.appendChild(check);

      const row = document.createElement("span");
      row.className = "map-pick__row";

      const name = document.createElement("span");
      name.className = "map-pick__name";
      name.textContent = weapon.name;

      const meta = document.createElement("span");
      meta.className = "map-pick__meta";
      meta.textContent = isCurrent ? "Выбрано" : countLabel;

      row.append(name, meta);
      pick.append(stage, row);
      pick.addEventListener("click", () => selectSkinWeapon(weapon.id));
      el.skinWeaponPicker.appendChild(pick);
    });

    el.skinWeaponPoolNote.textContent = `${list.length} ${plural(
      list.length,
      ["оружие", "оружия", "оружий"]
    )} со скинами`;
  }

  function openSkinWeaponModal() {
    if (skinRolling) return;
    renderSkinWeaponPicker();
    el.skinWeaponModal.hidden = false;
    syncBodyLock();
    syncTelegramBack();
    const active =
      el.skinWeaponPicker.querySelector(".weapon-pick.is-current") ||
      el.skinWeaponPicker.querySelector(".weapon-pick");
    if (active) active.focus();
  }

  function closeSkinWeaponModal() {
    if (el.skinWeaponModal.hidden) return;
    el.skinWeaponModal.hidden = true;
    syncBodyLock();
    syncTelegramBack();
  }

  function selectSkinWeapon(id) {
    if (skinRolling) return;
    const weapon = skinsWeapons().find((item) => item.id === id);
    if (!weapon) return;
    haptic("selection");
    if (state.skinWeapon !== weapon.id) {
      state.skinWeapon = weapon.id;
      if (state.skinCurrent) {
        const skin = skinById.get(state.skinCurrent);
        if (!skin || skin.weapon !== weapon.id) state.skinCurrent = null;
      }
      save();
      renderSkinWeaponSelect();
      renderSkinCard(currentSkin());
      renderSkinCounts();
    }
    closeSkinWeaponModal();
    el.skinWeaponSelectBtn.focus();
  }

  function renderSkinCard(skin) {
    const weapon = currentSkinWeapon();
    const tier = skin ? skinTier(skin) : null;
    el.skinCard.classList.toggle("is-empty", !skin);
    el.skinCard.style.setProperty("--rarity", tier ? tier.color : "#8b949e");

    if (!skin) {
      el.skinImage.hidden = true;
      el.skinImage.removeAttribute("src");
      el.skinImage.alt = "";
      el.skinPlaceholder.hidden = false;
      el.skinTierName.textContent = "Скин";
      el.skinEyebrow.textContent =
        weapon.id ? `Скин на ${weapon.name}` : "Скин на оружие";
      el.skinName.textContent = "—";
      el.skinName.removeAttribute("title");
      el.skinNameEn.removeAttribute("title");
      const total = weapon.id ? (skinsByWeapon.get(weapon.id) || []).length : 0;
      const pool = weapon.id ? poolSkins(weapon.id).length : 0;
      el.skinNameEn.textContent =
        total && !pool ? "Пул пуст — включи скины в настройках" : "Нажми «Крутить скин»";
      return;
    }

    el.skinImage.src = skin.img;
    el.skinImage.alt = skin.en || skin.ru;
    el.skinImage.hidden = false;
    el.skinPlaceholder.hidden = true;
    el.skinTierName.textContent = tier.name;
    el.skinEyebrow.textContent = `${weapon.name} · скин на раунд`;
    el.skinName.textContent = skin.ru;
    el.skinName.title = skin.ru;
    el.skinNameEn.textContent = skin.en || "—";
    el.skinNameEn.title = skin.en || "";
  }

  function renderSkinCounts() {
    const weapon = currentSkinWeapon();
    const total = weapon.id ? (skinsByWeapon.get(weapon.id) || []).length : 0;
    const pool = weapon.id ? poolSkins(weapon.id).length : 0;
    el.skinPoolCount.textContent = `${pool} / ${total}`;
    el.skinSpin.disabled = skinRolling || pool === 0;
    el.skinPickBtn.disabled = skinRolling;
    el.skinWeaponSelectBtn.disabled = skinRolling;
    el.skinsMeta.textContent = `${SKINS.length} ${plural(SKINS.length, [
      "скин",
      "скина",
      "скинов",
    ])} в базе`;
  }

  function syncSkinPoolUI() {
    renderSkinCard(currentSkin());
    renderSkinCounts();
  }

  function renderSkinsTab() {
    renderSkinWeaponSelect();
    renderSkinCard(currentSkin());
    renderSkinCounts();
  }

  async function spinSkins() {
    if (skinRolling) return;
    const weapon = currentSkinWeapon();
    const pool = weapon.id ? poolSkins(weapon.id) : [];
    if (!pool.length) return;

    skinRolling = true;
    el.skinSpin.disabled = true;
    el.skinPickBtn.disabled = true;
    el.skinWeaponSelectBtn.disabled = true;
    haptic("impact", "medium");

    const previous = currentSkin();
    const fresh = previous ? pool.filter((skin) => skin.id !== previous.id) : pool;
    const finalSkin = randomOf(fresh.length ? fresh : pool);

    await roll(el.skinCard, pool, renderSkinCard, finalSkin, 1450);

    state.skinCurrent = finalSkin.id;
    save();
    skinRolling = false;
    renderSkinCounts();
    renderSkinWeaponSelect();
    haptic("notify", "success");
  }

  /* ---------- выбор скинов ---------- */

  function availableSkinTiers(weaponId) {
    const counts = new Map();
    (skinsByWeapon.get(weaponId) || []).forEach((skin) => {
      const key = skin.tier || "";
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return SKIN_TIERS.filter((tier) => counts.has(tier.id)).map((tier) => ({
      tier,
      count: counts.get(tier.id),
    }));
  }

  function renderSkinRarityChips() {
    const weaponId = skinPickerWeapon;
    el.skinRarityChips.innerHTML = "";
    if (!weaponId) return;

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "chip chip--rarity";
    const allActive = skinPickerRarities.length === 0;
    allBtn.classList.toggle("is-active", allActive);
    allBtn.setAttribute("aria-pressed", String(allActive));
    const allLabel = document.createElement("span");
    allLabel.textContent = "Все редкости";
    allBtn.append(allLabel);
    allBtn.addEventListener("click", () => {
      if (!skinPickerRarities.length) return;
      haptic("selection");
      skinPickerRarities = [];
      renderSkinRarityChips();
      applySkinPickerFilters();
      el.skinPicker.scrollTop = 0;
    });
    el.skinRarityChips.appendChild(allBtn);

    availableSkinTiers(weaponId).forEach(({ tier, count }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip chip--rarity";
      btn.style.setProperty("--tier", tier.color);
      const active = skinPickerRarities.includes(tier.id);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));

      const dot = document.createElement("span");
      dot.className = "chip__dot";
      dot.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = tier.short || tier.name;
      const num = document.createElement("small");
      num.textContent = String(count);
      btn.append(dot, label, num);

      btn.addEventListener("click", () => {
        haptic("selection");
        toggleInArray(skinPickerRarities, tier.id);
        renderSkinRarityChips();
        applySkinPickerFilters();
        el.skinPicker.scrollTop = 0;
      });
      el.skinRarityChips.appendChild(btn);
    });
  }

  function skinSearchTokens(query) {
    const normalized = normalizeSkinText(query);
    return normalized ? normalized.split(" ").filter(Boolean) : [];
  }

  function skinPickerNoteText() {
    const weaponId = skinPickerWeapon;
    if (!weaponId) return "";
    const total = (skinsByWeapon.get(weaponId) || []).length;
    const pool = poolSkins(weaponId).length;
    const shown = el.skinPicker.querySelectorAll(".skin-pick:not([hidden])").length;
    let text = `В пуле: ${pool} из ${total}`;
    if (shown !== total) text += ` · найдено ${shown}`;
    if (!pool) text += " · выбери хотя бы один";
    return text;
  }

  function applySkinPickerFilters() {
    const tokens = skinSearchTokens(skinPickerSearch);
    const rarityFilter = skinPickerRarities.length > 0;
    let visible = 0;

    Array.from(el.skinPicker.children).forEach((tile) => {
      const matchTier = !rarityFilter || skinPickerRarities.includes(tile.dataset.tier);
      const hay = tile.dataset.hay || "";
      const matchQuery = !tokens.length || tokens.every((token) => hay.includes(token));
      const show = matchTier && matchQuery;
      tile.hidden = !show;
      if (show) visible += 1;
    });

    el.skinPicker.hidden = visible === 0;
    el.skinPickerEmpty.hidden = visible !== 0;
    el.skinSelectAll.disabled = visible === 0;
    el.skinSelectNone.disabled = visible === 0;
    el.skinModalNote.textContent = skinPickerNoteText();
  }

  function syncSkinSearchClear() {
    el.skinSearchClear.hidden = !el.skinSearch.value;
  }

  function renderSkinPickerGrid() {
    const weaponId = skinPickerWeapon;
    el.skinPicker.innerHTML = "";
    if (!weaponId) return;

    const off = disabledSkins(weaponId);
    skinPickerOrder.forEach((skin) => {
      const tier = skinTier(skin);
      const isOff = off.includes(skin.id);

      const tile = document.createElement("label");
      tile.className = "skin-pick";
      tile.dataset.tier = skin.tier || "";
      tile.dataset.hay = normalizeSkinText(`${skin.ru} ${skin.en}`);
      tile.dataset.skin = skin.id;
      tile.style.setProperty("--tier", tier.color);
      tile.classList.toggle("is-off", isOff);

      const input = document.createElement("input");
      input.type = "checkbox";
      input.className = "pick__input";
      input.checked = !isOff;
      input.setAttribute("aria-label", `${skin.ru}: участвует в прокруте`);

      const box = document.createElement("span");
      box.className = "pick__check skin-pick__check";

      const media = document.createElement("span");
      media.className = "skin-pick__media";
      const img = document.createElement("img");
      img.src = skin.img;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.draggable = false;
      media.appendChild(img);

      const dot = document.createElement("span");
      dot.className = "skin-pick__tier";
      dot.title = tier.name;

      const body = document.createElement("span");
      body.className = "skin-pick__body";
      const nameRu = document.createElement("span");
      nameRu.className = "skin-pick__ru";
      nameRu.textContent = skin.ru;
      const nameEn = document.createElement("span");
      nameEn.className = "skin-pick__en";
      nameEn.textContent = skin.en;
      body.append(nameRu, nameEn);

      tile.append(input, box, media, dot, body);

      input.addEventListener("change", () => {
        haptic("selection");
        tile.classList.toggle("is-off", !input.checked);
        setSkinDisabled(weaponId, skin.id, !input.checked);
        syncSkinPoolUI();
        el.skinModalNote.textContent = skinPickerNoteText();
      });

      el.skinPicker.appendChild(tile);
    });

    applySkinPickerFilters();
  }

  function openSkinModal() {
    if (skinRolling) return;
    const weapon = currentSkinWeapon();
    if (!weapon.id) return;

    skinPickerWeapon = weapon.id;
    skinPickerRarities = [];
    skinPickerSearch = "";
    el.skinSearch.value = "";
    syncSkinSearchClear();
    skinPickerOrder = shuffle((skinsByWeapon.get(weapon.id) || []).slice());
    el.skinModalTitle.textContent = `Скины ${weapon.name}`;

    renderSkinRarityChips();
    renderSkinPickerGrid();
    el.skinPicker.scrollTop = 0;

    el.skinModal.hidden = false;
    syncBodyLock();
    syncTelegramBack();
    const close = el.skinModal.querySelector(".modal__close");
    if (close) close.focus();
  }

  function closeSkinModal() {
    if (el.skinModal.hidden) return;
    el.skinModal.hidden = true;
    syncBodyLock();
    syncTelegramBack();
    syncSkinPoolUI();
  }

  function resetSkinFilters() {
    skinPickerRarities = [];
    skinPickerSearch = "";
    el.skinSearch.value = "";
    syncSkinSearchClear();
    renderSkinRarityChips();
    applySkinPickerFilters();
    el.skinPicker.scrollTop = 0;
  }

  function setVisibleSkinTiles(enabled) {
    const weaponId = skinPickerWeapon;
    if (!weaponId) return;
    const tiles = Array.from(el.skinPicker.querySelectorAll(".skin-pick:not([hidden])"));
    if (!tiles.length) return;

    const list = disabledSkins(weaponId).slice();
    tiles.forEach((tile) => {
      const input = tile.querySelector(".pick__input");
      const id = tile.dataset.skin;
      if (input) input.checked = enabled;
      tile.classList.toggle("is-off", !enabled);
      const index = list.indexOf(id);
      if (!enabled && index === -1) list.push(id);
      if (enabled && index !== -1) list.splice(index, 1);
    });

    if (list.length) state.skinDisabled[weaponId] = list;
    else delete state.skinDisabled[weaponId];
    save();
    syncSkinPoolUI();
    el.skinModalNote.textContent = skinPickerNoteText();
  }

  /* ---------- вкладки ---------- */

  function setTab(tab) {
    state.tab =
      tab === "build" ||
      tab === "map" ||
      tab === "challenges" ||
      tab === "team" ||
      tab === "skins"
        ? tab
        : "roll";
    save();

    document.querySelectorAll(".tab").forEach((btn) => {
      const active = btn.dataset.tab === state.tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    el.rollView.hidden = state.tab !== "roll";
    el.teamView.hidden = state.tab !== "team";
    el.buildView.hidden = state.tab !== "build";
    el.skinsView.hidden = state.tab !== "skins";
    el.mapView.hidden = state.tab !== "map";
    el.challengeView.hidden = state.tab !== "challenges";

    if (state.tab === "build") {
      if (!state.currentAgent) {
        const pool = poolAgents();
        if (pool.length) applyAgent(randomOf(pool));
      }
      renderBuildAgent();
    }

    if (state.tab === "skins") renderSkinsTab();
    if (state.tab === "map") renderMap();

    syncTelegramBack();
  }

  /* ---------- обработчики ---------- */

  function bind() {
    document.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        setTab(btn.dataset.tab);
      });
    });

    document.querySelectorAll(".mode").forEach((btn) => {
      btn.addEventListener("click", () => {
        haptic("selection");
        state.mode = btn.dataset.mode;
        save();
        renderMode();
        renderCounts();
      });
    });

    el.spin.addEventListener("click", spin);
    el.teamSpin.addEventListener("click", spinTeam);
    el.teamRoster.addEventListener("click", (e) => {
      const slot = e.target.closest(".team-slot");
      if (!slot) return;
      const index = Number(slot.dataset.slot);
      if (!Number.isInteger(index)) return;
      if (!slot.classList.contains("is-empty")) haptic("selection");
      rerollTeamSlot(index);
    });

    el.ecoMinus.addEventListener("click", () => {
      haptic("selection");
      setEconomyCredits(state.credits - 100);
    });
    el.ecoPlus.addEventListener("click", () => {
      haptic("selection");
      setEconomyCredits(state.credits + 100);
    });
    el.ecoRange.addEventListener("input", () => setEconomyCredits(el.ecoRange.value));
    document.querySelectorAll(".eco-mode").forEach((button) => {
      button.addEventListener("click", () => setEconomyMode(button.dataset.ecoMode));
    });

    el.buildSpin.addEventListener("click", spinBuild);
    el.skinSpin.addEventListener("click", spinSkins);
    el.skinPickBtn.addEventListener("click", openSkinModal);
    el.skinModal.querySelectorAll("[data-close-skins]").forEach((node) => {
      node.addEventListener("click", closeSkinModal);
    });
    el.skinWeaponSelectBtn.addEventListener("click", openSkinWeaponModal);
    el.skinWeaponModal
      .querySelectorAll("[data-close-skin-weapon]")
      .forEach((node) => {
        node.addEventListener("click", closeSkinWeaponModal);
      });
    el.skinSelectAll.addEventListener("click", () => {
      if (!el.skinSelectAll.disabled) haptic("selection");
      setVisibleSkinTiles(true);
    });
    el.skinSelectNone.addEventListener("click", () => {
      if (!el.skinSelectNone.disabled) haptic("selection");
      setVisibleSkinTiles(false);
    });
    el.skinFilterReset.addEventListener("click", () => {
      haptic("selection");
      resetSkinFilters();
    });
    el.skinSearch.addEventListener("input", () => {
      skinPickerSearch = el.skinSearch.value;
      syncSkinSearchClear();
      applySkinPickerFilters();
      el.skinPicker.scrollTop = 0;
    });
    el.skinSearchClear.addEventListener("click", () => {
      skinPickerSearch = "";
      el.skinSearch.value = "";
      syncSkinSearchClear();
      applySkinPickerFilters();
      el.skinPicker.scrollTop = 0;
      el.skinSearch.focus();
    });

    el.challengeBtn.addEventListener("click", spinChallenge);
    el.mapRollBtn.addEventListener("click", spinMap);

    el.mapSelectBtn.addEventListener("click", openMapModal);
    el.mapModal.querySelectorAll("[data-close-map]").forEach((node) => {
      node.addEventListener("click", closeMapModal);
    });

    el.mapImage.addEventListener("load", () => {
      el.mapImage.classList.remove("is-loading");
    });

    el.pickAgentBtn.addEventListener("click", () => openPicker("pool"));
    el.pickBuildAgentBtn.addEventListener("click", () => openPicker("select"));

    el.modal.querySelectorAll("[data-close]").forEach((node) => {
      node.addEventListener("click", closePicker);
    });

    el.agentsAll.addEventListener("click", () => {
      state.disabledAgents = [];
      save();
      renderPicker();
      renderCounts();
    });

    el.agentsNone.addEventListener("click", () => {
      state.disabledAgents = agents.map((a) => a.id);
      save();
      renderPicker();
      renderCounts();
    });

    document.querySelectorAll("[data-reset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.reset === "roles") state.roles = [];
        else state.categories = [];
        save();
        renderChips();
        renderCounts();
      });
    });

    el.clearBtn.addEventListener("click", () => {
      state.history = [];
      save();
      renderHistory();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!el.skinWeaponModal.hidden) {
          closeSkinWeaponModal();
          return;
        }
        if (!el.skinModal.hidden) {
          closeSkinModal();
          return;
        }
        if (!el.mapModal.hidden) {
          closeMapModal();
          return;
        }
        if (!el.modal.hidden) {
          closePicker();
          return;
        }
      }
      if (
        el.modal.hidden === false ||
        el.mapModal.hidden === false ||
        el.skinModal.hidden === false ||
        el.skinWeaponModal.hidden === false
      ) {
        return;
      }
      if (e.code !== "Space") return;

      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (
        tag === "button" &&
        e.target !== el.spin &&
        e.target !== el.teamSpin &&
        e.target !== el.buildSpin &&
        e.target !== el.skinSpin &&
        e.target !== el.challengeBtn &&
        e.target !== el.mapRollBtn
      ) {
        // пробел на сфокусированной кнопке пусть работает как обычный клик
        return;
      }

      e.preventDefault();
      if (state.tab === "team") spinTeam();
      else if (state.tab === "build") spinBuild();
      else if (state.tab === "skins") spinSkins();
      else if (state.tab === "map") spinMap();
      else if (state.tab === "challenges") spinChallenge();
      else spin();
    });
  }

  function preload() {
    const sources = [
      ...agents.map((a) => a.icon),
      ...weapons.map((w) => w.icon),
      ...roles.map((r) => r.icon),
      ...agents.flatMap((a) => (a.abilities || []).map((ab) => ab.icon)),
      ...maps.map((m) => m.image),
      ...maps.map((m) => m.cover),
    ].filter(Boolean);

    const unique = Array.from(new Set(sources));
    if (!unique.length) return Promise.resolve();

    let done = 0;
    const loading = unique.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          const tick = () => {
            done += 1;
            setBootProgress(0.08 + 0.84 * (done / unique.length));
            resolve();
          };
          img.onload = tick;
          img.onerror = tick;
          img.src = src;
        })
    );

    return Promise.race([Promise.all(loading), delay(9000)]);
  }

  /* ---------- старт ---------- */

  load();
  renderMode();
  renderChips();
  renderCounts();
  renderHistory();
  resetCards();
  renderTeam();
  renderBuildAgent();
  renderEconomy();
  renderSkinsTab();
  renderChallenge(challengeById(state.challenge));
  renderChallengeHistory();
  renderMapSelect();
  renderMap();
  setTab(state.tab);
  bind();
  initTelegram();

  document.addEventListener("contextmenu", (e) => e.preventDefault());

  requestAnimationFrame(renderBoot);
  setBootProgress(0.08);

  preload().then(() => {
    setBootProgress(1);
    boot.ready = true;
  });
})();
