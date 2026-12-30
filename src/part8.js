const FIXES=[{"t": "grp", "he": "10 מ\"ג ליברלה", "en": "Librela, 10 mg", "v": "Инъекции", "why": "Librela — инъекция (флакон 1 мл), не таблетки"}, {"t": "grp", "he": "15 מ\"ג ליברלה", "en": "Librela, 15 mg", "v": "Инъекции", "why": "Librela — инъекция (флакон 1 мл), не таблетки"}, {"t": "grp", "he": "30 מ\"ג ליברלה", "en": "Librela, 30 mg", "v": "Инъекции", "why": "Librela — инъекция (флакон 1 мл), не таблетки"}, {"t": "grp", "he": "5 מ\"ג ליברלה", "en": "Librela, 5 mg", "v": "Инъекции", "why": "Librela — инъекция (флакон 1 мл), не таблетки"}, {"t": "grp", "he": "10 מ\"ג ציטופוינט", "en": "Cytopoint, 10 mg", "v": "Инъекции", "why": "Cytopoint — инъекция (флакон 1 мл), не таблетки"}, {"t": "grp", "he": "ציטופוינט 20 מ\"ג", "en": "Cytopoint, 20 mg", "v": "Инъекции", "why": "Cytopoint — инъекция (флакон 1 мл), не таблетки"}, {"t": "grp", "he": "סולנסיה", "en": "Solensia", "v": "Инъекции", "why": "Solensia — инъекция для кошек"}, {"t": "grp", "he": "100 מ\"ל - פרופלין", "en": "Propalin, 100 ml", "v": "Сиропы", "why": "Propalin — сироп для приёма внутрь"}, {"t": "grp", "he": "30 מ\"ל - פרופלין", "en": "Propalin, 30 ml", "v": "Сиропы", "why": "Propalin — сироп для приёма внутрь"}, {"t": "grp", "he": "טולטרזוריל חתול מנה", "en": "Toltrazuril, cat, dose", "v": "Капли и жидкости", "why": "Толтразурил — суспензия для приёма внутрь"}, {"t": "grp", "he": "KETO C FLUSH שטיפה", "en": "Keto-C flush", "v": "Капли и жидкости", "why": "Keto-C flush — жидкость для промывания ушей"}, {"t": "grp", "he": "אפיאוטיק שטיפה", "en": "Epiotic, flush", "v": "Капли и жидкости", "why": "Epiotic — жидкость для промывания ушей"}, {"t": "grp", "he": "מלסטיק שטיפה", "en": "Malacetic, flush", "v": "Капли и жидкости", "why": "Malacetic — жидкость для промывания ушей"}, {"t": "grp", "he": "נוטרי פלוס ויטמין ג׳ל", "en": "Nutri-Plus vitamin gel", "v": "Добавки и витамины", "why": "Nutri-Plus — витаминный гель"}, {"t": "grp", "he": "דנמרין תוסף כבד נוטרמקס 425 מ\"ג (30 טבליות) כלב גדול", "en": "Denamarin liver supplement Nutramax 425 mg (30 tablets) large dog", "v": "Добавки и витамины", "why": "Denamarin — добавка для печени"}, {"t": "grp", "he": "נוטרה-וט נוטרהציס לשלפוחית (20 קפסולות)", "en": "Nutra-Vet NutraCys+ for bladder (20 capsules)", "v": "Добавки и витамины", "why": "NutraCys — добавка для мочевого пузыря"}, {"t": "grp", "he": "סופר-פלקס חתול", "en": "Super-Flex, cat", "v": "Добавки и витамины", "why": "Super-Flex — добавка для суставов"}, {"t": "grp", "he": "סופר-פלקס כלב", "en": "Super-Flex, dog", "v": "Добавки и витамины", "why": "Super-Flex — добавка для суставов"}, {"t": "grp", "he": "סינביאוטיק קפסולה", "en": "Synbiotic, capsule", "v": "Добавки и витамины", "why": "Synbiotic — пробиотик"}, {"t": "grp", "he": "סינביוטיק די.סי. (50 קפסולות)", "en": "Synbiotic D.C. (50 capsules)", "v": "Добавки и витамины", "why": "Synbiotic D.C. — пробиотик"}, {"t": "grp", "he": "פלורי ג׳ל", "en": "Flori gel", "v": "Добавки и витамины", "why": "Flori gel — пробиотическая паста"}, {"t": "grp", "he": "מטבולזה 500 מ\"ל", "en": "Metabolase 500 ml", "v": "Добавки и витамины", "why": "Metabolase — витаминно-аминокислотная добавка"}, {"t": "grp", "he": "מעבדה לבדיקות Lab 3Dx", "en": "Lab 3Dx testing laboratory", "v": "Тесты", "why": "Lab 3Dx — экспресс-тесты"}, {"t": "unit", "he": "10 מ\"ג ציטופוינט", "en": "Cytopoint, 10 mg", "u": "флак.", "pp": 1, "why": "Считаем флаконами по 1 мл", "on": true}, {"t": "unit", "he": "ציטופוינט 20 מ\"ג", "en": "Cytopoint, 20 mg", "u": "флак.", "pp": 1, "why": "Считаем флаконами по 1 мл", "on": true}, {"t": "unit", "he": "15 מ\"ג ליברלה", "en": "Librela, 15 mg", "u": "флак.", "pp": 1, "why": "Считаем флаконами по 1 мл", "on": true}, {"t": "unit", "he": "30 מ\"ג ליברלה", "en": "Librela, 30 mg", "u": "флак.", "pp": 1, "why": "Считаем флаконами по 1 мл", "on": true}, {"t": "unit", "he": "5 מ\"ג ליברלה", "en": "Librela, 5 mg", "u": "флак.", "pp": 1, "why": "Считаем флаконами по 1 мл", "on": true}, {"t": "unit", "he": "10 מ\"ג ליברלה", "en": "Librela, 10 mg", "u": "флак.", "pp": 2, "why": "Коробка Librela — 2 флакона по 1 мл", "on": true}, {"t": "unit", "he": "ברבקטו טב' כלב 2-4.5 ק\"ג (112.5 מ\"ג)", "en": "Bravecto chewable tablet dog 2-4.5 kg (112.5 mg)", "u": "уп.", "pp": 1, "why": "Бравекто — 1 таблетка в коробке, считаем коробками", "on": true}, {"t": "unit", "he": "כדור 5/10 פרדהידרו", "en": "Prednisolone/hydroxyzine, tablet, 5/10 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מ\"ג כדור 2 דקסמטזון", "en": "Dexamethasone, tablet, 2 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 10 אונסיאור", "en": "Onsior, tablet, 10 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 10 פרדניזולון", "en": "Prednisolone, tablet, 10 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 10/20 פרדהידרו", "en": "Prednisolone/hydroxyzine, tablet, 10/20 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 100 דוקסילין", "en": "Doxycycline, tablet, 100 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 100 רימדיל", "en": "Rimadyl, tablet, 100 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 16 אפוקוול", "en": "Apoquel, tablet, 16 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 20 אונסיאור", "en": "Onsior, tablet, 20 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 20 מרבופלוקסצין", "en": "Marbofloxacin, tablet, 20 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 20 פרדניזולון", "en": "Prednisolone, tablet, 20 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 227 פרוויקוקס", "en": "Previcox, tablet, 227 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 250 דוקסילין", "en": "Doxycycline, tablet, 250 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 250 מטרונידזול", "en": "Metronidazole, tablet, 250 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 250 סינולוקס", "en": "Synulox, tablet, 250 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 3.6 אפוקוול", "en": "Apoquel, tablet, 3.6 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 40 אונסיאור", "en": "Onsior, tablet, 40 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 5 פרדניזולון", "en": "Prednisolone, tablet, 5 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 5.4 אפוקוול", "en": "Apoquel, tablet, 5.4 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 50 אנרופלוקסצין", "en": "Enrofloxacin, tablet, 50 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 50 סינולוקס", "en": "Synulox, tablet, 50 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 50 רימדיל", "en": "Rimadyl, tablet, 50 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 500 מטרונידזול", "en": "Metronidazole, tablet, 500 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 500 סינולוקס", "en": "Synulox, tablet, 500 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 57 פרוויקוקס", "en": "Previcox, tablet, 57 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "מג כדור 80 מרבופלוקסצין", "en": "Marbofloxacin, tablet, 80 mg", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "סינביאוטיק קפסולה", "en": "Synbiotic, capsule", "u": "капс", "pp": 1, "why": "Продаётся поштучно — единица «капс»", "on": true}, {"t": "unit", "he": "פנבנדזול קפסולה", "en": "Fenbendazole, capsule", "u": "капс", "pp": 1, "why": "Продаётся поштучно — единица «капс»", "on": true}, {"t": "unit", "he": "פרופלין כדורים", "en": "Propalin, tablets", "u": "таб", "pp": 1, "why": "Продаётся поштучно — единица «таб»", "on": true}, {"t": "unit", "he": "15-30 ק\"ג נקסגרד ספקטרה", "en": "NexGard Spectra, 15–30 kg", "u": "таб", "pp": 3, "why": "NexGard Spectra продаётся коробками по 3 таблетки. Включите, только если остаток на складе — это коробки", "on": false}, {"t": "unit", "he": "2-3.5 ק\"ג נקסגרד ספקטרה", "en": "NexGard Spectra, 2–3.5 kg", "u": "таб", "pp": 3, "why": "NexGard Spectra продаётся коробками по 3 таблетки. Включите, только если остаток на складе — это коробки", "on": false}, {"t": "unit", "he": "3.5-7.5 ק\"ג נקסגרד ספקטרה", "en": "NexGard Spectra, 3.5–7.5 kg", "u": "таб", "pp": 3, "why": "NexGard Spectra продаётся коробками по 3 таблетки. Включите, только если остаток на складе — это коробки", "on": false}, {"t": "unit", "he": "30-60 ק\"ג נקסגרד ספקטרה", "en": "NexGard Spectra, 30–60 kg", "u": "таб", "pp": 3, "why": "NexGard Spectra продаётся коробками по 3 таблетки. Включите, только если остаток на складе — это коробки", "on": false}, {"t": "unit", "he": "7.5-15 ק\"ג נקסגרד ספקטרה", "en": "NexGard Spectra, 7.5–15 kg", "u": "таб", "pp": 3, "why": "NexGard Spectra продаётся коробками по 3 таблетки. Включите, только если остаток на складе — это коробки", "on": false}, {"t": "en", "he": "סילדנפיל 50 מג/מל 30 מל סירופ", "en": "", "v": "Sildenafil 50 mg/ml 30 ml syrup", "why": "нет английского названия"}, {"t": "merge", "keep": {"he": "אפוקוול 16 מ\"ג (100 טבליות)", "en": "Apoquel 16 mg (100 tablets)"}, "drop": {"he": "מג כדור 16 אפוקוול", "en": "Apoquel, tablet, 16 mg"}, "mode": "sum", "why": "Апоквел 16: упаковка 100 таб и цена за таблетку — одна позиция"}, {"t": "merge", "keep": {"he": "אפוקוול 5.4 מ\"ג (100 טבליות)", "en": "Apoquel 5.4 mg (100 tablets)"}, "drop": {"he": "מג כדור 5.4 אפוקוול", "en": "Apoquel, tablet, 5.4 mg"}, "mode": "sum", "why": "Апоквел 5.4: упаковка 100 таб и цена за таблетку — одна позиция"}, {"t": "merge", "keep": {"he": "ברבקטו SO כלב >40-56 ק\"ג (1400 מ\"ג)", "en": "Bravecto SO dog >40-56 kg (1400 mg)"}, "drop": {"he": "40-56 ק\"ג ברווקטו כדור/טיפות", "en": "Bravecto, tablet or spot-on, 40–56 kg"}, "mode": "sum", "why": "Бравекто 40–56 кг: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "ברבקטו טב' כלב 2-4.5 ק\"ג (112.5 מ\"ג)", "en": "Bravecto chewable tablet dog 2-4.5 kg (112.5 mg)"}, "drop": {"he": "2-4.5 ק\"ג ברווקטו כדור", "en": "Bravecto, tablet, 2–4.5 kg"}, "mode": "sum", "why": "Бравекто 2–4,5 кг: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "סימפריקה >2.5-5 ק\"ג (10 מ\"ג) 3 טב'", "en": "Simparica >2.5-5 kg (10 mg) 3 tablets"}, "drop": {"he": "2.5-5.0 ק\"ג סימפריקה", "en": "Simparica, 2.5–5.0 kg"}, "mode": "sum", "why": "Симпарика 2,5–5 кг: склад (коробки по 3) и цена за таблетку — одна позиция"}, {"t": "merge", "keep": {"he": "סינביוטיק די.סי. (50 קפסולות)", "en": "Synbiotic D.C. (50 capsules)"}, "drop": {"he": "סינביאוטיק קפסולה", "en": "Synbiotic, capsule"}, "mode": "sum", "why": "Синбиотик: упаковка 50 капс и цена за капсулу — одна позиция"}, {"t": "merge", "keep": {"he": "פרוויקוקס 57 מ\"ג (60 טבליות)", "en": "Previcox 57 mg (60 tablets)"}, "drop": {"he": "מג כדור 57 פרוויקוקס", "en": "Previcox, tablet, 57 mg"}, "mode": "sum", "why": "Превикокс 57: упаковка 60 таб и цена за таблетку — одна позиция"}, {"t": "merge", "keep": {"he": "פרו-פייבר אדוונסד - 500 ג'", "en": "Pro-Fiber Advanced 500 g"}, "drop": {"he": "פרו פייבר", "en": "Pro Fibre"}, "mode": "sum", "why": "Pro-Fiber: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "שטיפת אוזניים אפיוטיק Epiotic 125 מ\"ל VIRBAC", "en": "Epiotic ear cleanser 125 ml VIRBAC"}, "drop": {"he": "אפיאוטיק שטיפה", "en": "Epiotic, flush"}, "mode": "sum", "why": "Epiotic 125 мл: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "מלאסטיק AP אוזניים 118 מ\"ל", "en": "Malacetic AP ear cleanser 118 ml"}, "drop": {"he": "מלסטיק שטיפה", "en": "Malacetic, flush"}, "mode": "sum", "why": "Malacetic AP (промывание ушей): склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "משחת עיניים אוסיל אוקסיטטרציקלין 5 מ\"ג/גרם 5 גרם", "en": "Ocil Eye Ointment Oxytetracycline 5 Mg/Gram 5Gr"}, "drop": {"he": "ocil משחת עינים אוקסיטטרה", "en": "Ocil oxytetracycline eye ointment"}, "mode": "sum", "why": "Ocil, глазная мазь: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "מרבוסיל 20 מ\"ג (1 טב')", "en": "Marbosyl 20 mg (1 tab)"}, "drop": {"he": "מג כדור 20 מרבופלוקסצין", "en": "Marbofloxacin, tablet, 20 mg"}, "mode": "sum", "why": "Марбоцил 20 мг: склад и цена за таблетку — одна позиция"}, {"t": "merge", "keep": {"he": "סולנסיה 7 מ\"ג/מ\"ל להזרקה (2 ויאלים 1 X מ\"ל) 2.5-7 ק\"ג", "en": "Solensia 7 mg/ml injection (2 vials x 1 ml) 2.5-7 kg"}, "drop": {"he": "סולנסיה", "en": "Solensia"}, "mode": "sum", "why": "Solensia: склад (2 флакона) и цена за укол — одна позиция"}, {"t": "merge", "keep": {"he": "תרחיף שמני מטרונידזול 125 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. Metronidazole 125mg/mL 30mL"}, "drop": {"he": "מג סירופ 125 מטרונידזול", "en": "Metronidazole, syrup, 125 mg"}, "mode": "sum", "why": "Метронидазол сироп 125 мг/мл: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "תרחיף שמני אזיטרומיצין 50 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. Azithromycin 50mg/mL 30mL"}, "drop": {"he": "50 מ\"ג/מ\"ל אזיטרומיצין סירופ", "en": "Azithromycin, syrup, 50 mg/ml"}, "mode": "sum", "why": "Азитромицин сироп 50 мг/мл: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "תרחיף שמני אמוקסיקלב 150 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. AmoxiClav 150mg/mL 30mL"}, "drop": {"he": "150 מ\"ג/מ\"ל אוגמנטין סירופ", "en": "Augmentin, syrup, 150 mg/ml"}, "mode": "sum", "why": "Амоксиклав сироп 150 мг/мл: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "תמיסת עיניים ציקלוספורין 17 מ\"ג 10 מ\"ל", "en": "Cyclosporine 17mg 10ml ophthalmic solution"}, "drop": {"he": "טיפות ציקלוספורין", "en": "Cyclosporine, drops"}, "mode": "sum", "why": "Циклоспорин глазные капли: склад и мехирон — одна позиция"}, {"t": "merge", "keep": {"he": "הרטמן - תמיסת רינגר לקטט לעירוי 1 ליטר שקית", "en": "Hartmann's Lactated Ringer IV 1L bag"}, "drop": {"he": "הרטמן - רינגר לקטט עירוי תוך ורידי שקית 1 ליטר", "en": "Lactated Ringer IV Hartmann 1L Bag"}, "mode": "max", "why": "Раствор Хартмана 1 л записан дважды (из разных накладных)"}, {"t": "merge", "keep": {"he": "Hills פחית כלב Z/D", "en": "Hills, z/d, dog, can"}, "drop": {"he": "Z/D כלב פחית 370 גרם", "en": "Z/D dog canned food 370 g"}, "mode": "ask", "why": "Hill's z/d, консервы для собак — одна позиция (банки)"}, {"t": "grp", "he": "ציקלוספורין 100 מ\"ג/מ\"ל 20 מ\"ל תמיסה דרך הפה", "en": "Cyclosporine 100 mg/ml 20 ml oral solution", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "פנבנדזול 200 מ\"ג/מ\"ל סוספנסיה דרך הפה 30 מ\"ל", "en": "Fenbendazole 200mg/ml 30ml oral suspension", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "תרחיף שמני אמוקסיקלב 150 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. AmoxiClav 150mg/mL 30mL", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "תרחיף שמני אזיטרומיצין 50 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. Azithromycin 50mg/mL 30mL", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "תרחיף שמני דוקסיציקלין 50 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. Doxycycline 50mg/mL 30mL", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "תרחיף שמני מטרונידזול 125 מ\"ג/מ\"ל 30 מ\"ל", "en": "Oil Susp. Metronidazole 125mg/mL 30mL", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "פנוברביטון 20 מ\"ג/מ\"ל 30 מ\"ל תרחיף דרכי הפה", "en": "Phenobarbitone 20mg/ml 30ml oral suspension", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "פנוברביטון 30 מ\"ג/מ\"ל 30 מ\"ל תרחיף דרכי הפה", "en": "Phenobarbitone 30mg/ml 30ml oral suspension", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "פימובנדן 10 מ\"ג/מ\"ל 30 מ\"ל תרחיף דרכי הפה", "en": "Pimobendan 10mg/ml 30ml oral suspension", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "איטרקונזול סירופ", "en": "Itraconazole, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "אנרופלוקסצין סירופ", "en": "Enrofloxacin, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "טילוזין סירופ", "en": "Tylosin, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "מטרונידזול+טילוזין סירופ", "en": "Metronidazole + tylosin, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "מטרוקלינדמיצין סירופ", "en": "Metronidazole + clindamycin, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "מלוקסיקם סירופ", "en": "Meloxicam, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "סילדנפיל 50 מג/מל 30 מל סירופ", "en": "", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "פירנטל סירופ", "en": "Pyrantel, syrup", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "פרופלין כדורים", "en": "Propalin, tablets", "v": "Сиропы", "why": "Сироп / суспензия для приёма внутрь"}, {"t": "grp", "he": "מערכת חכמה לניתוח מורפולוגי המבוססת על בינה מלאכותית VM120", "en": "Smart AI-based morphological analysis system VM120", "v": "Оборудование", "why": "VM120 — анализатор (оборудование)"}, {"t": "ren", "he": "פרקווין", "en": "Paraquin", "nhe": "נרקווין", "nen": "Naraquin", "why": "Опечатка: правильно Naraquin (נרקווין)"}, {"t": "merge", "keep": {"he": "Hills כלב I/D פחית", "en": "Hills, i/d, dog, can"}, "drop": {"he": "Hills 400 גרם חתול i/d", "en": "Hills, i/d, cat, 400 g"}, "mode": "sum", "why": "i/d 400 г — это собачьи консервы (кошачьи — 156 г); «cat, 400 g» записана ошибочно"}, {"t": "merge", "keep": {"he": "Hills 3 ק\"ג חתול z/d", "en": "Hills, z/d, cat, 3 kg"}, "drop": {"he": "Hills Z/D 3 ק\"ג", "en": "Hills, z/d, 3 kg"}, "mode": "sum", "why": "Сухой z/d 3 кг бывает только для кошек — это одна позиция"}, {"t": "merge", "keep": {"he": "Hills 3 ק\"ג חתול דגי ים stress c/d", "en": "Hills, c/d Stress, ocean fish, cat, 3 kg"}, "drop": {"he": "Hills 3 ק\"ג חתול multicare c/d", "en": "Hills, c/d Multicare, cat, 3 kg"}, "mode": "sum", "why": "На полке c/d Multicare Stress с рыбой 3 кг — одна позиция (проверьте, что другого c/d 3 кг нет)"}];

