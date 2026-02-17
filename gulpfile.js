// ==========================================
// 1. ПІДКЛЮЧЕННЯ (ІМПОРТ) МОДУЛІВ
// ==========================================

// Підключаємо основні команди Gulp:
// src - "source" (джерело), бере файли для обробки.
// dest - "destination" (призначення), зберігає готові файли.
// watch - стежить за змінами у файлах.
// series - запускає задачі по черзі (одна за одною).
// parallel - запускає задачі одночасно (паралельно).
const { src, dest, watch, series, parallel } = require("gulp");

// Підключаємо плагіни (інструменти), які ми встановили через npm:
const sass          = require("gulp-sass")(require("sass")); // Перетворює SCSS на CSS
const concat        = require("gulp-concat");       // Склеює декілька файлів в один
const uglify        = require("gulp-uglify");       // Стискає JS (робить код нечитабельним, але легким)
const cleanCSS      = require("gulp-clean-css");    // Стискає CSS (видаляє пробіли)
const htmlmin       = require("gulp-htmlmin");      // Стискає HTML (зараз вимкнено в коді)
const sourcemaps    = require("gulp-sourcemaps");   // Малює "карту" коду, щоб у браузері бачити реальні рядки помилок
const autoprefixer  = require("gulp-autoprefixer"); // Додає префікси для старих браузерів (-webkit-, -moz-)
const plumber       = require("gulp-plumber");      // "Сантехнік": не дає Gulp впасти/закритися, якщо в коді є помилка
const browserSync   = require("browser-sync").create(); // Створює локальний сервер для автооновлення сторінки
const fileInclude   = require("gulp-file-include"); // Дозволяє вставляти шматки коду (@@include 'header.html')

// ==========================================
// 2. НАЛАШТУВАННЯ ШЛЯХІВ
// ==========================================
// Ми записуємо шляхи в об'єкт, щоб якщо папка зміниться, виправити це лише тут
const paths = {
  htmlSrc:   "src/*.html",              // Беремо тільки файли .html у корені src (напр. index.html)
  htmlWatch: "src/**/*.html",           // Слідкуємо за ВСІМА html, навіть у вкладених папках (напр. parts/header.html)
  styles:    "src/scss/**/*.scss",      // Всі файли .scss у будь-якій папці всередині scss
  scripts:   "src/js/**/*.js",          // Всі .js файли
  images:    "src/images/**/*",         // Всі картинки (будь-якого формату)
  fonts:     "src/fonts/**/*",          // Всі шрифти
  dist:      "dist/",                   // Папка, куди Gulp складатиме готовий сайт
};

// ==========================================
// 3. ЗАДАЧІ (TASKS)
// ==========================================

// --- Задача для HTML ---
function htmlTask() {
  return src(paths.htmlSrc)             // 1. Беремо index.html
    .pipe(plumber())                    // 2. Якщо є помилка, не зупиняємо Gulp, а просто показуємо її
    .pipe(fileInclude({                 // 3. Шукаємо команди @@include і вставляємо шматки коду
      prefix: '@@',
      basepath: '@file'
    }))
    // .pipe(htmlmin({ collapseWhitespace: true })) // (Закоментовано) Якщо розкоментувати, HTML буде в один рядок
    .pipe(dest(paths.dist))             // 4. Кладемо готовий файл у папку dist
    .pipe(browserSync.stream());        // 5. Кажемо браузеру: "Онови сторінку!"
}

