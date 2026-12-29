// Всё, что меняется без правки кода.
const CONFIG = {
  style: "blue",       // основной стиль: "red" (графит и красный) или "blue" (космос)
  showSwitch: false,   // true: переключатель виден; false: переключатель стилей скрыт, посетитель видит только основной стиль
  whatsapp: "77072727941", // номер цифрами, без плюса и пробелов
  tiktok: "akra.studio",   // имя аккаунта без @
  instagram: "",       // имя аккаунта без @
  email: "",
};

const SITE = "https://akra-studio1.github.io/";

// facts: только то, что действительно есть на сайте. mark: пометка, которую ставит сам сайт.
const PROJECTS = [
  { id: "burger", name: "Burger Cafe", kind: "Бургер-кафе, Жаркент", group: "food", url: SITE + "Burger-Cafe/", bg: "#0e0c0a",
    facts: ["Анимированная заставка со сборкой бургера", "Меню по разделам и корзина", "Заказ в WhatsApp", "Русский и казахский"] },
  { id: "tiramisu", name: "Тирамису", kind: "Кондитерская, Жаркент", group: "food", url: SITE + "Tiramisu-/", bg: "#fdf6ee",
    facts: ["Каталог с ценами и сортировкой", "Корзина и заказ в WhatsApp", "Галерея", "Русский и казахский"] },
  { id: "crema", name: "Crema Noir", kind: "Кофейня", group: "food", url: SITE + "CREME-NOIR/", bg: "#15100d",
    facts: ["Заставка с чашкой кофе и звуком", "Меню с ценами и корзина", "Галерея и карта", "Русский и казахский"] },
  { id: "latte", name: "Latte Coffee House", short: "Latte", kind: "Кофейня, Талдыкорган", group: "food", url: SITE + "Latte_Coffe_House/", bg: "#f3efe7", mark: "Демонстрационный проект",
    facts: ["Меню с фильтром по разделам", "Адрес и контакты"] },
  { id: "tree", name: "Coffee Tree", kind: "Кофейня, Талдыкорган", group: "food", url: SITE + "Cofee-Tree/", bg: "#d9c5a5", mark: "Демонстрационный проект",
    facts: ["Меню с фильтром по разделам", "Блок о кофейне и адрес"] },
  { id: "art", name: "ART Almaty", kind: "Мебель на заказ", group: "home", url: SITE + "ART_Almaty_/", bg: "#1a1c18", mark: "Изображения демонстрационные",
    facts: ["Шесть направлений мебели", "Сравнение «до и после» ползунком", "Заявка открывает WhatsApp"] },
  { id: "bid", name: "B.I.D Style", kind: "Мебель на заказ", group: "home", url: SITE + "BID-Style/", bg: "#35332e", mark: "Изображения демонстрационные",
    facts: ["Четыре направления мебели", "Блок с интерьерами", "Заявка открывает WhatsApp"] },
  { id: "zevrx", name: "ZEVRX", kind: "Детейлинг автомобилей", group: "auto", url: SITE + "ZEVRX/", bg: "#0a0a0b", mark: "Концепт сайта",
    facts: ["Заставка с автомобилем", "Услуги и галерея", "Форма заявки"] },
  { id: "upgrade", name: "UPGRADE", kind: "Обучение", group: "edu", url: SITE + "UPGRADE-DEMO/", bg: "#0f0e1c", mark: "Концепт сайта",
    facts: ["Три программы: START, PRO, EXPERT", "Выбор программы в форме", "Заявка открывает WhatsApp"] },
  { id: "lumier", name: "Лумьер", kind: "Салон красоты", group: "beauty", url: SITE + "lumier/", bg: "#0d2620", mark: "Демонстрационный проект",
    facts: ["Праздничные темы оформления", "Услуги и примерные цены", "Демо-форма записи в 3 шага"] },
];

const GROUPS = { all: "Все", food: "Кафе и кофейни", beauty: "Красота", home: "Мебель", auto: "Авто", edu: "Обучение" };

// see: на каких работах из портфолио это можно посмотреть
const SERVICES = [
  { name: "Разработка сайтов для бизнеса", see: ["burger", "art", "zevrx"] },
  { name: "Сайты-визитки и корпоративные сайты", see: ["latte", "tree", "bid"] },
  { name: "Каталоги продукции и интернет-магазины", see: ["tiramisu", "burger", "crema"] },
  { name: "Сайты для услуг и компаний", see: ["zevrx", "upgrade", "lumier"] },
  { name: "Формы заявок и обратной связи", see: ["art", "bid", "upgrade"] },
  { name: "Интерактивные калькуляторы и конфигураторы", see: [] },
];
