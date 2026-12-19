/* NEBULA i18n: перевод интерфейса (кроме названий и описаний модов) через словарь + MutationObserver */
const LANGS = {
  ru: { n: 'Русский', e: 'Russian', b: 'RU', loc: 'ru-RU' },
  en: { n: 'English', e: 'English', b: 'EN', loc: 'en-US' },
  es: { n: 'Español', e: 'Spanish', b: 'ES', loc: 'es-ES' },
  de: { n: 'Deutsch', e: 'German', b: 'DE', loc: 'de-DE' },
  zh: { n: '中文', e: 'Chinese', b: '中', loc: 'zh-CN' },
};
const IDX = { en: 0, es: 1, de: 2, zh: 3 };
const ROWS = `Главная|Home|Inicio|Start|首页
Моды|Mods|Mods|Mods|模组
Модпаки|Modpacks|Paquetes de mods|Modpacks|整合包
Случайная подборка|Random pick|Selección aleatoria|Zufallsauswahl|随机推荐
Случайный проект|Random project|Proyecto aleatorio|Zufälliges Projekt|随机项目
Поиск проектов…|Search projects…|Buscar proyectos…|Projekte suchen…|搜索项目…
Искать|Search|Buscar|Suchen|搜索
Фильтры|Filters|Filtros|Filter|筛选
ФИЛЬТРЫ КАТАЛОГА|CATALOG FILTERS|FILTROS DEL CATÁLOGO|KATALOGFILTER|目录筛选
Сбросить|Reset|Restablecer|Zurücksetzen|重置
Сбросить версию|Reset version|Restablecer versión|Version zurücksetzen|重置版本
Загрузчик|Loader|Cargador|Loader|加载器
Тематика|Theme|Temática|Thema|主题
Приключения|Adventure|Aventura|Abenteuer|冒险
Технологии|Technology|Tecnología|Technik|科技
Магия|Magic|Magia|Magie|魔法
Сортировка|Sort by|Ordenar por|Sortierung|排序
По релевантности|Relevance|Relevancia|Relevanz|相关度
По популярности|Popularity|Popularidad|Beliebtheit|热度
Недавно обновлённые|Recently updated|Actualizados recientemente|Kürzlich aktualisiert|最近更新
Сначала новые|Newest first|Más nuevos primero|Neueste zuerst|最新优先
Фильтры применятся к выбранному каталогу.|Filters apply to the selected catalog.|Los filtros se aplican al catálogo seleccionado.|Filter gelten für den gewählten Katalog.|筛选将应用于所选目录。
ТЕМА|THEME|TEMA|DESIGN|主题
Переключить тему|Switch theme|Cambiar tema|Design wechseln|切换主题
Включить светлую тему|Enable light theme|Activar tema claro|Helles Design aktivieren|开启浅色主题
Включить тёмную тему|Enable dark theme|Activar tema oscuro|Dunkles Design aktivieren|开启深色主题
Открыть меню|Open menu|Abrir menú|Menü öffnen|打开菜单
NEBULA — главная|NEBULA — home|NEBULA — inicio|NEBULA — Start|NEBULA — 首页
Неофициальный каталог Minecraft-проектов|Unofficial catalog of Minecraft projects|Catálogo no oficial de proyectos de Minecraft|Inoffizieller Katalog für Minecraft-Projekte|非官方 Minecraft 项目目录
Данные: Modrinth API|Data: Modrinth API|Datos: API de Modrinth|Daten: Modrinth-API|数据：Modrinth API
ТВОЯ СЛЕДУЮЩАЯ ИГРА НАЧИНАЕТСЯ ЗДЕСЬ|YOUR NEXT GAME STARTS HERE|TU PRÓXIMO JUEGO EMPIEZA AQUÍ|DEIN NÄCHSTES SPIEL BEGINNT HIER|你的下一场游戏从这里开始
Прокачай свой|Upgrade your|Mejora tu|Pimp dein|升级你的
Моды, модпаки и новые способы играть.|Mods, modpacks and new ways to play.|Mods, paquetes de mods y nuevas formas de jugar.|Mods, Modpacks und neue Spielweisen.|模组、整合包与全新玩法。
Находи то, что подходит именно твоему миру.|Find what fits your world.|Encuentra lo que encaja con tu mundo.|Finde, was zu deiner Welt passt.|找到最适合你世界的内容。
Исследовать каталог|Explore the catalog|Explorar el catálogo|Katalog erkunden|浏览目录
Удиви меня|Surprise me|Sorpréndeme|Überrasch mich|给我惊喜
идей для игры|ideas to play|ideas para jugar|Spielideen|游戏创意
категории проектов|project categories|categorías de proyectos|Projektkategorien|项目类别
каталог Modrinth|Modrinth catalog|catálogo de Modrinth|Modrinth-Katalog|Modrinth 目录
Выбери свой|Choose your|Elige tu|Wähle deinen|选择你的
путь.|path.|camino.|Weg.|道路。
НАЧНИ СВОЁ ПРИКЛЮЧЕНИЕ|START YOUR ADVENTURE|EMPIEZA TU AVENTURA|STARTE DEIN ABENTEUER|开启你的冒险
Два направления. Тысячи способов|Two directions. Thousands of ways|Dos direcciones. Miles de formas|Zwei Richtungen. Tausende Möglichkeiten|两大方向，无数玩法
изменить привычный Minecraft.|to change the Minecraft you know.|de cambiar el Minecraft de siempre.|das gewohnte Minecraft zu verändern.|改变你熟悉的 Minecraft。
Новые механики, измерения и возможности.|New mechanics, dimensions and possibilities.|Nuevas mecánicas, dimensiones y posibilidades.|Neue Mechaniken, Dimensionen und Möglichkeiten.|全新机制、维度与可能性。
Готовые сборки для совершенно нового опыта.|Ready-made packs for a whole new experience.|Paquetes listos para una experiencia totalmente nueva.|Fertige Sammlungen für ein völlig neues Erlebnis.|开箱即用的整合包，带来全新体验。
СВЕЖИЕ НАХОДКИ|FRESH FINDS|NOVEDADES|FRISCHE FUNDE|新鲜发现
Популярное|Popular|Popular|Beliebt|热门
сейчас.|right now.|ahora.|gerade jetzt.|此刻。
Весь каталог|Full catalog|Todo el catálogo|Ganzer Katalog|完整目录
ПОПУЛЯРНЫЕ МОДЫ|POPULAR MODS|MODS POPULARES|BELIEBTE MODS|热门模组
ПОПУЛЯРНЫЕ МОДПАКИ|POPULAR MODPACKS|MODPACKS POPULARES|BELIEBTE MODPACKS|热门整合包
ЛИДЕРЫ ПО СКАЧИВАНИЯМ|TOP DOWNLOADS|MÁS DESCARGADOS|MEISTE DOWNLOADS|下载量排行
НЕ ЗНАЕШЬ, ЧТО ВЫБРАТЬ?|NOT SURE WHAT TO PICK?|¿NO SABES QUÉ ELEGIR?|UNENTSCHLOSSEN?|不知道选什么？
Доверься|Trust|Confía en|Vertraue dem|交给
случаю.|chance.|el azar.|Zufall.|运气吧。
Один клик — и новая идея для твоего следующего мира.|One click — and a new idea for your next world.|Un clic y tendrás una idea nueva para tu próximo mundo.|Ein Klick — und eine neue Idee für deine nächste Welt.|一键即可获得下一个世界的新灵感。
МОД|MOD|MOD|MOD|模组
МОДПАК|MODPACK|MODPACK|MODPACK|整合包
Открыть проект|Open project|Abrir proyecto|Projekt öffnen|打开项目
Без названия|Untitled|Sin nombre|Ohne Titel|无标题
Описание проекта пока не указано.|No project description yet.|Aún no hay descripción del proyecto.|Noch keine Projektbeschreibung.|暂无项目描述。
Описание отсутствует.|No description.|Sin descripción.|Keine Beschreibung.|暂无描述。
Автор пока не добавил подробное описание.|The author hasn't added a detailed description yet.|El autor aún no ha añadido una descripción detallada.|Der Autor hat noch keine ausführliche Beschreibung hinzugefügt.|作者暂未添加详细描述。
Меняй правила, добавляй механики и открывай новые возможности.|Change the rules, add mechanics and unlock new possibilities.|Cambia las reglas, añade mecánicas y descubre nuevas posibilidades.|Ändere die Regeln, füge Mechaniken hinzu und entdecke neue Möglichkeiten.|改写规则，添加机制，解锁更多可能。
Готовые миры, объединённые одной идеей. Выбирай сборку под свой стиль.|Ready-made worlds built around one idea. Pick a pack for your style.|Mundos listos unidos por una idea. Elige el paquete que encaje con tu estilo.|Fertige Welten mit einer gemeinsamen Idee. Wähle die Sammlung für deinen Stil.|围绕同一创意打造的现成世界，选择适合你风格的整合包。
Загружаем проекты…|Loading projects…|Cargando proyectos…|Projekte werden geladen…|正在加载项目…
ОБНОВЛЯЕТСЯ В РЕАЛЬНОМ ВРЕМЕНИ|UPDATED IN REAL TIME|ACTUALIZADO EN TIEMPO REAL|ECHTZEIT-UPDATES|实时更新
Показать ещё|Show more|Mostrar más|Mehr anzeigen|显示更多
Ничего не найдено|Nothing found|No se encontró nada|Nichts gefunden|未找到内容
Попробуй изменить запрос или сбросить фильтры.|Try changing your query or resetting the filters.|Prueba a cambiar la búsqueda o a restablecer los filtros.|Ändere die Suche oder setze die Filter zurück.|试试修改关键词或重置筛选。
Не удалось загрузить каталог. Проверь подключение и обнови страницу.|Couldn't load the catalog. Check your connection and refresh the page.|No se pudo cargar el catálogo. Revisa tu conexión y actualiza la página.|Katalog konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.|无法加载目录，请检查网络并刷新页面。
Каталог временно недоступен. Попробуй ещё раз чуть позже.|The catalog is temporarily unavailable. Please try again later.|El catálogo no está disponible temporalmente. Inténtalo de nuevo más tarde.|Der Katalog ist vorübergehend nicht verfügbar. Versuche es später erneut.|目录暂时不可用，请稍后再试。
Каталог временно недоступен. Проверь подключение.|The catalog is temporarily unavailable. Check your connection.|El catálogo no está disponible temporalmente. Revisa tu conexión.|Der Katalog ist vorübergehend nicht verfügbar. Prüfe deine Verbindung.|目录暂时不可用，请检查网络。
Не удалось загрузить проекты.|Couldn't load projects.|No se pudieron cargar los proyectos.|Projekte konnten nicht geladen werden.|无法加载项目。
Не удалось загрузить список|Couldn't load the list|No se pudo cargar la lista|Liste konnte nicht geladen werden|无法加载列表
Ошибка загрузки|Loading error|Error de carga|Ladefehler|加载出错
Попробуй открыть окно ещё раз.|Try opening the window again.|Prueba a abrir la ventana de nuevo.|Öffne das Fenster noch einmal.|请再次尝试打开窗口。
Открываем проект…|Opening project…|Abriendo proyecto…|Projekt wird geöffnet…|正在打开项目…
Подбираем случайный проект…|Picking a random project…|Eligiendo un proyecto aleatorio…|Zufälliges Projekt wird gewählt…|正在随机挑选项目…
Пока не удалось найти проект.|Couldn't find a project yet.|Aún no se ha encontrado ningún proyecto.|Noch kein Projekt gefunden.|暂时没有找到项目。
Проект не найден|Project not found|Proyecto no encontrado|Projekt nicht gefunden|未找到项目
Возможно, он был удалён или каталог временно недоступен.|It may have been removed, or the catalog is temporarily unavailable.|Puede que se haya eliminado o que el catálogo no esté disponible temporalmente.|Möglicherweise wurde es entfernt oder der Katalog ist vorübergehend nicht verfügbar.|可能已被删除，或目录暂时不可用。
Собираем список модов…|Collecting the mod list…|Reuniendo la lista de mods…|Modliste wird zusammengestellt…|正在整理模组列表…
Информация о версиях недоступна.|Version information is unavailable.|La información de versiones no está disponible.|Versionsinformationen sind nicht verfügbar.|暂无版本信息。
В выбранной версии список зависимостей не указан.|No dependencies are listed for the selected version.|La versión seleccionada no indica dependencias.|Für die gewählte Version sind keine Abhängigkeiten angegeben.|所选版本未列出依赖项。
ЗАГРУЗКИ|DOWNLOADS|DESCARGAS|DOWNLOADS|下载量
ПОДПИСЧИКИ|FOLLOWERS|SEGUIDORES|FOLLOWER|关注者
АВТОР|AUTHOR|AUTOR|AUTOR|作者
ЛИЦЕНЗИЯ|LICENSE|LICENCIA|LIZENZ|许可证
Не указан|Not specified|No indicado|Nicht angegeben|未指定
Не указана|Not specified|No indicada|Nicht angegeben|未指定
О проекте|About|Acerca del proyecto|Über das Projekt|关于项目
Версии|Versions|Versiones|Versionen|版本
Назад к каталогу|Back to catalog|Volver al catálogo|Zurück zum Katalog|返回目录
Вернуться к модпаку|Back to the modpack|Volver al paquete|Zurück zum Modpack|返回整合包
Скачать|Download|Descargar|Herunterladen|下载
Открыть на Modrinth|Open on Modrinth|Abrir en Modrinth|Auf Modrinth öffnen|在 Modrinth 打开
Перейти на Modrinth|Go to Modrinth|Ir a Modrinth|Zu Modrinth|前往 Modrinth
Моды в сборке|Mods in this pack|Mods del paquete|Mods im Paket|包含的模组
Открыть проект на Modrinth?|Open the project on Modrinth?|¿Abrir el proyecto en Modrinth?|Projekt auf Modrinth öffnen?|在 Modrinth 打开该项目？
Загрузка и выбор файлов доступны на оригинальной странице проекта. NEBULA пока не скачивает файлы самостоятельно.|Downloads and file selection are available on the original project page. NEBULA doesn't download files on its own yet.|La descarga y selección de archivos están en la página original del proyecto. NEBULA aún no descarga archivos por sí sola.|Download und Dateiauswahl gibt es auf der Originalseite des Projekts. NEBULA lädt Dateien noch nicht selbst herunter.|下载和文件选择请前往项目原页面。NEBULA 暂不自行下载文件。
Остаться в NEBULA|Stay on NEBULA|Quedarme en NEBULA|In NEBULA bleiben|留在 NEBULA
Закрыть|Close|Cerrar|Schließen|关闭
ПРОЕКТ ПРЕДОСТАВЛЕН MODRINTH|PROJECT PROVIDED BY MODRINTH|PROYECTO PROPORCIONADO POR MODRINTH|PROJEKT VON MODRINTH BEREITGESTELLT|项目由 MODRINTH 提供
На главную|To the home page|A la página principal|Zur Startseite|回到首页
Выбрать версию|Choose version|Elegir versión|Version wählen|选择版本
ВЫБОР ВЕРСИИ|VERSION PICKER|ELECCIÓN DE VERSIÓN|VERSIONSAUSWAHL|版本选择
Подбери версию|Find your version|Encuentra tu versión|Finde deine Version|挑选版本
Выбери версию Minecraft и загрузчик — ниже сразу появятся подходящие проекты.|Pick a Minecraft version and loader — matching projects appear right below.|Elige versión de Minecraft y cargador: abajo aparecerán los proyectos compatibles.|Wähle Minecraft-Version und Loader — passende Projekte erscheinen direkt darunter.|选择 Minecraft 版本和加载器，下方会立即显示匹配的项目。
ТИП|TYPE|TIPO|TYP|类型
ВЕРСИЯ MINECRAFT|MINECRAFT VERSION|VERSIÓN DE MINECRAFT|MINECRAFT-VERSION|MINECRAFT 版本
ЗАГРУЗЧИК|LOADER|CARGADOR|LOADER|加载器
ПОДХОДЯЩИЕ ПРОЕКТЫ|MATCHING PROJECTS|PROYECTOS COMPATIBLES|PASSENDE PROJEKTE|匹配的项目
Выбери версию или загрузчик.|Pick a version or loader.|Elige una versión o un cargador.|Wähle eine Version oder einen Loader.|请选择版本或加载器。
Для этой комбинации ничего не найдено.|Nothing found for this combination.|No se encontró nada para esta combinación.|Für diese Kombination wurde nichts gefunden.|该组合下没有找到内容。
Показать в каталоге|Show in catalog|Mostrar en el catálogo|Im Katalog anzeigen|在目录中显示
Страница|Page|Página|Seite|页面
К странице проекта|To the project page|A la página del proyecto|Zur Projektseite|前往项目页面
Открыть версию на Modrinth|Open version on Modrinth|Abrir versión en Modrinth|Version auf Modrinth öffnen|在 Modrinth 打开此版本
ВЕРСИЯ МОДА|MOD VERSION|VERSIÓN DEL MOD|MOD-VERSION|模组版本
ВЕРСИЯ МОДПАКА|MODPACK VERSION|VERSIÓN DEL PAQUETE|MODPACK-VERSION|整合包版本
Моды в сборке|Mods in this pack|Mods del paquete|Mods im Paket|包含的模组
Назови того, кто взрывает всё вокруг.|Name the one who blows up everything around.|Nombra a quien lo vuela todo.|Nenne den, der alles in die Luft jagt.|说出那个会炸毁一切的家伙的名字。
можно по-русски или по-английски|in Russian or in English|en ruso o en inglés|auf Russisch oder Englisch|可以用俄语或英语
имя гостя…|guest's name…|nombre del invitado…|Name des Gastes…|来客的名字…
Что-то шипит рядом|Something is hissing nearby|Algo sisea cerca|Etwas zischt in der Nähe|附近有东西在嘶嘶作响
ТССС…|SHHH…|SHHH…|PSST…|嘘……
Не то… оно ещё шипит.|Not that… it's still hissing.|Ese no… sigue sisando.|Das nicht… es zischt immer noch.|不对……它还在嘶嘶响。
Позвать|Summon|Invocar|Rufen|召唤
Найти рандом|Find random|Buscar al azar|Zufall finden|找随机
Экран цел… почти|The screen is fine… almost|La pantalla está bien… casi|Der Bildschirm ist heil… fast|屏幕没事……差不多
Загадай мод|Make a wish for a mod|Pide un deseo: un mod|Wünsch dir einen Mod|许个模组愿望吧
Светлая планета|Light planet|Planeta claro|Heller Planet|明亮星球
Тёмная планета|Dark planet|Planeta oscuro|Dunkler Planet|黑暗星球
Язык|Language|Idioma|Sprache|语言
Выбери язык|Choose language|Elige idioma|Sprache wählen|选择语言
Сайт переведётся целиком, кроме названий и описаний модов.|The whole site will be translated, except mod names and descriptions.|Todo el sitio se traducirá, salvo los nombres y descripciones de los mods.|Die ganze Seite wird übersetzt, außer Mod-Namen und -Beschreibungen.|整个网站都会翻译，模组名称和描述除外。`;
const EXTRA = `
Бесконечность — не предел|Infinity is not the limit|El infinito no es el límite|Unendlich ist nicht das Limit|无限并非极限
Желание услышано|Your wish was heard|Tu deseo ha sido escuchado|Dein Wunsch wurde erhört|愿望已被听见
Загадать мод|Wish for a mod|Pedir un mod|Mod wünschen|许愿模组
Золотой крипер! Повезло|Golden creeper! Lucky you|¡Creeper dorado! Qué suerte|Goldener Creeper! Glück gehabt|金色苦力怕！好运
Режим туманности|Nebula mode|Modo nebulosa|Nebula-Modus|星云模式
Лицо на планете|Face on the planet|La cara del planeta|Das Gesicht auf dem Planeten|星球上的脸
Бесконечность|Infinity|Infinito|Unendlichkeit|无限
Падающая звезда|Shooting star|Estrella fugaz|Sternschnuppe|流星
Гость, который шипит|The one who hisses|El que sisea|Der Zischende|嘶嘶作响的家伙
Тайная звезда|The secret star|La estrella secreta|Der geheime Stern|秘密之星
Легендарный код|The legendary code|El código legendario|Der legendäre Code|传说中的秘技
Значок NEBULA|The NEBULA mark|El logo de NEBULA|Das NEBULA-Zeichen|NEBULA 徽标
Передняя планета не так проста, как кажется. Тронь её.|The front planet isn't as simple as it looks. Touch it.|El planeta de delante no es tan simple como parece. Tócalo.|Der vordere Planet ist nicht so harmlos, wie er aussieht. Berühre ihn.|前面的星球没有看上去那么简单，碰碰它。
Один из значков под кнопками любит внимание. Чем настойчивее — тем щедрее.|One of the symbols under the buttons loves attention. The more persistent you are, the more generous it gets.|Uno de los símbolos bajo los botones adora la atención. Cuanto más insistas, más generoso será.|Eines der Zeichen unter den Buttons liebt Aufmerksamkeit. Je hartnäckiger du bist, desto großzügiger wird es.|按钮下方的一个符号喜欢被关注，你越执着，它越慷慨。
Не все звёзды на небе стоят на месте.|Not every star in the sky stays in place.|No todas las estrellas del cielo se quedan quietas.|Nicht jeder Stern am Himmel bleibt an seinem Platz.|并不是天上所有的星星都一动不动。
Назови зелёного гостя по имени — страница услышит.|Call the green visitor by name — the page will hear you.|Llama al visitante verde por su nombre: la página te oirá.|Nenne den grünen Besucher beim Namen — die Seite hört dich.|喊出绿色访客的名字，页面会听到。
Там, где заканчивается страница, прячется звезда. Иногда она сверкает.|Where the page ends, a star hides. Sometimes it sparkles.|Donde termina la página se esconde una estrella. A veces destella.|Wo die Seite endet, versteckt sich ein Stern. Manchmal funkelt er.|页面尽头藏着一颗星，它偶尔会闪烁。
Старые игроки помнят: вверх, вверх, вниз, вниз… Остальное — на их совести.|Veteran players remember: up, up, down, down… the rest is up to them.|Los veteranos lo recuerdan: arriba, arriba, abajo, abajo… el resto, a su criterio.|Alte Hasen erinnern sich: hoch, hoch, runter, runter… den Rest wissen sie selbst.|老玩家都记得：上、上、下、下……剩下的就靠你了。
Логотип обожает, когда его теребят.|The logo loves being poked.|Al logo le encanta que lo toquen.|Das Logo liebt es, angestupst zu werden.|徽标最爱被人戳来戳去。
Нажми на большую планету в центре главной.|Click the big planet in the middle of the home page.|Haz clic en el planeta grande del centro de la página de inicio.|Klicke auf den großen Planeten in der Mitte der Startseite.|点击首页中央的大星球。
Быстро нажимай на знак ∞ под кнопками: 3 раза — вихрь, 8 раз — сюрприз.|Tap the ∞ sign under the buttons quickly: 3 times for a whirl, 8 for a surprise.|Pulsa rápido el símbolo ∞ bajo los botones: 3 veces, un remolino; 8, una sorpresa.|Tippe schnell auf das ∞ unter den Buttons: 3 Mal ein Wirbel, 8 Mal eine Überraschung.|快速点击按钮下方的 ∞：3 次旋风，8 次惊喜。
Нажми на мерцающую искорку рядом с планетами.|Click a twinkling spark near the planets.|Haz clic en una chispa que parpadea junto a los planetas.|Klicke auf einen funkelnden Funken neben den Planeten.|点击行星旁闪烁的小星星。
Напечатай на главной слово creeper или крипер (не в поле поиска).|Type the word creeper (or крипер) on the home page, not in a search field.|Escribe la palabra creeper (o крипер) en la página de inicio, no en un campo de búsqueda.|Tippe auf der Startseite das Wort creeper (oder крипер), nicht in ein Suchfeld.|在首页直接输入 creeper 或 крипер（不要在搜索框里）。
Нажми на искорку внизу главной, затем на кнопку «Найти рандом» и назови гостя.|Click the spark at the bottom of the home page, then the “Find random” button, and name the visitor.|Haz clic en la chispa al final de la página de inicio, luego en «Buscar al azar» y nombra al visitante.|Klicke auf den Funken unten auf der Startseite, dann auf «Zufall finden» und nenne den Besucher.|点击首页底部的小星星，再点“找随机”按钮并说出访客的名字。
Нажми на клавиатуре: ↑ ↑ ↓ ↓ ← → ← → B A (на главной).|On the keyboard press: ↑ ↑ ↓ ↓ ← → ← → B A (on the home page).|En el teclado pulsa: ↑ ↑ ↓ ↓ ← → ← → B A (en la página de inicio).|Drücke auf der Tastatur: ↑ ↑ ↓ ↓ ← → ← → B A (auf der Startseite).|在首页按键盘：↑ ↑ ↓ ↓ ← → ← → B A。
Быстро нажми на значок NEBULA в шапке 5 раз (на главной).|Click the NEBULA mark in the header 5 times quickly (on the home page).|Pulsa 5 veces rápido el logo de NEBULA en la cabecera (en la página de inicio).|Klicke 5 Mal schnell auf das NEBULA-Zeichen in der Kopfzeile (auf der Startseite).|在首页快速点击顶部的 NEBULA 徽标 5 次。
Секреты|Secrets|Secretos|Geheimnisse|秘密
Журнал секретов|Secrets journal|Diario de secretos|Geheimnis-Journal|秘密日志
Найди все пасхалки. Загадки подскажут направление, а точную подсказку можно взять кнопкой.|Find every easter egg. Riddles point the way, and a plain hint is one button away.|Encuentra todos los secretos. Las adivinanzas dan pistas y puedes pedir una pista clara con el botón.|Finde alle Easter Eggs. Die Rätsel weisen den Weg, einen klaren Hinweis gibt es per Knopfdruck.|找出所有彩蛋。谜语会指路，也可以点按钮获取明确提示。
Найдено:|Found:|Encontrados:|Gefunden:|已找到：
Подсказка|Hint|Pista|Hinweis|提示
Присмотрись к планетам.|Take a closer look at the planets.|Fíjate bien en los planetas.|Sieh dir die Planeten genauer an.|仔细看看那些星球。
Значки под кнопками не так просты.|The symbols under the buttons aren't that simple.|Los símbolos bajo los botones no son tan simples.|Die Zeichen unter den Buttons sind nicht so einfach.|按钮下方的符号没那么简单。
Небо не стоит на месте.|The sky never stands still.|El cielo nunca se queda quieto.|Der Himmel steht nie still.|天空从不静止。
Кто-то зелёный любит, когда его зовут.|Someone green likes to be called.|A alguien verde le gusta que lo llamen.|Jemand Grünes mag es, gerufen zu werden.|有个绿色的家伙喜欢被人呼唤。
У страницы есть дно, а на дне — свет.|The page has a bottom, and at the bottom — a light.|La página tiene fondo, y en el fondo, una luz.|Die Seite hat einen Boden, und am Boden ein Licht.|页面有底，底部有一点光。
Классика с геймпада, но на клавиатуре.|A gamepad classic, but on the keyboard.|Un clásico del mando, pero en el teclado.|Ein Gamepad-Klassiker, aber auf der Tastatur.|手柄上的经典，但用在键盘上。
Знак в шапке не прочь поиграть.|The mark in the header is up for a game.|El logo de la cabecera quiere jugar.|Das Zeichen in der Kopfzeile hat Lust zu spielen.|顶部的徽标很想玩一玩。
Найди все пасхалки. Здесь только тихие намёки — настоящее описание откроется после находки.|Find every easter egg. Here are only faint hints — the real description unlocks once you find it.|Encuentra todos los secretos. Aquí solo hay pistas leves: la descripción real se abre al encontrarlo.|Finde alle Easter Eggs. Hier gibt es nur leise Andeutungen — die echte Beschreibung erscheint nach dem Fund.|找出所有彩蛋。这里只有淡淡的提示，找到后才会显示真正的说明。
Все секреты найдены! Ты — Хранитель туманности|All secrets found! You are the Keeper of the Nebula|¡Todos los secretos encontrados! Eres el Guardián de la Nebulosa|Alle Geheimnisse gefunden! Du bist der Hüter des Nebels|所有秘密都找到了！你就是星云守护者
Хранитель туманности|Keeper of the Nebula|Guardián de la Nebulosa|Hüter des Nebels|星云守护者
Золотой крипер|Golden creeper|Creeper dorado|Goldener Creeper|金色苦力怕
Иногда гость блестит.|Sometimes the visitor shines.|A veces el visitante brilla.|Manchmal glänzt der Besucher.|有时访客会闪闪发光。
Улучшенный крипер из тайной звезды иногда оказывается золотым — шанс примерно 1 из 5. Повторяй цепочку.|The upgraded creeper from the secret star is sometimes golden — about a 1 in 5 chance. Repeat the chain.|El creeper mejorado de la estrella secreta a veces es dorado: una probabilidad de 1 entre 5. Repite la cadena.|Der verbesserte Creeper vom geheimen Stern ist manchmal golden — Chance etwa 1 zu 5. Wiederhole die Kette.|秘密之星召唤的升级版苦力怕有时是金色的，概率约为 1/5。重复这个流程吧。
Пульсар|Pulsar|Púlsar|Pulsar|脉冲星
Иногда в космосе мигает что-то крошечное.|Sometimes something tiny blinks in space.|A veces algo diminuto parpadea en el espacio.|Manchmal blinkt im All etwas Winziges.|有时太空中会闪过一个微小的光点。
Редкий голубой пульсар появляется на сайте случайно, примерно в одной загрузке из двенадцати. Нажми на него и введи код.|A rare blue pulsar randomly appears on the site, roughly once in twelve page loads. Click it and enter the code.|Un raro púlsar azul aparece al azar en el sitio, más o menos una de cada doce cargas. Haz clic y escribe el código.|Ein seltener blauer Pulsar erscheint zufällig auf der Seite, etwa bei jedem zwölften Laden. Klicke ihn an und gib den Code ein.|一颗罕见的蓝色脉冲星会随机出现在网站上，大约每十二次加载出现一次。点击它并输入代码。
Неизвестный секрет был обнаружен, но остался неразгаданным.|An unknown secret was discovered, but remained unsolved.|Se descubrió un secreto desconocido, pero quedó sin resolver.|Ein unbekanntes Geheimnis wurde entdeckt, blieb aber ungelöst.|发现了一个未知的秘密，但它仍未被解开。
СЫГРАТЬ|PLAY|JUGAR|SPIELEN|开始对局
УНИЧТОЖИТЬ|DESTROY|DESTRUIR|ZERSTÖREN|摧毁
Вы уверены, что хотите уничтожить пульсар?|Are you sure you want to destroy the pulsar?|¿Seguro que quieres destruir el púlsar?|Bist du sicher, dass du den Pulsar zerstören willst?|你确定要摧毁这颗脉冲星吗？
Вы уверены, что хотите начать партию?|Are you sure you want to start a game?|¿Seguro que quieres empezar una partida?|Bist du sicher, dass du eine Partie starten willst?|你确定要开始一局棋吗？
Подтвердить|Confirm|Confirmar|Bestätigen|确认
Отмена|Cancel|Cancelar|Abbrechen|取消
Пульсар был уничтожен|The pulsar was destroyed|El púlsar fue destruido|Der Pulsar wurde zerstört|脉冲星已被摧毁
Не каждый секрет должен был закончиться именно так.|Not every secret was meant to end this way.|No todos los secretos debían acabar así.|Nicht jedes Geheimnis sollte so enden.|并非每个秘密都该以这种方式结束。
Новая партия|New game|Nueva partida|Neue Partie|新对局`;
const D = new Map((ROWS + '\n' + EXTRA.trim()).split('\n').map(r => { const p = r.split('|'); return [p[0], p.slice(1)]; }));
const PAT = [
  [/^Секрет найден ✦ (\d+\/\d+)$/, ['Secret found ✦ $1', 'Secreto encontrado ✦ $1', 'Geheimnis gefunden ✦ $1', '发现秘密 ✦ $1']],
  [/^Найдено проектов: (\d+\+?)$/, ['Projects found: $1', 'Proyectos encontrados: $1', 'Gefundene Projekte: $1', '找到项目：$1']],
  [/^(.*) · (\d+) проектов$/, ['$1 · $2 projects', '$1 · $2 proyectos', '$1 · $2 Projekte', '$1 · $2 个项目']],
  [/^Открыть (.+) на Modrinth$/, ['Open $1 on Modrinth', 'Abrir $1 en Modrinth', '$1 auf Modrinth öffnen', '在 Modrinth 打开 $1']],
  [/^Открыть (?:мод )?(.+)$/, ['Open $1', 'Abrir $1', '$1 öffnen', '打开 $1']],
];
const CYR = /[А-Яа-яЁё]/, LEAD = /^[\s✧▦←↓→↗✦◈⇩]*/, TRAIL = /[\s↗↓→✦]*$/;
let lang = 'ru'; try { lang = localStorage.getItem('nebula-lang') || 'ru'; } catch {}
if (!LANGS[lang]) lang = 'ru';
function core(c) {
  const row = D.get(c); if (row) return row[IDX[lang]];
  for (const [re, out] of PAT) if (re.test(c)) return c.replace(re, out[IDX[lang]]);
  return null;
}
function tr(text) {
  if (lang === 'ru') return text;
  const t = text.trim(), a = text.match(LEAD)[0], z = (text.match(TRAIL) || [''])[0];
  let r = core(t); if (r != null) return text.slice(0, text.indexOf(t)) + r + text.slice(text.indexOf(t) + t.length);
  const c = text.slice(a.length, text.length - z.length);
  r = c ? core(c) : null; return r != null ? a + r + z : text;
}
const SKIP = 'script,style,textarea,.card-copy,.mini-copy h3,.markdown-body,.detail-main h1,.detail-main p,.pack-mod-info,.vp-info,.tag-row,.detail-tags,.version-item';
const AT = ['placeholder', 'aria-label', 'title', 'alt'], orig = new WeakMap(), applied = new WeakMap();
function textNode(n) {
  const p = n.parentElement; if (!p || p.closest(SKIP)) return;
  let o = orig.get(n); const cur = n.nodeValue;
  if (o === undefined || cur !== applied.get(n)) { if (!CYR.test(cur)) { orig.delete(n); return; } o = cur; orig.set(n, o); }
  const t = tr(o); applied.set(n, t); if (cur !== t) n.nodeValue = t;
}
function attrs(el) {
  if (!el.getAttribute) return;
  for (const a of AT) {
    const cur = el.getAttribute(a); if (cur == null) continue;
    el.__i = el.__i || {}; let r = el.__i[a];
    if (!r || cur !== r.a) { if (!CYR.test(cur)) { delete el.__i[a]; continue; } r = el.__i[a] = { o: cur, a: cur }; }
    const t = tr(r.o); r.a = t; if (cur !== t) el.setAttribute(a, t);
  }
}
function scan(root) {
  if (root.nodeType === 3) return textNode(root);
  if (root.nodeType !== 1) return;
  attrs(root); root.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(attrs);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) textNode(n);
}
function badge() { document.querySelectorAll('.lang-code').forEach(e => { if (e.textContent !== LANGS[lang].b) e.textContent = LANGS[lang].b; }); }
new MutationObserver(ms => {
  for (const m of ms) {
    if (m.type === 'childList') m.addedNodes.forEach(scan);
    else if (m.type === 'characterData') textNode(m.target);
    else attrs(m.target);
  }
  badge();
}).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
document.documentElement.lang = lang; scan(document.body);