// --- Задача для Стилів (SCSS) ---
function scssTask() {
  return src(paths.styles)              // 1. Беремо всі .scss файли
    .pipe(plumber())                    // 2. Захист від помилок
    .pipe(sourcemaps.init())            // 3. Починаємо малювати карту коду (до стиснення)
    .pipe(sass({                        // 4. Перетворюємо SCSS -> CSS
        includePaths: ['node_modules']  //    (Дозволяє імпортувати файли прямо з папки node_modules, напр. Bootstrap)
    }).on("error", sass.logError))      //    (Якщо помилка в синтаксисі SCSS, показати її в консолі)
    .pipe(autoprefixer({ cascade: false })) // 5. Додаємо вендорні префікси (для кросбраузерності)
    .pipe(cleanCSS())                   // 6. Стискаємо CSS (мінімізація)
    .pipe(concat("style.min.css"))      // 7. Перейменовуємо файл на style.min.css
    .pipe(sourcemaps.write("."))        // 8. Зберігаємо карту коду поруч із файлом
    .pipe(dest(paths.dist + "css"))     // 9. Кладемо в dist/css
    .pipe(browserSync.stream());        // 10. Оновлюємо стилі в браузері без перезавантаження
}

// --- Задача для Скриптів (JS) ---
function jsTask() {
  return src([                          // 1. Беремо масив файлів:
    "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js", // спочатку Bootstrap JS
    paths.scripts                       // потім твій власний код
  ])
    .pipe(plumber())                    // 2. Захист
    .pipe(sourcemaps.init())            // 3. Карта коду
    .pipe(concat("main.min.js"))        // 4. Зліплюємо Bootstrap і твій код в один файл
    .pipe(uglify())                     // 5. Стискаємо JS (робимо його нечитабельним для економії місця)
    .pipe(sourcemaps.write("."))        // 6. Зберігаємо карту
    .pipe(dest(paths.dist + "js"))      // 7. Кладемо в dist/js
    .pipe(browserSync.stream());        // 8. Оновлюємо браузер
}

// --- Задача для Картинок ---
function imgTask() {
  // encoding: false — це важливо для Gulp версії 5+, щоб не пошкодити бінарні файли (картинки)
  return src(paths.images, { encoding: false }) 
    .pipe(plumber())
    .pipe(dest(paths.dist + "images"))  // Просто копіюємо картинки в dist/images
    .pipe(browserSync.stream());
}

// --- Задача для Шрифтів ---
function fontsTask() {
  return src(paths.fonts, { encoding: false }) // Теж encoding: false, бо шрифти — це бінарні файли
    .pipe(dest(paths.dist + "fonts"));  // Копіюємо в dist/fonts
}

// ==========================================
// 4. СЕРВЕР І СПОСТЕРЕЖЕННЯ
// ==========================================

// Запуск локального сервера
function serveTask() {
  browserSync.init({
    server: { baseDir: paths.dist },    // Сервер показує вміст папки dist
    notify: false,                      // Вимикаємо спливаюче віконце "Connected" у кутку браузера
    port: 3000,     
    browser: "chrome"                    // Адреса: localhost:3000
  });
}

// Спостерігач (Watcher)
function watchTask() {
  // Якщо змінюється HTML -> запускаємо htmlTask
  watch(paths.htmlWatch, htmlTask);
  // Якщо змінюється SCSS -> запускаємо scssTask
  watch(paths.styles, scssTask);
  // Якщо змінюється JS -> запускаємо jsTask
  watch(paths.scripts, jsTask);
  // Якщо додаються картинки -> запускаємо imgTask
  watch(paths.images, imgTask);
  // Якщо додаються шрифти -> запускаємо fontsTask
  watch(paths.fonts, fontsTask);
}

// ==========================================
// 5. ЕКСПОРТ (Щоб Gulp бачив ці задачі)
// ==========================================
exports.htmlTask  = htmlTask;
exports.scssTask  = scssTask;
exports.jsTask    = jsTask;
exports.imgTask   = imgTask;
exports.fontsTask = fontsTask;
exports.watchTask = watchTask;

// Головна команда (default), яка запускається, коли ти пишеш просто "gulp"
exports.default = series(
  // 1. Спочатку паралельно (одночасно) виконуємо всі задачі по збірці
  parallel(htmlTask, scssTask, jsTask, imgTask, fontsTask),
  // 2. Коли збірка готова, запускаємо сервер і спостереження
  parallel(serveTask, watchTask)
);
