(function () {
  "use strict";

  const { agents, weapons, roles, maps = [] } = window.VALO_DATA;

  const CATEGORY_LABELS = {
    Sidearm: "Пистолеты",
    SMG: "ПП",
    Shotgun: "Дробовики",
    Rifle: "Винтовки",
    Sniper: "Снайперские",
    Heavy: "Тяжёлое",
  };

  const CATEGORY_ORDER = ["Sidearm", "SMG", "Shotgun", "Rifle", "Sniper", "Heavy"];

  // Официальные русские названия оружия (для новых стволов оставляем оригинал).
  const WEAPON_RU = {
    Classic: "Классик",
    Shorty: "Коротыш",
    Frenzy: "Френзи",
    Ghost: "Призрак",
    Bandit: "Бандит",
    Sheriff: "Шериф",
    Bucky: "Баки",
    Marshal: "Маршал",
    Stinger: "Стингер",
    Ares: "Арес",
    Spectre: "Спектр",
    Judge: "Судья",
    Bulldog: "Бульдог",
    Guardian: "Стражник",
    Outlaw: "Изгой",
    Phantom: "Фантом",
    Vandal: "Вандал",
    Odin: "Один",
    Operator: "Оператор",
  };

  const SLOT_KEY = {
    Grenade: "C",
    Ability1: "Q",
    Ability2: "E",
    Ultimate: "X",
    Passive: "P",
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
    history: [],
    challenge: null,
    challengeHistory: [],
    map: null,
    mapTarget: null,
    mapPath: null,
    mapShowPath: false,
  };

  let spinning = false;
  let building = false;
  let challengeRolling = false;
  let mapRolling = false;
  let pickerMode = "pool";

  const $ = (sel) => document.querySelector(sel);

  const tg =
    window.Telegram && window.Telegram.WebApp
      ? window.Telegram.WebApp
      : null;
  const inTelegram = !!(tg && tg.platform && tg.platform !== "unknown");

  const el = {
    rollView: $("#rollView"),
    buildView: $("#buildView"),
    board: $("#board"),
    agentCard: $("#agentCard"),
    weaponCard: $("#weaponCard"),
    agentImg: $("#agentImg"),
    agentName: $("#agentName"),
    agentSub: $("#agentSub"),
    agentRoleIcon: $("#agentRoleIcon"),
    agentPlaceholder: $("#agentPlaceholder"),
    weaponImg: $("#weaponImg"),
    weaponName: $("#weaponName"),
    weaponSub: $("#weaponSub"),
    weaponPlaceholder: $("#weaponPlaceholder"),
    agentCount: $("#agentCount"),
    weaponCount: $("#weaponCount"),
    spin: $("#spinBtn"),
    buildSpin: $("#buildSpinBtn"),
    roleChips: $("#roleChips"),
    catChips: $("#catChips"),
    poolInfo: $("#poolInfo"),
    poolEditBtn: $("#poolEditBtn"),
    pickAgentBtn: $("#pickAgentBtn"),
    pickBuildAgentBtn: $("#pickBuildAgentBtn"),
    historyList: $("#historyList"),
    clearBtn: $("#clearBtn"),
    buildAgent: $("#buildAgent"),
    buildNote: $("#buildNote"),
    abilityGrid: $("#abilityGrid"),
    modal: $("#agentModal"),
    modalTitle: $("#agentModalTitle"),
    modalDesc: $("#agentModalDesc"),
    modalBulk: $("#modalBulk"),
    agentPicker: $("#agentPicker"),
    agentsAll: $("#agentsAll"),
    agentsNone: $("#agentsNone"),
    challengeView: $("#challengeView"),
    challengeCard: $("#challengeCard"),
    challengeCat: $("#challengeCat"),
    challengeNum: $("#challengeNum"),
    challengeMark: $("#challengeMark"),
    challengeTitle: $("#challengeTitle"),
    challengeText: $("#challengeText"),
    challengeHint: $("#challengeHint"),
    challengeBtn: $("#challengeBtn"),
    challengeHistoryList: $("#challengeHistoryList"),
    mapView: $("#mapView"),
    mapSelect: $("#mapSelect"),
    mapPathToggle: $("#mapPathToggle"),
    mapStage: $("#mapStage"),
    mapImage: $("#mapImage"),
    mapPath: $("#mapPath"),
    mapDot: $("#mapDot"),
    mapEmpty: $("#mapEmpty"),
    mapTargetName: $("#mapTargetName"),
    mapInfoHint: $("#mapInfoHint"),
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

    if (["build", "map", "challenges", "roll"].includes(saved.tab)) state.tab = saved.tab;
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
    if (typeof saved.map === "string" && maps.some((m) => m.id === saved.map)) {
      state.map = saved.map;
    }
    if (typeof saved.mapShowPath === "boolean") {
      state.mapShowPath = saved.mapShowPath;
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
        map: activeMapId,
      };
    }
    if (
      state.mapTarget &&
      Array.isArray(saved.mapPath) &&
      saved.mapPath.length >= 2 &&
      saved.mapPath.every(
        (p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])
      )
    ) {
      state.mapPath = saved.mapPath;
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
    const show = !el.modal.hidden || state.tab !== "roll";
    tgCall(() => (show ? tg.BackButton.show() : tg.BackButton.hide()));
  }

  function initTelegram() {
    if (!inTelegram) return;

    tgCall(() => tg.ready());
    tgCall(() => tg.expand());
    tgCall(() => tg.disableVerticalSwipes && tg.disableVerticalSwipes());
    tgCall(() => tg.setHeaderColor && tg.setHeaderColor("#0b141c"));
    tgCall(() => tg.setBackgroundColor && tg.setBackgroundColor("#0b141c"));
    tgCall(() => tg.setBottomBarColor && tg.setBottomBarColor("#0b141c"));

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
      return;
    }
    el.agentImg.src = agent.icon;
    el.agentImg.alt = agent.name;
    el.agentImg.hidden = false;
    el.agentPlaceholder.hidden = true;
    el.agentName.textContent = agent.name;
    el.agentSub.textContent = agent.role ? agent.role.name : "Агент";

    if (agent.roleIcon) {
      el.agentRoleIcon.src = agent.roleIcon;
      el.agentRoleIcon.alt = agent.role ? agent.role.name : "";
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

    el.weaponName.textContent = WEAPON_RU[weapon.name] || weapon.name;
    el.weaponName.title = weapon.name;

    const parts = [CATEGORY_LABELS[weapon.category] || weapon.category];
    parts.push(weapon.cost ? `${weapon.cost} кр.` : "бесплатно");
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

    el.weaponImg.hidden = true;
    el.weaponPlaceholder.hidden = false;
    el.weaponName.textContent = "—";
    el.weaponSub.textContent = "Нажми «Крутить»";
  }

  /* ---------- счётчики и фильтры ---------- */

  function renderCounts() {
    const pa = poolAgents().length;
    const pw = poolWeapons().length;
    el.agentCount.textContent = `${pa} из ${agents.length}`;
    el.weaponCount.textContent = `${pw} из ${weapons.length}`;

    const available =
      state.mode === "agent" ? pa : state.mode === "weapon" ? pw : Math.min(pa, pw);
    el.spin.disabled = spinning || available === 0;

    el.poolInfo.textContent =
      pa === agents.length ? `все ${agents.length}` : `${pa} из ${agents.length}`;
  }

  function renderMode() {
    el.board.dataset.mode = state.mode;
    document.querySelectorAll(".mode").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mode === state.mode);
    });
  }

  function renderChips() {
    el.roleChips.innerHTML = "";
    roles.forEach((role) => {
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.type = "button";
      btn.dataset.role = role.id;
      const icon = document.createElement("img");
      icon.src = role.icon;
      icon.alt = "";
      const label = document.createElement("span");
      label.textContent = role.name;
      btn.append(icon, label);
      btn.classList.toggle("is-active", state.roles.includes(role.id));
      btn.addEventListener("click", () => {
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
    categories.forEach((cat) => {
      const count = weapons.filter((w) => w.category === cat).length;
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.type = "button";
      const label = document.createElement("span");
      label.textContent = CATEGORY_LABELS[cat] || cat;
      const num = document.createElement("small");
      num.textContent = String(count);
      btn.append(label, num);
      btn.classList.toggle("is-active", state.categories.includes(cat));
      btn.addEventListener("click", () => {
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
      li.className = "history__empty";
      li.textContent = "Пока пусто — крути!";
      el.historyList.appendChild(li);
      return;
    }

    state.history.forEach((entry) => {
      const agent = agents.find((a) => a.id === entry.agent) || null;
      const weapon = weapons.find((w) => w.id === entry.weapon) || null;
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "hist";
      btn.type = "button";
      btn.title = [agent && agent.name, weapon && (WEAPON_RU[weapon.name] || weapon.name)]
        .filter(Boolean)
        .join(" · ");

      if (agent) {
        const img = document.createElement("img");
        img.src = agent.icon;
        img.alt = agent.name;
        btn.appendChild(img);
      }
      if (weapon) {
        const img = document.createElement("img");
        img.className = "hist__weapon";
        img.src = weapon.icon;
        img.alt = weapon.name;
        btn.appendChild(img);
      }

      btn.addEventListener("click", () => {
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

  /* ---------- билд на раунд ---------- */

  function renderBuildAgent() {
    const agent = agents.find((a) => a.id === state.currentAgent) || null;
    el.buildAgent.innerHTML = "";

    if (!agent) {
      const empty = document.createElement("span");
      empty.className = "build-agent__empty";
      empty.textContent = "Агент не выбран";
      el.buildAgent.appendChild(empty);
      el.abilityGrid.innerHTML = "";
      el.buildNote.textContent =
        "Выбери агента и прокрути, какими способностями играть этот раунд.";
      el.buildSpin.disabled = true;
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
    role.textContent = agent.role ? agent.role.name : "Агент";
    text.append(name, role);
    el.buildAgent.append(icon, text);

    const picks =
      state.build && state.build.agentId === agent.id && Array.isArray(state.build.picks)
        ? state.build.picks
        : null;

    renderAbilities(agent, picks);
    el.buildSpin.disabled = building;

    if (picks) updateBuildNote(agent, picks);
    else {
      el.buildNote.textContent = `Способностей у агента: ${roundAbilities(agent).length}. Прокрути билд на этот раунд.`;
    }
  }

  function renderAbilities(agent, picks) {
    el.abilityGrid.innerHTML = "";
    roundAbilities(agent).forEach((ability) => {
      const card = document.createElement("article");
      card.className = "ability";
      card.dataset.slot = ability.slot;

      if (picks) {
        card.classList.add(picks.includes(ability.slot) ? "is-picked" : "is-skipped");
      }

      const key = document.createElement("span");
      key.className = "ability__key";
      key.textContent = SLOT_KEY[ability.slot] || "?";

      const img = document.createElement("img");
      img.className = "ability__icon";
      img.src = ability.icon;
      img.alt = ability.name;

      const body = document.createElement("div");
      const name = document.createElement("h3");
      name.className = "ability__name";
      name.textContent = ability.name;
      const desc = document.createElement("p");
      desc.className = "ability__desc";
      desc.textContent = ability.desc;
      const status = document.createElement("span");
      status.className = "ability__state";
      body.append(name, desc, status);

      card.append(key, img, body);
      el.abilityGrid.appendChild(card);
    });
  }

  function updateBuildNote(agent, picks) {
    const list = roundAbilities(agent);
    const names = list.filter((a) => picks.includes(a.slot)).map((a) => a.name);
    const strong = document.createElement("strong");
    strong.textContent = `${picks.length} из ${list.length}`;
    el.buildNote.textContent = "";
    el.buildNote.append("Билд на раунд: ", strong, ` — ${names.join(", ")}`);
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
        flashBuild();
        haptic("notify", "success");
      }, 110);
    }

    step();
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
    el.challengeCard.classList.toggle("is-empty", !has);
    el.challengeCat.hidden = !has;
    el.challengeMark.hidden = has;
    el.challengeHint.textContent = `В пуле ${CHALLENGES.length} испытаний`;

    if (!has) {
      el.challengeCat.textContent = "";
      el.challengeTitle.textContent = "Случайное испытание";
      el.challengeText.textContent =
        "Нажми «Бросить испытание», и игра выберет челлендж на следующий раунд.";
      el.challengeNum.textContent = "";
      return;
    }

    el.challengeCat.textContent = challenge.tag;
    el.challengeTitle.textContent = challenge.title;
    el.challengeText.textContent = challenge.text;
    el.challengeNum.textContent = `#${CHALLENGES.indexOf(challenge) + 1} из ${CHALLENGES.length}`;
  }

  function renderChallengeHistory() {
    el.challengeHistoryList.innerHTML = "";

    const items = state.challengeHistory.map(challengeById).filter(Boolean);
    if (!items.length) {
      const li = document.createElement("li");
      li.className = "history__empty";
      li.textContent = "Пока пусто — брось испытание!";
      el.challengeHistoryList.appendChild(li);
      return;
    }

    items.forEach((challenge) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "hist hist--challenge";
      btn.type = "button";
      btn.title = challenge.text;

      const tag = document.createElement("span");
      tag.className = "hist__tag";
      tag.textContent = challenge.tag;

      const name = document.createElement("span");
      name.className = "hist__name";
      name.textContent = challenge.title;

      btn.append(tag, name);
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
  const MAP_DIRS8 = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.4142],
    [1, -1, 1.4142],
    [-1, 1, 1.4142],
    [-1, -1, 1.4142],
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
    (map.sites || []).forEach(([sx, sy]) => {
      const cx = Math.floor(sx / cell);
      const cy = Math.floor(sy / cell);
      let added = 0;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
          if (!reach[y][x] || !isClear(x, y)) continue;
          siteCells.push([x, y]);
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
        if (best) siteCells.push(best);
      }
    });

    const info = { grid, gh, gw, reach, candidates, siteCells };
    mapInfoCache.set(map.id, info);
    return info;
  }

  function pickMapTarget(map) {
    const info = mapInfo(map);
    const useSite = info.siteCells.length > 0 && Math.random() < 0.62;
    const pool = useSite ? info.siteCells : info.candidates;
    if (!pool.length) return null;

    const prev = state.mapTarget;
    const prevX = prev ? Math.floor(prev.x / map.cell) : null;
    const prevY = prev ? Math.floor(prev.y / map.cell) : null;

    let cell = randomOf(pool);
    for (let i = 0; i < 10 && prev; i += 1) {
      if (Math.hypot(cell[0] - prevX, cell[1] - prevY) >= 4) break;
      cell = randomOf(pool);
    }
    return { cell, site: useSite };
  }

  function mapHeuristic(x1, y1, x2, y2) {
    const dx = Math.abs(x1 - x2);
    const dy = Math.abs(y1 - y2);
    return Math.max(dx, dy) + 0.4142 * Math.min(dx, dy);
  }

  function mapHeapPush(heap, item) {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].f <= heap[i].f) break;
      const tmp = heap[p];
      heap[p] = heap[i];
      heap[i] = tmp;
      i = p;
    }
  }

  function mapHeapPop(heap) {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l].f < heap[m].f) m = l;
        if (r < heap.length && heap[r].f < heap[m].f) m = r;
        if (m === i) break;
        const tmp = heap[m];
        heap[m] = heap[i];
        heap[i] = tmp;
        i = m;
      }
    }
    return top;
  }

  function findMapPathCells(map, targetCell) {
    const info = mapInfo(map);
    const { grid, gw, gh } = info;
    const cell = map.cell;

    const sx = Math.max(0, Math.min(gw - 1, Math.floor(map.start[0] / cell)));
    const sy = Math.max(0, Math.min(gh - 1, Math.floor(map.start[1] / cell)));
    const tx = targetCell[0];
    const ty = targetCell[1];

    if (!grid[sy] || !grid[sy][sx] || !grid[ty] || !grid[ty][tx]) return null;

    const total = gw * gh;
    const g = new Float32Array(total).fill(Infinity);
    const came = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const startIdx = sy * gw + sx;
    const goalIdx = ty * gw + tx;
    const heap = [];

    g[startIdx] = 0;
    mapHeapPush(heap, { f: mapHeuristic(sx, sy, tx, ty), idx: startIdx });

    while (heap.length) {
      const { idx } = mapHeapPop(heap);
      if (closed[idx]) continue;
      closed[idx] = 1;
      if (idx === goalIdx) break;

      const x = idx % gw;
      const y = (idx - x) / gw;

      for (const [dx, dy, base] of MAP_DIRS8) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        if (!grid[ny][nx]) continue;
        if (dx && dy && (!grid[y][nx] || !grid[ny][x])) continue;

        const nIdx = ny * gw + nx;
        if (closed[nIdx]) continue;

        // Небольшой случайный разброс стоимости: маршрут каждый раз новый.
        const step = base * (1 + Math.random() * 0.55);
        const tentative = g[idx] + step;
        if (tentative < g[nIdx]) {
          g[nIdx] = tentative;
          came[nIdx] = idx;
          mapHeapPush(heap, {
            f: tentative + mapHeuristic(nx, ny, tx, ty),
            idx: nIdx,
          });
        }
      }
    }

    if (startIdx !== goalIdx && came[goalIdx] === -1) return null;

    const cells = [];
    let cur = goalIdx;
    for (;;) {
      const x = cur % gw;
      cells.push([x, (cur - x) / gw]);
      if (cur === startIdx) break;
      cur = came[cur];
      if (cur === -1) return null;
    }
    cells.reverse();
    return cells;
  }

  function mapLineClear(grid, gw, gh, a, b) {
    let x0 = a[0];
    let y0 = a[1];
    const x1 = b[0];
    const y1 = b[1];
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;

    for (;;) {
      if (x0 < 0 || y0 < 0 || x0 >= gw || y0 >= gh || !grid[y0][x0]) return false;
      if (x0 === x1 && y0 === y1) return true;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  }

  function buildMapPathPoints(map, cells) {
    const info = mapInfo(map);
    const { grid, gw, gh } = info;

    const simplified = [cells[0]];
    let i = 0;
    while (i < cells.length - 1) {
      let j = cells.length - 1;
      while (j > i + 1 && !mapLineClear(grid, gw, gh, cells[i], cells[j])) j -= 1;
      simplified.push(cells[j]);
      i = j;
    }

    let points = simplified.map(([cx, cy]) => [
      (cx + 0.5) * map.cell,
      (cy + 0.5) * map.cell,
    ]);

    // Сглаживание углов (Chaikin), чтобы линия выглядела как маршрут, а не как сетка.
    for (let k = 0; k < 2; k += 1) {
      if (points.length < 3) break;
      const next = [points[0]];
      for (let m = 0; m < points.length - 1; m += 1) {
        const [x1, y1] = points[m];
        const [x2, y2] = points[m + 1];
        next.push([x1 * 0.75 + x2 * 0.25, y1 * 0.75 + y2 * 0.25]);
        next.push([x1 * 0.25 + x2 * 0.75, y1 * 0.25 + y2 * 0.75]);
      }
      next.push(points[points.length - 1]);
      points = next;
    }

    return points.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  }

  function setMapDotPos(x, y) {
    el.mapDot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  function hideMapDot() {
    el.mapDot.classList.remove("is-visible", "is-searching", "is-landed");
  }

  function resetMapPathStyles() {
    el.mapPath.style.transition = "none";
    el.mapPath.style.strokeDasharray = "none";
    el.mapPath.style.strokeDashoffset = "0";
  }

  function hideMapPath() {
    el.mapPath.classList.remove("is-visible");
    resetMapPathStyles();
    el.mapPath.setAttribute("d", "");
  }

  function showMapPath(points, animate) {
    if (!points || points.length < 2) return;
    const d = points
      .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
      .join(" ");
    el.mapPath.setAttribute("d", d);
    el.mapPath.classList.add("is-visible");

    const reduce =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) {
      resetMapPathStyles();
      return;
    }

    const len = el.mapPath.getTotalLength();
    el.mapPath.style.transition = "none";
    el.mapPath.style.strokeDasharray = `${len}`;
    el.mapPath.style.strokeDashoffset = `${len}`;
    void el.mapPath.getBoundingClientRect();
    el.mapPath.style.transition = "stroke-dashoffset 0.6s ease-out";
    el.mapPath.style.strokeDashoffset = "0";
  }

  function mapTargetLabel(target) {
    return target && target.site ? "Точка на сайте" : "Точка на карте";
  }

  function renderMap() {
    const map = currentMap();
    if (!map) return;

    if (state.map !== map.id) {
      state.map = map.id;
      save();
    }

    el.mapSelect.value = map.id;
    el.mapPathToggle.checked = !!state.mapShowPath;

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
      el.mapTargetName.textContent = mapTargetLabel(target);
      if (state.mapShowPath && state.mapPath) {
        showMapPath(state.mapPath, false);
        el.mapInfoHint.textContent = "Путь до точки показан";
      } else {
        hideMapPath();
        el.mapInfoHint.textContent =
          "Включи «Показывать путь», чтобы увидеть маршрут";
      }
    } else {
      hideMapDot();
      hideMapPath();
      el.mapEmpty.classList.remove("is-hidden");
      el.mapStage.dataset.state = "idle";
      el.mapTargetName.textContent = "—";
      el.mapInfoHint.textContent = "Точка появится после прокрута";
    }
  }

  function resetMapTarget() {
    state.mapTarget = null;
    state.mapPath = null;
    hideMapDot();
    hideMapPath();
    el.mapEmpty.classList.remove("is-hidden");
    el.mapStage.dataset.state = "idle";
    el.mapTargetName.textContent = "—";
    el.mapInfoHint.textContent = "Точка появится после прокрута";
  }

  function spinMap() {
    if (mapRolling || !maps.length) return;
    const map = currentMap();
    if (!map) return;

    const info = mapInfo(map);
    const target = pickMapTarget(map);
    if (!target) return;

    const cells = findMapPathCells(map, target.cell);
    if (!cells) return;
    const points = buildMapPathPoints(map, cells);

    const targetX = (target.cell[0] + 0.5) * map.cell;
    const targetY = (target.cell[1] + 0.5) * map.cell;

    mapRolling = true;
    el.mapRollBtn.disabled = true;
    el.mapSelect.disabled = true;
    el.mapStage.dataset.state = "rolling";
    el.mapEmpty.classList.add("is-hidden");
    el.mapTargetName.textContent = "Ищем точку…";
    el.mapInfoHint.textContent = "Красная точка выбирает место на карте";
    hideMapPath();
    el.mapDot.classList.add("is-visible");
    el.mapDot.classList.remove("is-landed");
    el.mapDot.classList.add("is-searching");
    haptic("impact", "medium");

    const pool = info.candidates.length ? info.candidates : info.siteCells;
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

      state.mapTarget = { x: targetX, y: targetY, site: target.site, map: map.id };
      state.mapPath = points;
      save();

      el.mapTargetName.textContent = mapTargetLabel(state.mapTarget);
      el.mapInfoHint.textContent = state.mapShowPath
        ? "Путь до точки показан"
        : "Включи «Показывать путь», чтобы увидеть маршрут";

      mapRolling = false;
      el.mapRollBtn.disabled = false;
      el.mapSelect.disabled = false;
      haptic("notify", "success");

      if (state.mapShowPath) {
        setTimeout(() => {
          if (!mapRolling && state.mapShowPath && state.mapPath) {
            showMapPath(state.mapPath, true);
          }
        }, 260);
      }
    }

    step();
  }

  function renderMapSelect() {
    el.mapSelect.innerHTML = "";
    maps.forEach((map) => {
      const option = document.createElement("option");
      option.value = map.id;
      option.textContent = map.name;
      el.mapSelect.appendChild(option);
    });
    const map = currentMap();
    if (map) el.mapSelect.value = map.id;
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
    img.src = agent.icon;
    img.alt = "";

    const name = document.createElement("span");
    name.className = "pick__name";
    name.textContent = agent.name;

    const role = document.createElement("span");
    role.className = "pick__role";
    role.textContent = agent.role ? agent.role.name : "";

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
    document.body.classList.add("no-scroll");
    syncTelegramBack();
    const close = el.modal.querySelector(".modal__close");
    if (close) close.focus();
  }

  function closePicker() {
    if (el.modal.hidden) return;
    el.modal.hidden = true;
    document.body.classList.remove("no-scroll");
    syncTelegramBack();
  }

  /* ---------- вкладки ---------- */

  function setTab(tab) {
    state.tab =
      tab === "build" || tab === "map" || tab === "challenges" ? tab : "roll";
    save();

    document.querySelectorAll(".tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === state.tab);
    });
    el.rollView.hidden = state.tab !== "roll";
    el.buildView.hidden = state.tab !== "build";
    el.mapView.hidden = state.tab !== "map";
    el.challengeView.hidden = state.tab !== "challenges";

    if (state.tab === "build") {
      if (!state.currentAgent) {
        const pool = poolAgents();
        if (pool.length) applyAgent(randomOf(pool));
      }
      renderBuildAgent();
    }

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
    el.buildSpin.addEventListener("click", spinBuild);
    el.challengeBtn.addEventListener("click", spinChallenge);
    el.mapRollBtn.addEventListener("click", spinMap);

    el.mapSelect.addEventListener("change", () => {
      if (mapRolling) return;
      haptic("selection");
      state.map = el.mapSelect.value;
      resetMapTarget();
      save();
      renderMap();
    });

    el.mapPathToggle.addEventListener("change", () => {
      state.mapShowPath = el.mapPathToggle.checked;
      save();
      if (mapRolling) return;
      if (state.mapShowPath && state.mapTarget && state.mapPath) {
        showMapPath(state.mapPath, true);
        el.mapInfoHint.textContent = "Путь до точки показан";
      } else if (state.mapTarget) {
        hideMapPath();
        el.mapInfoHint.textContent =
          "Включи «Показывать путь», чтобы увидеть маршрут";
      }
    });

    el.mapImage.addEventListener("load", () => {
      el.mapImage.classList.remove("is-loading");
    });

    el.pickAgentBtn.addEventListener("click", () => openPicker("pool"));
    el.poolEditBtn.addEventListener("click", () => openPicker("pool"));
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
      if (e.key === "Escape" && !el.modal.hidden) {
        closePicker();
        return;
      }
      if (el.modal.hidden === false) return;
      if (e.code !== "Space") return;

      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (
        tag === "button" &&
        e.target !== el.spin &&
        e.target !== el.buildSpin &&
        e.target !== el.challengeBtn &&
        e.target !== el.mapRollBtn
      ) {
        // пробел на сфокусированной кнопке пусть работает как обычный клик
        return;
      }

      e.preventDefault();
      if (state.tab === "build") spinBuild();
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
  renderBuildAgent();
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