/* ===== Исправления по выгрузке склада (проверено вручную, данные из интернета: формы и упаковки) ===== */
const fxFind=r=>{const all=Object.values(items);return all.find(it=>heOf(it)===r.he&&(enOf(it)||'')===r.en)||all.find(it=>heOf(it)===r.he)||all.find(it=>it.name===r.he)||null};
const fxLabel={grp:'Категория',unit:'Единица и упаковка',en:'Английское название',merge:'Одна и та же позиция',ren:'Название'};
function fxState(f){
  if(f.t==='merge'){const k=fxFind(f.keep),d=fxFind(f.drop);if(!d)return 'done';return k?'todo':'missing'}
  /* позиции нет — значит, её уже объединили с другой: исправление больше не нужно */
  const it=fxFind(f);if(!it)return 'done';
  if(f.t==='grp')return grpOf(it)===f.v?'done':'todo';
  if(f.t==='unit')return normUnit(it.unit)===f.u&&(+it.per_pack||1)===f.pp?'done':'todo';
  if(f.t==='ren')return heOf(it)===f.nhe?'done':'todo';
  if(f.t==='en')return enOf(it)?'done':'todo';
}
let fxSel=null,fxMode={};
async function fxApply(f,i){
  if(f.t==='grp'){const it=fxFind(f);await setField(it.id,{grp:f.v});return}
  if(f.t==='ren'){const all=Object.values(items).filter(x=>heOf(x)===f.he||enOf(x)===f.en);for(const x of all)await setField(x.id,{name:f.nhe,name_he:f.nhe,name_en:f.nen});return}
  if(f.t==='en'){const it=fxFind(f);await setField(it.id,{name_en:f.v});return}
  if(f.t==='unit'){const it=fxFind(f),old=+it.per_pack||1;const patch={unit:f.u,per_pack:f.pp};
    if(old===1&&f.pp>1)patch.qty=r2(it.qty*f.pp);await setField(it.id,patch);return}
  if(f.t==='merge'){
    const k=fxFind(f.keep),d=fxFind(f.drop);if(!k||!d)return;
    const kpp=+k.per_pack||1,dpp=+d.per_pack||1,dPacks=r2(d.qty/dpp),kQty=k.qty;
    const mode=fxMode[i]||(f.mode==='ask'?'max':f.mode);
    const final=mode==='sum'?r2(kQty+dPacks*kpp):r2(Math.max(kQty,dPacks*kpp));
    const kSell=k.sell_price,kUnit=k.sell_unit,dSell=d.sell_price;
    await mergePair(k.id,d.id);
    const patch={};
    if(kpp>1&&dpp===1&&dSell!=null){patch.sell_price=kSell??null;if('sell_unit' in k)patch.sell_unit=kUnit??dSell}
    if(Object.keys(patch).length)await setField(k.id,patch);
    if(items[k.id]&&r2(final-items[k.id].qty))await move(k.id,r2(final-items[k.id].qty),'adjust','',t('Исправление данных'));
  }
}
/* отклонённые исправления (хранятся в этом браузере) */
const fxKey=f=>JSON.stringify([f.t,f.he||'',f.en||'',f.keep&&f.keep.he||'',f.drop&&f.drop.he||'',f.v||f.u||f.nhe||'']);
let fxRej=(()=>{try{return new Set(JSON.parse(localStorage.getItem('fxIgnore')||'[]'))}catch(_){return new Set()}})();
const fxSaveRej=()=>{try{localStorage.setItem('fxIgnore',JSON.stringify([...fxRej]))}catch(_){}if(typeof metaSave==='function')metaSave({__fxRej:[...fxRej]}).catch(e=>console.warn(e))};
const fxSt=f=>{const s=fxState(f);return s==='todo'&&fxRej.has(fxKey(f))?'rej':s};
function renderFixes(){
  setTimeout(()=>{const a=$('fxAllSel');if(a)a.indeterminate=a.dataset.mixed==='1'},0);
  const st=FIXES.map(fxSt),todo=st.filter(s=>s==='todo').length,nRej=st.filter(s=>s==='rej').length;
  if(!fxSel)fxSel=FIXES.map(f=>f.on!==false);
  const nm2=r=>{const it=fxFind(r);return it?`<button class="astext" data-open="${esc(it.id)}"><span dir="auto">${esc(r.he)}</span> <span class="muted">· ${esc(r.en)}</span></button>`:`<span dir="auto">${esc(r.he)}</span>`};
  $('fxBox').hidden=!isAdmin;if(!isAdmin)return;
  $('fxBox').innerHTML=`<div class="chk-h"><b>${esc(t('Исправления по выгрузке склада'))}</b><span class="muted small">${esc(t('осталось {n} из {m}',{n:todo,m:FIXES.length}))}</span>${todo?`<button class="p" id="fxGo">${esc(t('Применить отмеченные'))}</button>`:''}</div>
    <p class="small muted" style="margin:0 0 6px">${esc(t('Я проверила все позиции из выгрузки и описания препаратов в интернете. Отметьте, что применить; после применения строка станет «готово».'))}</p>
    ${todo?(()=>{const idx=FIXES.map((f,i)=>i).filter(i=>st[i]==='todo'),on=idx.filter(i=>fxSel[i]).length;
      return `<div class="chk-r" style="border-top:0"><label class="chk" style="flex:none"><input type="checkbox" id="fxAllSel"${on===idx.length?' checked':''}${on&&on<idx.length?' data-mixed="1"':''}> <b>${esc(t('Выделить все'))}</b></label><span class="muted small">${esc(t('отмечено {n} из {m}',{n:on,m:idx.length}))}</span></div>`})():''}
    ${FIXES.map((f,i)=>{const s=st[i];if((s==='done'||s==='rej')&&!fxShowAll)return '';
      return `<div class="chk-r"><label class="chk" style="flex:none"><input type="checkbox" data-fx="${i}"${fxSel[i]&&s==='todo'?' checked':''}${s!=='todo'?' disabled':''}></label>
      <div style="min-width:0;flex:1 1 300px"><div class="small"><b>${esc(t(fxLabel[f.t]))}</b>${f.t==='grp'?' → '+esc(t(f.v)):f.t==='unit'?' → '+esc(uL(f.u))+(f.pp>1?', '+esc(t('в упаковке'))+' '+f.pp:''):f.t==='en'?' → '+esc(f.v):f.t==='ren'?' → '+esc(f.nhe)+' · '+esc(f.nen):''}</div>
        ${f.t==='merge'?`${esc(t('оставить'))}: ${nm2(f.keep)}<br>${esc(t('убрать'))}: ${nm2(f.drop)}`:nm2(f)}
        <div class="small muted">${esc(f.why)}</div></div>
      ${f.t==='merge'&&s==='todo'?`<select data-fxm="${i}"><option value="sum"${(fxMode[i]||(f.mode==='ask'?'max':f.mode))==='sum'?' selected':''}>${esc(t('сложить остатки'))}</option><option value="max"${(fxMode[i]||(f.mode==='ask'?'max':f.mode))==='max'?' selected':''}>${esc(t('не складывать (это одно и то же)'))}</option></select>`:''}
      <span class="chk-acts">${s==='todo'?`<button class="s pri" data-fxone="${i}">✓ ${esc(t('Применить'))}</button><button class="s" data-fxrej="${i}">✕ ${esc(t('Отклонить'))}</button>`:s==='rej'?`<span class="chip">${esc(t('отклонено'))}</span><button class="s" data-fxun="${i}">${esc(t('Вернуть'))}</button>`:`<span class="chip ${s==='done'?'c-ok':''}">${esc(t(s==='done'?'готово':'не найдено'))}</span>`}</span></div>`}).join('')}
    <button class="astext" id="fxAll">${esc(t(fxShowAll?'Скрыть готовые и отклонённые':'Показать готовые и отклонённые'))}${nRej?' ('+t('отклонено: {n}',{n:nRej})+')':''}</button>`;
}
let fxShowAll=false;
document.addEventListener('change',e=>{
  if(e.target.id==='fxAllSel'&&fxSel){const v=e.target.checked;FIXES.forEach((f,i)=>{if(fxSt(f)==='todo')fxSel[i]=v});renderFixes();return}
  const c=e.target.closest&&e.target.closest('[data-fx]');if(c&&fxSel){fxSel[+c.dataset.fx]=c.checked;renderFixes()}const m=e.target.closest&&e.target.closest('[data-fxm]');if(m)fxMode[+m.dataset.fxm]=m.value});