function setLang(code) {
  lang = code; try { localStorage.setItem('nebula-lang', code); } catch {}
  document.documentElement.lang = code; scan(document.body); badge();
  document.dispatchEvent(new CustomEvent('nebula-lang', { detail: code }));
}
function openLang() {
  if (document.querySelector('.lang-overlay')) return;
  const ov = document.createElement('div'); ov.className = 'lang-overlay';
  ov.innerHTML = `<div class="lang-card" role="dialog" aria-modal="true"><button class="lang-x" aria-label="Закрыть">×</button><div class="lang-kicker">LANGUAGE</div><h3>Выбери язык</h3><p>Сайт переведётся целиком, кроме названий и описаний модов.</p><div class="lang-grid">${Object.entries(LANGS).map(([k, v], i) => `<button type="button" class="lang-opt${k === lang ? ' on' : ''}" data-lang="${k}" style="--i:${i}"><span class="lang-badge">${v.b}</span><span class="lang-name"><b>${v.n}</b><small>${v.e}</small></span><i class="lang-check">✓</i></button>`).join('')}</div></div>`;
  document.body.append(ov);
  const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 220); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc);
  ov.addEventListener('click', e => {
    if (e.target === ov || e.target.closest('.lang-x')) return close();
    const b = e.target.closest('.lang-opt'); if (!b) return;
    ov.querySelectorAll('.lang-opt').forEach(x => x.classList.toggle('on', x === b));
    setLang(b.dataset.lang); setTimeout(close, 380);
  });
}
document.addEventListener('click', e => { if (e.target.closest?.('#langBtn')) openLang(); });