document.addEventListener('click',async e=>{
  if(e.target.closest('#fxAll')){fxShowAll=!fxShowAll;renderFixes();return}
  const rj=e.target.closest('[data-fxrej],[data-fxun]');if(rj){const f=FIXES[+(rj.dataset.fxrej??rj.dataset.fxun)],k=fxKey(f);
    if(rj.dataset.fxrej!=null){fxRej.add(k);fxSaveRej();renderFixes();toast(t('Исправление отклонено'),{acts:[{label:t('Отменить'),fn:()=>{fxRej.delete(k);fxSaveRej();renderFixes()}}]})}else{fxRej.delete(k);fxSaveRej();renderFixes()}return}
  const one=e.target.closest('[data-fxone]');if(one){const i=+one.dataset.fxone;one.disabled=true;try{await fxApply(FIXES[i],i);await loadAll();toast(t('Исправлено'))}catch(err){fail('Не удалось',err);one.disabled=false}if(view==='check')renderCheck();return}
  const b=e.target.closest('#fxGo');if(!b)return;
  const list=FIXES.map((f,i)=>[f,i]).filter(([f,i])=>fxSel[i]&&fxSt(f)==='todo');if(!list.length)return;
  if(!confirm(t('Применить {n} исправлений?',{n:list.length})))return;
  b.disabled=true;let n=0,errs=0;
  for(const [f,i] of list){try{await fxApply(f,i);n++}catch(err){errs++;console.error(err)}}
  await loadAll();toast(t('Исправлено: {n}',{n})+(errs?' · '+t('ошибок: {n}',{n:errs}):''),{err:!!errs});
  if(view==='check')renderCheck();
});

/* ===== Ввод количества на складе: добавить / списать / установить, в упаковках или штуках ===== */
let qeId=null,qeRows=null;
async function qeRoundRows(){
  if(qeRows)return qeRows;
  const {data,error}=await sb.from('count_rounds').select('done_at,title,rows,status').order('done_at',{ascending:false}).limit(20);
  qeRows=error?[]:(data||[]).filter(r=>r.status!=='draft'&&r.status!=='meta');return qeRows;
}
const qeF=it=>(+it.per_pack||1)>1?+it.per_pack:(bagW(it)||1);
function qePcs(){const it=items[qeId],n=num($('qeN').value);if(n==null||isNaN(n)||n<0)return null;return $('qeU').value==='pk'?r2(n*qeF(it)):n}
async function openQe(id){
  const it=items[id];if(!it)return;qeId=id;
  $('qeT').textContent=nm(it);$('qeNow').innerHTML=esc(t('Сейчас на складе'))+': '+qtyTxt(it);
  const pp=qeF(it);
  $('qeU').innerHTML=(pp>1?`<option value="pk">${esc(PK())} (${esc(t('по {n}',{n:pp}))} ${esc(uL(it.unit))})</option>`:'')+`<option value="u">${esc(uL(it.unit)||PK())}</option>`;
  $('qeU').value=pp>1?'pk':'u';
  $('qeN').value='';$('qeMsg').textContent='';$('qeRnd').innerHTML='';
  $('qeDlg').hidden=false;setTimeout(()=>$('qeN').focus(),30);
  const rs=await qeRoundRows();if(qeId!==id)return;
  for(const r of rs){const row=(r.rows||[]).find(x=>x.v!=null&&((x.ids||[]).includes(id)||(x.he&&x.he===heOf(it))));
    if(row){const target=recTarget(it,row),d=String(r.done_at||'').slice(0,10);
      const txt=pp>1?`${fmtN(r2(target/pp))} ${PK()}`+(bagW(it)?'':` · ${fmtN(target)} ${uL(it.unit)}`):`${fmtN(target)} ${uL(it.unit)}`;
      $('qeRnd').innerHTML=`<span class="muted">${esc(t('По обходу'))} ${esc(fmtDs(d))}: </span><b>${esc(txt)}</b>`+(r2(target-it.qty)?` <button class="s" id="qeFromRnd" data-v="${target}">${esc(t('Поставить как в обходе'))}</button>`:` <span class="chip c-ok">${esc(t('совпадает'))}</span>`);
      break}}
}
async function qeDo(kind,pcsOverride){
  const it=items[qeId];if(!it)return;
  const pcs=pcsOverride!=null?pcsOverride:qePcs();
  if(pcs==null){$('qeMsg').textContent=t('Введите количество');return}
  let delta=kind==='set'?r2(pcs-it.qty):kind==='add'?pcs:-pcs;
  if(kind==='sub'&&pcs>it.qty){$('qeMsg').textContent=t('На складе меньше');return}
  if(!delta){$('qeDlg').hidden=true;return}
  try{
    await move(qeId,delta,delta<0&&kind==='sub'?'out':'adjust',kind==='sub'?'На приёме':kind==='set'?'Пересчёт':'Добавлено вручную','');
    const u=pushUndo((delta<0?'−':'+')+fmtN(Math.abs(delta))+' '+uL(it.unit)+' · '+nm(it),{move:{id:qeId,delta}});
    $('qeDlg').hidden=true;renderView();if(drawerId===qeId)renderDrawer();
    toast(`${delta<0?'−':'+'}${bagW(it)?fmtN(r2(Math.abs(delta)/bagW(it)))+' '+PK():fmtN(Math.abs(delta))+' '+uL(it.unit)} · ${nm(it)} → ${qtyTxt(items[qeId],false)}`,{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]});
  }catch(e){fail('Не удалось',e)}
}
document.addEventListener('click',e=>{
  const q=e.target.closest('[data-qe]');if(q){e.stopPropagation();openQe(q.dataset.qe);return}
  if(e.target.closest('#qeClose')||e.target.id==='qeDlg'){$('qeDlg').hidden=true;return}
  if(e.target.closest('#qeAdd'))return qeDo('add');
  if(e.target.closest('#qeSub'))return qeDo('sub');
  if(e.target.closest('#qeSet'))return qeDo('set');
  const f=e.target.closest('#qeFromRnd');if(f)return qeDo('set',+f.dataset.v);
},true);
document.addEventListener('keydown',e=>{if(e.target.id==='qeN'&&e.key==='Enter'){e.preventDefault();qeDo('set')}if(e.key==='Escape'&&!$('qeDlg').hidden)$('qeDlg').hidden=true});

/* ===== Управление поставщиками: добавить, переименовать, перенести позиции, удалить ===== */
let supMode=null;
const supItems=n=>Object.values(items).filter(it=>canonSup(it.supplier||'')===n);
const supOpts=(skip,withNone)=>supNames().filter(n=>n!==skip).map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')+`<option value="__new">+ ${esc(t('Новый поставщик…'))}</option>`+(withNone?`<option value="">${esc(t('без поставщика'))}</option>`:'');
function renderSupMgr(){
  const names=supNames();
  if(!supMode){
    const none=Object.values(items).filter(it=>!it.supplier).length;
    $('supMgrBody').innerHTML=`<p class="muted small">${esc(t('Переименуйте, перенесите позиции к другому поставщику или удалите поставщика. При удалении позиции переносятся туда, куда вы скажете.'))}</p>
    <div style="display:flex;flex-direction:column">${names.map(n=>{const c=supItems(n).length,s=suppliers[n]||{};return `<div class="chk-r" data-sn="${esc(n)}"><div style="flex:1 1 220px;min-width:0"><b dir="auto">${esc(n)}</b> <span class="muted small">· ${esc(t('{n} поз.',{n:c}))}</span>
      <div style="margin-top:4px"><input data-scon value="${esc(s.contact||'')}" placeholder="${esc(t('Телефон / WhatsApp / e-mail'))}" style="width:100%;max-width:300px;font-size:13px;padding:5px 8px"></div></div>
      <span class="chk-acts"><button class="s" data-sact="ren">${esc(t('Переименовать'))}</button><button class="s" data-sact="mv"${c?'':' disabled'}>${esc(t('Перенести позиции'))}</button><button class="s" data-sact="del" style="color:var(--warn)">${esc(t('Удалить'))}</button></span></div>`}).join('')}</div>
    ${none?`<p class="small muted" style="margin-top:8px">${esc(t('Без поставщика: {n} поз.',{n:none}))}</p>`:''}
    <div style="display:flex;gap:8px;margin-top:12px"><input id="supAddNm" placeholder="${esc(t('Название нового поставщика'))}" style="flex:1;min-width:0"><button class="p" id="supAdd">+ ${esc(t('Добавить'))}</button></div>`;
    return}
  const {from,del}=supMode,list=supItems(from).sort((a,b)=>grpIdx(a.grp)-grpIdx(b.grp)||nm(a).localeCompare(nm(b)));
  $('supMgrBody').innerHTML=`<p><b>${esc(del?t('Удалить поставщика «{n}»',{n:from}):t('Перенести позиции от «{n}»',{n:from}))}</b></p>
    ${list.length?`<p class="small">${esc(del?t('У этого поставщика {n} поз. Куда их перенести?',{n:list.length}):t('Отметьте позиции, которые теперь заказываете у другого поставщика:'))}</p>
    <div style="display:flex;gap:8px;align-items:center;margin:6px 0 10px;flex-wrap:wrap"><span class="small">${esc(t('Новый поставщик'))}:</span><select id="supTo">${supOpts(from,true)}</select><input id="supToNew" placeholder="${esc(t('Название'))}" hidden style="min-width:160px"></div>
    ${del?'':`<label class="chk"><input type="checkbox" id="supAllC" checked> <b>${esc(t('Выделить все'))}</b></label>`}
    <div style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px;margin-top:6px">${list.map(it=>`<label class="chk" style="display:flex;gap:8px;align-items:center;margin:3px 0"><input type="checkbox" data-smi value="${esc(it.id)}" checked${del?' disabled':''}> <span><span dir="auto">${esc(heOf(it)||it.name)}</span>${enOf(it)?` <span class="muted small">· ${esc(enOf(it))}</span>`:''} <span class="muted small">(${esc(gL(it.grp))})</span></span></label>`).join('')}</div>`
    :`<p class="small muted">${esc(t('У этого поставщика нет позиций.'))}</p>`}
    <div class="acts" style="justify-content:flex-start"><button data-sact="back">← ${esc(t('Назад'))}</button><button class="p" data-sact="${del?'dodel':'domv'}"${del?' style="background:var(--warn);border-color:var(--warn)"':''}>${esc(del?t('Удалить'):t('Перенести'))}</button></div>`;
}
async function supEnsure(n){if(!n||suppliers[n])return;const {error}=await sb.from('suppliers').upsert({name:n},{onConflict:'name',ignoreDuplicates:true});if(error)throw error;suppliers[n]={name:n,channel:'whatsapp',contact:'',lang:'he'}}
async function supMoveItems(ids,to){
  const prev=ids.map(id=>[id,items[id]&&items[id].supplier||null]);
  for(let i=0;i<ids.length;i+=100){const part=ids.slice(i,i+100);const {error}=await sb.from('items').update({supplier:to||null}).in('id',part);if(error)throw error;part.forEach(id=>{if(items[id])items[id].supplier=to||null})}
  return prev;
}
async function supUndo(prev){const by={};prev.forEach(([id,s])=>(by[s||'']=by[s||'']||[]).push(id));for(const [s,ids] of Object.entries(by)){await sb.from('items').update({supplier:s||null}).in('id',ids);ids.forEach(id=>{if(items[id])items[id].supplier=s||null})}renderSupMgr();renderView()}
function supTarget(){if(!$('supTo'))return '';const v=$('supTo').value;if(v==='__new'){const n=$('supToNew').value.trim();if(!n){toast(t('Введите название нового поставщика'),{err:true});return undefined}return canonSup(n)}return v}
function openSupMgr(){if(!isAdmin){toast(t('Только для администратора'),{err:true});return}supMode=null;renderSupMgr();$('supMgrDlg').hidden=false}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-supmgr]'))return openSupMgr();
  if(e.target.closest('#supMgrClose')||e.target.id==='supMgrDlg'){$('supMgrDlg').hidden=true;supMode=null;return}
  if(e.target.closest('#supAllC'))return void document.querySelectorAll('#supMgrBody [data-smi]').forEach(c=>c.checked=e.target.checked);
  if(e.target.closest('#supAdd')){const n=canonSup($('supAddNm').value.trim());if(!n)return;try{await supEnsure(n);toast(t('Поставщик добавлен')+': '+n);renderSupMgr();$('supList')&&($('supList').innerHTML=supNames().map(x=>`<option value="${esc(x)}">`).join(''))}catch(err){fail('Не удалось',err)}return}
  const b=e.target.closest('[data-sact]');if(!b||!b.closest('#supMgrDlg'))return;
  const act=b.dataset.sact,row=b.closest('[data-sn]'),n=row&&row.dataset.sn;
  if(act==='back'){supMode=null;return renderSupMgr()}
  if(act==='mv'){supMode={from:n,del:false};return renderSupMgr()}
  if(act==='del'){supMode={from:n,del:true};return renderSupMgr()}
  if(act==='ren'){const nn=canonSup((prompt(t('Новое название для «{n}»',{n}),n)||'').trim());if(!nn||nn===n)return;
    b.disabled=true;try{const old=suppliers[n]||{};
      if(!suppliers[nn]){const {error}=await sb.from('suppliers').upsert({name:nn,channel:old.channel||'whatsapp',contact:old.contact||'',lang:old.lang||'he'},{onConflict:'name'});if(error)throw error;suppliers[nn]={...old,name:nn}}
      await supMoveItems(supItems(n).map(it=>it.id),nn);
      if(suppliers[n]){const {error}=await sb.from('suppliers').delete().eq('name',n);if(!error)delete suppliers[n]}
      toast(t('Переименовано')+': '+n+' → '+nn);renderSupMgr();renderView()}catch(err){fail('Не удалось',err);b.disabled=false}return}
  if(act==='domv'||act==='dodel'){const {from,del}=supMode,to=supTarget();if(to===undefined)return;
    const ids=[...document.querySelectorAll('#supMgrBody [data-smi]')].filter(c=>c.checked).map(c=>c.value);
    if(!del&&!ids.length){toast(t('Отметьте позиции'),{err:true});return}
    if(del&&!confirm(t('Удалить поставщика «{n}»?',{n:from})+(ids.length?'\n'+t('{k} поз. перейдут к: {to}',{k:ids.length,to:to||t('без поставщика')}):'')))return;
    b.disabled=true;
    try{await supEnsure(to);const prev=ids.length?await supMoveItems(ids,to):[];
      if(del){const vars=[...new Set([from,...Object.keys(suppliers).filter(x=>canonSup(x)===from)])];const {error}=await sb.from('suppliers').delete().in('name',vars);if(error)throw error;vars.forEach(x=>delete suppliers[x]);delete suppliers[from]}
      supMode=null;renderSupMgr();renderView();
      toast(del?t('Поставщик удалён')+': '+from:t('Перенесено {k} поз.: {a} → {b}',{k:ids.length,a:from,b:to||t('без поставщика')}),{acts:!del&&prev.length?[{label:t('Отменить'),fn:()=>supUndo(prev)}]:[]});
    }catch(err){fail('Не удалось',err);b.disabled=false}return}
});
document.addEventListener('change',async e=>{
  if(e.target.id==='supTo'){$('supToNew').hidden=e.target.value!=='__new';if(!$('supToNew').hidden)$('supToNew').focus();return}
  const c=e.target.closest&&e.target.closest('[data-scon]');if(c){const n=c.closest('[data-sn]').dataset.sn,v=c.value.trim();
    try{const {error}=await sb.from('suppliers').upsert({...(suppliers[n]||{name:n,channel:'whatsapp',lang:'he'}),contact:v},{onConflict:'name'});if(error)throw error;suppliers[n]={...(suppliers[n]||{name:n}),contact:v};toast(t('Сохранено'))}catch(err){fail('Не удалось',err)}}
});

/* ===== Сверка месячного счёта поставщика (Medi-Market SI266027372, декабрь 2026) ===== */
const MM_SUP='אי.אל. מדי-מרקט בע"מ';
/* [накладная, мк"т, English, иврит, кол-во, бонус, цена за ед. (после скидки в строке), категория, признаки для поиска на складе] */
const SI_MM={no:'SI266027372',date:'2026-12-30',L:[
['SH26061313','404001','Micodermin ointment 20 g','מיקודרמין משחה 20 גרם',10,4,32,'Мази и наружные',[/micoderm|מיקודרמ/]],
['SH26061313','346503','Mirtazapine transdermal gel 3 mg/0.1 ml, 2 syringes x 0.5 ml','מירטזפין ג\'ל טרנסדרמלי 3 מ"ג',3,0,28,'Мази и наружные',[/mirtaz|מירטז/]],
['SH26061313','800-212','Multiplex powder 200 g','מולטיפלקס אבקה 200 גרם',5,1,46,'Добавки и витамины',[/multiplex|מולטיפלקס/]],
['SH26061440','50051-1','Otic K.G.T Medi-Ceru ear gel 1 ml, 6 syringes','אוטיק KGT ג\'ל לאוזניים 1 מ"ל',2,0,180,'Мази и наружные',[/otic\s*k\.?\s?g|\bk\.?\s?g\.?\s?t\b|medi\s*-?\s*ceru|אוטיק\s*k/,'!epiotic|אפיאוטיק']],
['SH26061458','53692','Lydol (pethidine) 50 mg/ml 2 ml x 10 amp','לידול (פתידין) 50 מ"ג/מ"ל',4,1,49,'Инъекции',[/lydol|pethidin|פתידין|לידול/]],
['SH26062153','990010RK1','FASTest FIP test, 10 cassettes','בדיקת FIP FASTest',1,0,580,'Тесты',[/\bfip\b/]],
['SH26062153','1770','Konakion 10 mg/1 ml, 5 amp','קונקיון 10 מ"ג 5 אמפולות',1,0,68,'Инъекции',[/konakion|קונקיון/]],
['SH26062153','800-1011','Omeglo oral solution 500 ml (dogs)','אומגלו תמיסה 500 מ"ל לכלבים',5,1,73,'Добавки и витамины',[/omeglo|אומגלו/]],
['SH26062153','30761-1','Butterfly needle set 21G with vacutainer holder, 100 pcs','סט מחט פרפר 21G עם הולדר',1,0,86,'Расходные материалы',[/butterfly|פרפר/]],
['SH26062153','30566','Ultrasound gel 6 L','ג\'ל לאולטרסאונד 6 ליטר',1,0,85,'Расходные материалы',[/ultra\s*sound|אולטרסאונד|אולטרה סאונד/]],
['SH26062153','300-008','Needles 21G 1" green, 100 pcs','מחטים 21G ירוק 100 יח\'',14,0,6.9,'Расходные материалы',[/needle|מחט/,/21\s*g/,'!butterfly|פרפר']],
['SH26062153','100-110','Gauze pads 10x10 cm, 12 ply, 1 kg','פד גזה 10X10 ס"מ 12 שכבות',8,0,58,'Расходные материалы',[/gauze|גזה/]],
['SH26062153','40389','Metrocare flavour 500 mg, 100 tabs','מטרוקר 500 מ"ג 100 טבליות',5,2,210,'Таблетки и капсулы',[/metrocare|מטרוקר/,/500/]],
['SH26062153','40401','Oflex eye drops 3 mg/ml 10 ml','אופלקס טיפות עיניים 3 מ"ג/מ"ל',20,0,24,'Капли и жидкости',[/oflex|אופלקס/]],
['SH26062153','65852','Clindamycin Kalceks 150 mg/ml 4 ml x 10 amp','קלינדמיצין 150 מ"ג/מ"ל אמפולות',1,0,212.4,'Инъекции',[/clindam|קלינדמ/,/inj|amp|kalceks|150\s*mg|זריק|אמפ/,'!caps|tab|קפס|טבל|כמוס']],
['SH26063118','1462','Medi-Cidin D ophthalmic ointment 5 ml','משחת עיניים מדיסידין D',5,0,22,'Мази и наружные',[/medi\s*-?\s*cidin|מדיסידין/]],
['SH26063754','706-110','Hematology morphology test, cats (VM120)','בדיקה מורפולוגית המטולוגית לחתולים',6,0,580,'Тесты',[/hematolog|המטולוג/,/cat|feline|חתול/]],
['SH26063754','706-100','Hematology morphology test, dogs, 20 tests (VM120)','בדיקה מורפולוגית המטולוגית לכלבים',4,0,580,'Тесты',[/hematolog|המטולוג/,/dog|canine|כלב/]],
['SH26063754','706-120','Urine and feces morphology test, 20 tests (VM120)','בדיקה מורפולוגית של שתן וצואה',1,0,580,'Тесты',[/urine|שתן/,/fec|stool|צואה/]],
['SH26064481','522','Medical paraffin oil 1 L','שמן פראפין רפואי 1 ל\'',2,0,42,'Капли и жидкости',[/paraffin|פראפין|פרפין/]],
['SH26064481','50-190','Microscope slides, frosted, 50 pcs','זכוכית נושא סטאר פרוסט 50 יח\'',3,0,18.8,'Расходные материалы',[/slide|זכוכית נושא|זכוכיות נושא/]],
['SH26064481','MAX080S','Sterile gloves Tagum Max size 8, 50 pairs','כפפות סטריליות תגום מקס מידה 8',3,0,110,'Расходные материалы',[/glove|כפפ/,/steril|סטר/]],
['SH26064481','412369','Ocil eye ointment (oxytetracycline 5 mg/g) 5 g','אוסיל משחת עיניים 5 גרם',20,5,36,'Мази и наружные',[/ocil|אוסיל|oxytetrac/]],
['SH26064481','6158','Localin Coll eye drops 15 ml','לוקלין טיפות עיניים 15 מ"ל',1,0,31.8,'Капли и жидкости',[/localin|לוקלין/]],
['SH26064481','11014','Azithromycin oral suspension 50 mg/ml 30 ml','אזיתרומיצין תרחיף 50 מ"ג/מ"ל 30 מ"ל',20,5,48,'Сиропы',[/azithro|אזיתרו/]],
['SH26064481','30124','Amoxiclav oral suspension 150 mg/ml 30 ml','אמוקסיקלאב תרחיף 150 מ"ג/מ"ל 30 מ"ל',20,5,37,'Сиропы',[/amoxi\s*-?\s*clav|amoxicillin.*clav|אמוקסיקלאב|אמוקסי-קלאב/,'!tab|inj|טבל|זריק']],
['SH26064481','146','Metronidazole 0.5% 100 ml for infusion','מטרונידזול 0.5% 100 מ"ל לעירוי',80,0,11.44,'Инъекции',[/metronid|מטרונידזול/,/0[.,]5\s*%|infus|inj|עירוי|זריק/,'!susp|תרחיף|tab|טבל']],
['SH26064481','66','Metronidazole oral suspension 125 mg/ml 30 ml','מטרונידזול תרחיף 125 מ"ג/מ"ל 30 מ"ל',20,0,36,'Сиропы',[/metronid|מטרונידזול/,/susp|תרחיף|125/]],
['SH26064481','F26020B','Doxyval 250 mg (doxycycline), 200 tabs','דוקסיוואל 250 מ"ג 200 טבליות',1,0,710,'Таблетки и капсулы',[/doxyval|דוקסיוואל/]],
['SH26064481','8562','Doxycycline oral suspension 50 mg/ml 30 ml','דוקסיציקלין תרחיף 50 מ"ג/מ"ל 30 מ"ל',20,5,26,'Сиропы',[/doxycyc|דוקסיציקלין/,/susp|תרחיף/]],
['SH26064481','39703','Dexamip vet 4 mg/ml 50 ml','דקסמיפ 4 מ"ג/מ"ל 50 מ"ל',1,0,120,'Инъекции',[/dexamip|דקסמיפ/]],
['SH26064481','500-044','Infusion extension line 50 cm','מאריך לאינפוזיה 50 ס"מ',50,0,1.43,'Расходные материалы',[/extension|מאריך/]],
['SH26064481','300-001','IV infusion set, adult, air vent, luer lock','סט לעירוי נוזלים, נק\' אוויר, לואר-לוק',50,0,1.4,'Расходные материалы',[/infusion set|iv set|סט לעירוי|סט עירוי/]],
['SH26064497','1890','Lactated Ringer (Hartmann) 1 L bag','הרטמן - רינגר לקטט 1 ל\'',10,0,8,'Капли и жидкости',[/ringer|hartman|הרטמן|רינגר/]],
['SH26064615','Lab3DX','Lab 3Dx analyzer','מעבדה לבדיקות Lab 3Dx',1,0,13900,'Тесты',[/lab\s*3\s*dx/]],
['SH26064617','706-000','VM120 AI morphology analysis system','מערכת חכמה לניתוח מורפולוגי VM120',1,0,20001.3,'Оборудование',[/vm\s*-?\s*120/,'!test|בדיק|тест']],
['SH26064713','AW03913','Skyla rotor 24 parameters incl. electrolytes SMT-120, 10/box','רוטור 24 פרמטרים כולל אלקטרוליטים',4,1,1300,'Тесты',[/rotor|רוטור|smt\s*-?\s*120/]],
['SH26065673','300-015','Syringe 2.5 ml luer slip, latex-free, 100 pcs','מזרק 2.5 מ"ל לואר-סליפ 100 יח\'',10,0,26,'Расходные материалы',[/syringe|מזרק/,/2[.,]5/]],
['SH26065673','412369','Ocil eye ointment (oxytetracycline 5 mg/g) 5 g','אוסיל משחת עיניים 5 גרם',20,4,29,'Мази и наружные',[/ocil|אוסיל|oxytetrac/]],
['SH26065673','300-012','Needles 18G 1.5" pink, 100 pcs','מחטים 18G ורוד 100 יח\'',5,0,5.8,'Расходные материалы',[/needle|מחט/,/18\s*g/,'!butterfly|פרפר']],
['SH26065673','600-506','Latex gloves Tagum size L, powdered, 100 pcs','כפפות לטקס תגום מידה L עם אבקה',8,0,19.8,'Расходные материалы',[/glove|כפפ/,/latex|לטקס/,'!steril|סטר']],
['SH26065673','856','Clopran (C.P.N) cream jar 50 ml','קלופראן קרם 50 מ"ל',10,0,30,'Мази и наружные',[/clopran|קלופראן/]],
['SH26065673','346503','Mirtazapine transdermal gel 3 mg/0.1 ml, 2 syringes x 0.5 ml','מירטזפין ג\'ל טרנסדרמלי 3 מ"ג',1,0,28,'Мази и наружные',[/mirtaz|מירטז/]],
['SH26065673','500-013','Sterile surgical drape 50x30 cm, adhesive, with hole','שדה סטרילי לניתוח 50*30 ס"מ עם דבק וחור',50,0,6.49,'Расходные материалы',[/drape|שדה סטר/]],
['SH26065869','AW04115','SDMA test kit, 10 tests','בדיקת SDMA',1,0,800,'Тесты',[/sdma/]],
['SH26065869','AW03963','Canine cNT-proBNP test, 10 tests','בדיקת proBNP לכלבים',1,0,800,'Тесты',[/pro\s*-?\s*bnp|\bbnp\b/,/canine|dog|כלב/]],
['SH26065869','AW04075','Feline cNT-proBNP test, 10 tests','בדיקת proBNP לחתולים',1,0,800,'Тесты',[/pro\s*-?\s*bnp|\bbnp\b/,/feline|cat|חתול/]],
['SH26065869','AW03869','Canine pancreas-specific lipase (CPL) test, 10 tests','בדיקת CPL לכלבים',1,0,800,'Тесты',[/\bcpl\b|pancreas|לבלב/]]
]};
let siRows=[],siPick={},siOn={},siQty={},siShowDone=false;
const siDone=r=>{const it=items[siPick[r.code]];return !!it&&it.buy_price!=null&&Math.abs(+it.buy_price-r.p)<=0.005&&canonSup(it.supplier||'')===MM_SUP&&+it.qty>0};
function siLeft(){try{siBuild();return siRows.filter(r=>!siDone(r)).length}catch(_){return 0}}
function siCardSync(){const c=$('siCard');if(!c)return;c.hidden=!!(BINDS&&BINDS.__si_mm_done);if(c.hidden)return;const n=siLeft();$('siCardN').textContent=n?t('Осталось сверить: {n} поз.',{n}):t('Сверено ✓');$('siCardN').style.color=n?'var(--warn)':'var(--ok)';$('siCardB').textContent=n?t('Сверить'):t('Открыть')}
const siDigits=s=>String(s||'').replace(/\D+/g,'');
function siLoaded(sh){const d=siDigits(sh);return receipts.find(r=>{const x=siDigits(r.number);return x&&(x.includes(d)||d.includes(x)&&x.length>=6)})||null}
function siMatch(L){const tx=it=>[it.name,it.name_he,it.name_en].join(' ');
  const c=Object.values(items).filter(it=>!isTier(it)&&L[8].every(r=>typeof r==='string'?!new RegExp(r.slice(1),'i').test(tx(it)):r.test(tx(it))));
  if(c.length){c.sort((a,b)=>(+b.qty>0)-(+a.qty>0)||(canonSup(b.supplier||'')===MM_SUP)-(canonSup(a.supplier||'')===MM_SUP)||(b.buy_price!=null)-(a.buy_price!=null));return c[0].id}
  try{return findItem({name:L[2],name_en:L[2],name_he:L[3]})||''}catch(_){return ''}}
function siMapGet(code){const m=(BINDS&&BINDS.__si_map)||{};if(m[code]&&items[m[code]])return m[code];
  /* позиции, добавленные приходом по счёту: при объединении приход переходит на оставшуюся позицию */
  const L=SI_MM.L.find(x=>x[1]===code);if(!L)return '';
  for(const r of receipts){if(siDigits(r.number)!==siDigits(SI_MM.no))continue;for(const l of (r.lines||[])){if(l&&l.item_id&&items[l.item_id]&&(l.name===L[3]||l.name_he===L[3]||l.name_en===L[2]))return l.item_id}}
  return ''}
function siBuild(){const by=new Map();
  SI_MM.L.forEach(L=>{const k=L[1];if(!by.has(k))by.set(k,{code:k,en:L[2],he:L[3],grp:L[7],q:0,b:0,p:L[6],notes:[],L});const r=by.get(k);r.q+=L[4];r.b+=L[5];r.p=L[6];if(!r.notes.includes(L[0]))r.notes.push(L[0])});
  siRows=[...by.values()];siRows.forEach(r=>{if(!siPick[r.code]||!items[siPick[r.code]])siPick[r.code]=siMapGet(r.code)||siMatch(r.L)})}
function siLabel(it){return (heOf(it)||it.name||'')+(enOf(it)?' · '+enOf(it):'')}
function openSI(){siBuild();siOn={};siShowDone=false;siRows.forEach(r=>{const it=items[siPick[r.code]];siOn[r.code]=!it||it.buy_price==null||Math.abs(+it.buy_price-r.p)>0.005||canonSup(it.supplier||'')!==MM_SUP||!(+it.qty>0)});
  $('siDL').innerHTML=Object.values(items).filter(it=>!isTier(it)).map(it=>`<option value="${esc(siLabel(it))}">`).join('');renderSI();$('siDlg').hidden=false}
function renderSI(){
  const notes=[...new Set(SI_MM.L.map(L=>L[0]))];
  $('siNotes').innerHTML=notes.map(sh=>{const r=siLoaded(sh),n=SI_MM.L.filter(L=>L[0]===sh).length;return `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--line)"><b class="ltr">${esc(sh)}</b><span class="muted small">${esc(t('строк'))}: ${n}</span>${r?`<span class="chip c-ok">${esc(t('уже загружена'))} ${fmtD(r.date)}</span>`:`<span class="chip c-warn">${esc(t('не загружена'))}</span><button class="s" data-sirec="${esc(sh)}">${esc(t('Провести как приход…'))}</button>`}</div>`}).join('');
  const vis=siRows.filter(r=>siShowDone||!siDone(r)),nd=siRows.length-siRows.filter(r=>!siDone(r)).length;
  $('siTop').innerHTML=`<label class="chk" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="siAll"${vis.length&&vis.every(r=>siOn[r.code])?' checked':''}> <b>${esc(t('Выделить все'))}</b> <span class="muted small">(${vis.length})</span></label><span class="muted small" style="margin-inline-start:auto">${esc(t('готово'))}: ${nd} ${esc(t('из'))} ${siRows.length}</span>${nd?`<button class="s" id="siDoneT">${esc(siShowDone?t('Скрыть готовые'):t('Показать готовые'))}</button>`:''}`;
  $('siBody').innerHTML=(vis.length?'':`<tr><td colspan="5" class="empty">${esc(t('Всё сверено: цены, поставщик и остатки совпадают со счётом.'))}</td></tr>`)+vis.map(r=>{const it=items[siPick[r.code]],cur=it&&it.buy_price!=null?+it.buy_price:null,diff=!it||cur==null||Math.abs(cur-r.p)>0.005;
    return `<tr><td class="ck"><input type="checkbox" data-sion="${esc(r.code)}"${siOn[r.code]?' checked':''}></td>
    <td><b dir="auto">${esc(r.he)}</b><div class="muted small" dir="ltr">${esc(r.en)}</div><div class="muted small ltr">${esc(r.code)} · ${r.notes.map(esc).join(', ')}</div></td>
    <td class="n">${esc(t('заказано'))}: ${fmtN(r.q)}${r.b?`<div class="muted small">+${fmtN(r.b)} ${esc(t('бонус'))}</div>`:''}</td>
    <td class="n"><b>₪ ${fmtP(r.p)}</b><div class="muted small">${esc(t('за уп.'))}</div></td>
    <td><input list="siDL" data-sipick="${esc(r.code)}" value="${it?esc(siLabel(it)):''}" placeholder="${esc(t('новая позиция — будет добавлена'))}" style="width:100%;min-width:280px" dir="auto">${it?`<div class="muted small">${esc(t('закупка сейчас'))}: ${cur==null?'—':fmtP(cur)}${diff?` → <b>${fmtP(r.p)}</b>`:' ✓'} · ${esc(t('поставщик'))}: ${canonSup(it.supplier||'')===MM_SUP?'Medi-Market ✓':`${it.supplier?esc(canonSup(it.supplier)):esc(t('не указан'))} → <b>Medi-Market</b>`}</div>${+it.qty>0?`<div class="muted small">${esc(t('остаток на складе'))}: ${fmtN(packsOf(it))} ${esc(t('уп.'))} — ${esc(t('не меняется'))}</div>`:`<div class="small" style="color:var(--acc);display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px">${esc(t('Остаток не указан — поставить:'))} <input data-siqty="${esc(r.code)}" inputmode="decimal" value="${siQty[r.code]??(r.q+r.b)}" style="width:70px;min-height:32px;padding:4px 8px"> ${esc(t('уп.'))}</div>`}`:`<div class="small" style="color:var(--acc);display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px">${esc(t('Нет на складе — добавится, остаток:'))} <input data-siqty="${esc(r.code)}" inputmode="decimal" value="${siQty[r.code]??(r.q+r.b)}" style="width:70px;min-height:32px;padding:4px 8px"> ${esc(t('уп.'))} · ${esc(t(r.grp))}</div>`}</td></tr>`}).join('');
  const n=vis.filter(r=>siOn[r.code]).length;$('siApply').textContent=n?t('Применить ({n})',{n}):t('Применить');$('siApply').disabled=!n;
}
document.addEventListener('change',e=>{
  if(e.target.id==='siAll'){const on=e.target.checked;siRows.filter(r=>siShowDone||!siDone(r)).forEach(r=>siOn[r.code]=on);renderSI();return}
  const c=e.target.closest&&e.target.closest('[data-sion]');if(c){siOn[c.dataset.sion]=c.checked;renderSI();return}
  const qn=e.target.closest&&e.target.closest('[data-siqty]');if(qn){siQty[qn.dataset.siqty]=Math.max(0,num(qn.value)||0);return}
  const p=e.target.closest&&e.target.closest('[data-sipick]');if(p){const v=p.value.trim(),it=Object.values(items).find(x=>!isTier(x)&&siLabel(x)===v);siPick[p.dataset.sipick]=it?it.id:'';siOn[p.dataset.sipick]=true;renderSI()}
});
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-siopen]'))return openSI();
  if(e.target.closest('#siClose')||e.target.id==='siDlg'){$('siDlg').hidden=true;siCardSync();return}
  if(e.target.closest('#siDoneT')){siShowDone=!siShowDone;renderSI();return}
  if(e.target.closest('#siFinish')){if(!confirm(t('Завершить сверку счёта? Карточка исчезнет из «Проверки данных». Оставшиеся строки не будут применены.')))return;await metaSave({__si_mm_done:new Date().toISOString()}).catch(er=>fail('Не удалось',er));$('siDlg').hidden=true;siCardSync();toast(t('Счёт {n} сверен',{n:SI_MM.no}));return}
  const rc=e.target.closest('[data-sirec]');if(rc){const sh=rc.dataset.sirec;siBuild();
    const ls=SI_MM.L.filter(L=>L[0]===sh).map(L=>({name:L[3],name_he:L[3],name_en:L[2],packs:L[4]+L[5],price:L[6],grp:L[7],match:siPick[L[1]]||''}));
    $('siDlg').hidden=true;go('intake');queue=[];queueAt=0;openReview({supplier:MM_SUP,number:sh,lines:ls});
    toast(t('Проверьте строки и количество. Если остатки уже посчитаны инвентаризацией после этой поставки — не проводите, иначе количество задвоится.'),{ms:9000});return}
  if(!e.target.closest('#siApply'))return;
  const b=$('siApply');b.disabled=true;let up=0,add=0,err=0,qset=0;
  /* новые позиции с количеством — одним приходом по счёту (видно в «Приходе», с ценой) */
  const recL=siRows.filter(r=>siOn[r.code]&&!items[siPick[r.code]]&&(siQty[r.code]??(r.q+r.b))>0).map(r=>({name:r.he,name_he:r.he,name_en:r.en,packs:siQty[r.code]??(r.q+r.b),per_pack:1,unit:'',price:r.p,batch:'',expiry:'',grp:r.grp,match:null,_code:r.code}));
  if(recL.length){try{const p={date:SI_MM.date,supplier:MM_SUP,number:SI_MM.no,lines:recL.map(({_code,...l})=>l)};const {data:rid,error}=await sb.rpc('apply_receipt',{p});if(error)throw error;
      pushUndo(t('поступление от {d}',{d:fmtD(p.date)}),{receipt:rid});await loadAll();
      recL.forEach(l=>{const it=Object.values(items).find(x=>x.name_he===l.name_he&&x.name_en===l.name_en);if(it)siPick[l._code]=it.id;siOn[l._code]=false;add++;
        if(it&&!it.supplier)setField(it.id,{supplier:MM_SUP}).catch(()=>{})})}
    catch(er){err++;console.error(er);toast(t('Не удалось провести приход')+': '+(er.message||er),{err:true})}}
  for(const r of siRows){if(!siOn[r.code]||(!siShowDone&&siDone(r)))continue;const id=siPick[r.code],it=items[id];
    try{if(it){const p={};if(it.buy_price==null||Math.abs(+it.buy_price-r.p)>0.005)p.buy_price=r.p;if(canonSup(it.supplier||'')!==MM_SUP)p.supplier=MM_SUP;if(Object.keys(p).length){await setField(id,p);up++}
        if(!(+it.qty>0)){const n=siQty[r.code]??(r.q+r.b);if(n>0){const per=+it.per_pack>1?+it.per_pack:1;await move(id,r2(n*per-(+it.qty||0)),'adjust',t('Счёт {n}',{n:SI_MM.no}),t('Остаток из счёта Medi-Market'));qset++}}}
      else{const row={name:r.he,name_he:r.he,name_en:r.en,grp:r.grp,unit:'',per_pack:1,qty:0,min_packs:0,barcode:'',supplier:MM_SUP,buy_price:r.p,updated_by:me};
        const {data,error}=await sb.from('items').insert(row).select('*');if(error)throw error;const x=fix(data[0]);items[x.id]=x;siPick[r.code]=x.id;add++}
      siOn[r.code]=false}catch(er){err++;console.error(er);if(err===1)toast(t('Не удалось сохранить')+': '+(er.message||er),{err:true,ms:9000})}}
  {const map={...((BINDS&&BINDS.__si_map)||{})};siRows.forEach(r=>{if(items[siPick[r.code]])map[r.code]=siPick[r.code]});await metaSave({__si_map:map,__si_mm:{no:SI_MM.no,at:new Date().toISOString(),up,add}}).catch(()=>{})}
  await loadAll();bumpGen();if(!siLeft()&&!err){await metaSave({__si_mm_done:new Date().toISOString()}).catch(()=>{});$('siDlg').hidden=true;toast(t('Счёт {n} сверен',{n:SI_MM.no}))}else renderSI();siCardSync();b.disabled=false;toast(t('Цены обновлены: {a} · новых позиций: {b}',{a:up,b:add})+(qset?' · '+t('остаток проставлен: {n}',{n:qset}):'')+(err?' · '+t('ошибок: {n}',{n:err}):''),{err:!!err});if(view==='check')renderCheck();
});
