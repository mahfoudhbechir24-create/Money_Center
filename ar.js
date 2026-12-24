/* Arabic interface for Money Center.
   The app is written in English; when the language is Arabic, every piece of text that reaches the page
   is translated here: whole strings from the dictionary D, and built-up strings ("3 days worked · payday …")
   part by part with the rules in R. Anything not found stays as it is (names, notes, your own text). */
(function () {
  'use strict';
  var lang = 'en';
  try { if (localStorage.getItem('mc.lang') === 'ar') lang = 'ar'; } catch (e) {}

  var D = {
    // navigation and page titles
    'Home': 'الرئيسية', 'Goals': 'الأهداف', 'Weeks': 'الأسابيع', 'More': 'المزيد', 'Money Center': 'مركز المال', 'Add money': 'إضافة مال', 'Add': 'إضافة',
    'Wallets': 'المحافظ', 'Wallet': 'محفظة', 'Business': 'المشروع', 'Daily pay': 'الدخل اليومي', 'Owed to me': 'ديون لي', 'Settings': 'الإعدادات', 'Back': 'رجوع', 'Close': 'إغلاق',
    'Let’s save your money.': 'لنحافظ على مالك.', 'Saved': 'محفوظ', 'Saving': 'جارٍ الحفظ', 'Connecting': 'جارٍ الاتصال', 'Offline': 'غير متصل', 'Not saved': 'لم يُحفظ',
    'Press': 'اضغط', 'to add ·': 'للإضافة ·', 'to switch': 'للتنقل', 'Loading your money…': 'جارٍ تحميل بياناتك…',
    // home
    'By month': 'حسب الشهر', 'Earned on the days you worked, and paid into your account': 'ما كسبته في أيام عملك، وما وصل إلى حسابك', 'Earned': 'المكتسب', 'Paid to you': 'المدفوع لك', 'So far': 'حتى الآن', 'Show all months': 'عرض كل الأشهر', 'Month totals': 'مجاميع الأشهر',
    'What did you spend on?': 'على ماذا صرفت؟', 'Save for which goal?': 'تدّخر لأي هدف؟', 'Savings': 'الادخار', 'Back': 'رجوع',
    'Details': 'التفاصيل', 'Done': 'تم', 'Had before': 'كان عندي',
    'Spent by category': 'المصروف حسب الفئة',
    'Face ID': 'بصمة الوجه', 'Open faster on this phone. The passcode still works.': 'فتح أسرع على هذا الهاتف. الرمز يبقى يعمل.', 'Face ID is on': 'تم تفعيل بصمة الوجه', 'Face ID is off': 'تم إيقاف بصمة الوجه', 'Face ID could not be turned on on this device': 'تعذّر تفعيل بصمة الوجه على هذا الجهاز',
    'Your profile': 'ملفك الشخصي', 'Tap the picture to change it': 'اضغط على الصورة لتغييرها', 'Remove picture': 'حذف الصورة', 'Phone': 'الهاتف', 'City': 'المدينة', 'Email': 'البريد الإلكتروني', 'Uploading…': 'جارٍ الرفع…', 'That picture could not be added. Try another one.': 'تعذّرت إضافة الصورة. جرّب صورة أخرى.', 'Choose a picture': 'اختر صورة',
    'Sign out': 'تسجيل الخروج', 'You will need your email and password to come back': 'ستحتاج بريدك وكلمة المرور للعودة',
    'Set the real amounts': 'اضبط المبالغ الحقيقية', 'Look and language': 'الشكل واللغة', 'Colors, English or العربية': 'الألوان واللغة', 'Dark mode': 'الوضع الداكن', 'Week and currency': 'الأسبوع والعملة', 'Name, saving goal, payday, MRU rate': 'الاسم، هدف الادخار، يوم الراتب، سعر الأوقية',
    'App lock': 'قفل التطبيق', 'On · passcode asked when the app opens': 'مفعّل · يُطلب الرمز عند فتح التطبيق', 'Off · anyone holding your phone can open it': 'متوقف · أي شخص يمسك هاتفك يستطيع فتحه', 'Change or turn off the passcode': 'تغيير الرمز أو إيقافه', 'Turn on a passcode': 'تفعيل رمز الدخول', '4 to 6 digits, asked every time the app opens': 'من 4 إلى 6 أرقام، يُطلب عند كل فتح',
    'Lock now': 'اقفل الآن', 'Backup and data': 'النسخ الاحتياطي والبيانات', 'Download a copy, restore, start over': 'تنزيل نسخة، استرجاع، البدء من جديد', 'Saved privately to your Claude account': 'محفوظ بشكل خاص في حسابك على Claude', 'Bank of America': 'Bank of America',
    'Enter your passcode': 'أدخل رمز الدخول', 'Wrong passcode': 'الرمز غير صحيح', 'Too many tries. Wait a moment and try again.': 'محاولات كثيرة. انتظر قليلاً ثم حاول.', 'Forgot it? Ask Claude in your chat to reset it.': 'نسيته؟ اطلب من Claude في المحادثة إعادة ضبطه.',
    'The app asks for this passcode every time it opens, and again after you leave it for half a minute.': 'يطلب التطبيق هذا الرمز عند كل فتح، وبعد تركه نصف دقيقة.', 'Current passcode': 'الرمز الحالي', 'New passcode (4 to 6 digits)': 'رمز جديد (4 إلى 6 أرقام)', 'Repeat it': 'أعده', 'Turn on app lock': 'تفعيل القفل', 'Change passcode': 'تغيير الرمز', 'Turn off app lock': 'إيقاف القفل',
    'The current passcode is not right.': 'الرمز الحالي غير صحيح.', 'Use 4 to 6 digits.': 'استخدم من 4 إلى 6 أرقام.', 'The two passcodes are not the same.': 'الرمزان غير متطابقين.', 'App lock is on': 'تم تفعيل القفل', 'App lock is off': 'تم إيقاف القفل',
    'Light or dark': 'فاتح أو داكن',
    'Everything together': 'كل أموالك معاً', 'In the USA': 'في أمريكا', 'In Mauritania': 'في موريتانيا', 'Log each day': 'سجّل كل يوم', 'Track purchases': 'تتبّع المشتريات', 'Colors': 'الألوان', 'Pick the look you like': 'اختر الشكل الذي يعجبك', 'Balances': 'الأرصدة', 'Shortcuts': 'اختصارات',
    '🇺🇸 USA · Bank of America': '🇺🇸 أمريكا · Bank of America', '🇲🇷 Mauritania · all wallets': '🇲🇷 موريتانيا · كل المحافظ', '🇲🇷 In all your Mauritania wallets': '🇲🇷 في كل محافظك بموريتانيا',
    'Income': 'دخل', 'Expense': 'مصروف', 'Save': 'ادخار', 'Send home': 'إرسال لموريتانيا', 'Lend': 'إقراض', 'Friends owe you': 'ديون لك عند الأصدقاء', 'Spent this week': 'مصروف هذا الأسبوع',
    'This week': 'هذا الأسبوع', 'Spent': 'المصروف', 'Sent': 'المُرسل', 'On target': 'حققت الهدف', 'Above target': 'فوق الهدف', 'Below target': 'تحت الهدف',
    'Gas': 'وقود', 'Food': 'طعام', 'Add rent / van': 'أضف الإيجار / السيارة', 'Bills this month': 'فواتير هذا الشهر', 'All paid ✓': 'كلها مدفوعة ✓', '+ Add': '+ إضافة', 'Pay': 'ادفع', 'Paid': 'مدفوعة',
    'See all': 'عرض الكل', 'Transactions': 'العمليات', 'All': 'الكل', 'In': 'داخل', 'Out': 'خارج', 'Sent home': 'مُرسل', 'Search': 'بحث', 'Search transactions': 'ابحث في العمليات',
    'Today': 'اليوم', 'Yesterday': 'أمس', 'Tomorrow': 'غداً', 'today': 'اليوم', 'upcoming': 'قادمة', 'Starting from $0': 'البداية من 0$', 'Nothing matches': 'لا توجد نتائج', 'Try another filter.': 'جرّب تصفية أخرى.',
    'Tap + to add your first paycheck, expense or saving.': 'اضغط + لإضافة أول راتب أو مصروف أو ادخار.', 'Spending': 'للصرف',
    // categories
    'Car': 'السيارة', 'Rent': 'الإيجار', 'Phone': 'الهاتف', 'Bills': 'الفواتير', 'Shopping': 'تسوق', 'Wedding': 'الزواج', 'Travel': 'سفر', 'Insurance': 'التأمين', 'Fun': 'ترفيه', 'Family': 'العائلة', 'Other': 'أخرى',
    // add / edit sheet
    'New income': 'دخل جديد', 'New expense': 'مصروف جديد', 'New save': 'ادخار جديد', 'New send home': 'إرسال جديد', 'New lend': 'قرض جديد',
    'Edit income': 'تعديل الدخل', 'Edit expense': 'تعديل المصروف', 'Edit save': 'تعديل الادخار', 'Edit send home': 'تعديل الإرسال', 'Edit lend': 'تعديل القرض',
    'From (employer or client)': 'من (جهة العمل أو العميل)', 'What for? (optional)': 'على ماذا؟ (اختياري)', 'Note (optional)': 'ملاحظة (اختياري)', 'To whom?': 'إلى من؟', 'Who did you lend to?': 'من أقرضت؟',
    'Where is this money from?': 'من أين هذا المال؟', 'Where does it go?': 'أين يذهب؟', 'Into which wallet?': 'إلى أي محفظة؟', 'My pay': 'راتبي', 'Old savings': 'مدخرات قديمة', 'Already saved': 'مدّخر من قبل',
    'From my savings': 'من مدخراتي', 'Had before': 'كان عندي', 'Mauritania wallet': 'محفظة موريتانية', 'Bank of America': 'Bank of America', 'No goal': 'بدون هدف',
    'Rate (MRU per $1)': 'السعر (أوقية للدولار)', 'They receive': 'يستلمون', 'Date': 'التاريخ', 'Note': 'ملاحظة', 'Paid from savings': 'مدفوع من المدخرات', 'For a goal? (optional)': 'لهدف معيّن؟ (اختياري)',
    'Fewer options': 'خيارات أقل', 'Date, note ›': 'التاريخ، ملاحظة ›', 'Date, note, paid from savings ›': 'التاريخ، ملاحظة، من المدخرات ›',
    'Swipe right to confirm': 'اسحب لليمين للتأكيد', 'Swipe to save changes': 'اسحب لحفظ التعديلات', 'Save changes': 'حفظ التعديلات', 'Confirm': 'تأكيد',
    'Type numbers on your keyboard · Enter to confirm · Esc to close': 'اكتب الأرقام من لوحة المفاتيح · Enter للتأكيد · Esc للإغلاق',
    'Delete this entry': 'حذف هذه العملية', 'Delete this for good?': 'حذف نهائي؟', 'Keep': 'إبقاء', 'Delete': 'حذف', 'Cancel': 'إلغاء', 'Edit': 'تعديل', 'Delete digit': 'مسح رقم',
    '$ USD': '$ دولار', 'MRU': 'أوقية', 'Currency': 'العملة', 'Category': 'الفئة', 'Goal': 'الهدف', 'Type': 'النوع', 'Money from': 'مصدر المال', 'Goes to': 'يذهب إلى',
    'Tap anywhere to close': 'اضغط في أي مكان للإغلاق', 'Changes saved': 'تم حفظ التعديلات', 'Income added': 'تمت إضافة الدخل', 'Deleted': 'تم الحذف',
    'Old savings → owed to you': 'مدخرات قديمة ← دَين لك', 'From your pay → owed to you': 'من راتبك ← دَين لك', 'Paid with old savings · counts toward its goal': 'مدفوع من مدخرات قديمة · يُحسب ضمن هدفه',
    'Already in your savings → set aside for this goal': 'موجود في مدخراتك ← مخصص لهذا الهدف', 'Money you already had → savings': 'مال كان عندك ← المدخرات',
    'Enter an amount.': 'أدخل المبلغ.', 'Pick a valid date.': 'اختر تاريخاً صحيحاً.', 'Enter the MRU rate.': 'أدخل سعر الأوقية.', 'Enter who you lent to.': 'اكتب اسم من أقرضته.',
    // goals
    'New': 'جديد', 'New goal': 'هدف جديد', 'Edit goal': 'تعديل الهدف', 'Delete goal': 'حذف الهدف', 'Save goal': 'حفظ الهدف', 'Name': 'الاسم', 'Target': 'المبلغ المستهدف', 'Reach by (optional)': 'الوصول قبل (اختياري)', 'Color': 'اللون',
    'Make this a total of other goals (optional)': 'اجعله مجموع أهداف أخرى (اختياري)', 'This goal adds up': 'هذا الهدف يجمع', 'List': 'القائمة', 'Already used': 'تم استخدامه', 'Still needed': 'المتبقي للهدف',
    'Entries for this goal · tap one to change or delete it': 'عمليات هذا الهدف · اضغط على أي واحدة للتعديل أو الحذف', 'Nothing yet.': 'لا شيء بعد.', 'Business purchases': 'مشتريات المشروع',
    'Delete this goal? Its entries stay, just without a goal.': 'حذف هذا الهدف؟ تبقى عملياته لكن بدون هدف.', 'Delete this goal? Money saved stays in your balance.': 'حذف هذا الهدف؟ المال المدّخر يبقى في رصيدك.',
    'No goals yet': 'لا توجد أهداف بعد', 'Create one, like a wedding, a car or your business.': 'أنشئ هدفاً، مثل الزواج أو السيارة أو مشروعك.', 'Save about': 'ادّخر حوالي', 'Give the goal a name.': 'اكتب اسماً للهدف.',
    'Goal saved': 'تم حفظ الهدف', 'Goal deleted': 'تم حذف الهدف',
    // goal shopping list
    'Still to buy': 'باقي للشراء', 'Bought': 'تم شراؤه', 'Saved for it': 'المدّخر له', 'You have enough saved for the rest of the list.': 'عندك ما يكفي لباقي القائمة.',
    'Nothing on the list yet. Add the first thing below.': 'القائمة فارغة. أضف أول غرض بالأسفل.', 'Item, e.g. Ring': 'الغرض، مثلاً: الخاتم', '$ price': 'السعر $', 'MRU price': 'السعر بالأوقية', 'Add item': 'إضافة غرض',
    'Price paid': 'السعر المدفوع', 'Paid with': 'الدفع من', 'Savings': 'المدخرات', 'Mauritania': 'موريتانيا', 'Mark bought': 'تم الشراء', 'Mark not bought': 'لم يُشترَ', 'Write what you need to buy.': 'اكتب ما تريد شراءه.', 'Enter the price you paid.': 'أدخل السعر الذي دفعته.',
    // weeks
    'Sent home': 'مُرسل', 'No entries this week.': 'لا توجد عمليات هذا الأسبوع.',
    // more / settings
    'Mauritania wallets': 'محافظ موريتانيا', 'Nobody owes you': 'لا أحد مدين لك', 'Track what you buy for the business': 'تابع مشتريات مشروعك', 'Log what you make each day': 'سجّل دخلك كل يوم',
    'Money you have now': 'المال الذي عندك الآن', 'Spending money (Bank of America)': 'مال الصرف (Bank of America)', 'Spending money': 'مال الصرف', 'tap to set the real amount': 'اضغط لإدخال المبلغ الحقيقي',
    'Already saved when you started': 'مدّخر عند البداية', 'Mauritania savings': 'مدخرات موريتانيا', 'In MRU, already in your account there': 'بالأوقية، الموجود في حسابك هناك',
    'Fixed bills': 'الفواتير الثابتة', 'Add a fixed bill': 'أضف فاتورة ثابتة', 'Rent, van payment, phone…': 'الإيجار، قسط السيارة، الهاتف…',
    'Your name': 'اسمك', 'Weekly saving goal': 'هدف الادخار الأسبوعي', 'Shown on Home and Weeks': 'يظهر في الرئيسية والأسابيع', 'Payday': 'يوم الراتب', 'First day of each week': 'أول يوم في كل أسبوع',
    'MRU rate': 'سعر الأوقية', 'MRU for $1, starting rate': 'أوقية لكل دولار، السعر الافتراضي', 'Count money sent home as saving': 'احسب المُرسل لموريتانيا كادخار', 'For your weekly saving goal': 'ضمن هدف الادخار الأسبوعي',
    'Language': 'اللغة', 'English or Arabic': 'الإنجليزية أو العربية',
    'Your data': 'بياناتك', 'Download backup': 'تنزيل نسخة احتياطية', 'Keep a copy in iCloud or Google Drive': 'احتفظ بنسخة في iCloud أو Google Drive', 'Download spreadsheet': 'تنزيل جدول', 'All transactions as CSV': 'كل العمليات بصيغة CSV',
    'Restore a backup': 'استرجاع نسخة احتياطية', 'Replaces what’s here': 'تستبدل الموجود هنا', 'Start over from $0': 'ابدأ من 0$', 'Deletes all transactions and loans': 'يحذف كل العمليات والديون',
    'Start over from $0?': 'البدء من 0$؟', 'This deletes every transaction and loan. Goals and settings stay. Download a backup first if you might want them back.': 'هذا يحذف كل العمليات والديون. الأهداف والإعدادات تبقى. نزّل نسخة احتياطية أولاً إذا كنت قد تحتاجها.',
    'Type RESET': 'اكتب RESET', 'Delete everything': 'حذف كل شيء', 'Type RESET to confirm': 'اكتب RESET للتأكيد', 'Restore this backup?': 'استرجاع هذه النسخة؟', 'Restore': 'استرجاع',
    'Saved privately to your Claude account · phone, iPad and computer': 'محفوظ بشكل خاص في حسابك على Claude · الهاتف والآيباد والكمبيوتر',
    'Backup downloaded': 'تم تنزيل النسخة', 'Backup restored': 'تم استرجاع النسخة', 'Download cancelled': 'أُلغي التنزيل', 'Spreadsheet downloaded': 'تم تنزيل الجدول', 'Restoring…': 'جارٍ الاسترجاع…', 'Everything is back to $0': 'كل شيء عاد إلى 0$', 'Balance updated': 'تم تحديث الرصيد',
    // owed / loans
    'Lend money': 'أقرض مالاً', 'When you lend money, add it here so you don’t forget.': 'عندما تقرض مالاً، أضفه هنا حتى لا تنسى.',
    'Money owed to you counts in your savings. When it’s paid back, it goes back into your savings.': 'الديون التي لك تُحسب ضمن مدخراتك. وعند سدادها تعود إلى مدخراتك.',
    'Still owes': 'ما زال عليه', 'Paid back (MRU)': 'المسدَّد (أوقية)', 'Paid back (USD)': 'المسدَّد (دولار)', 'All of it': 'المبلغ كله', 'Record payment': 'تسجيل سداد', 'Payments': 'الدفعات',
    'I don’t expect it back': 'لا أنتظر استرجاعه', 'Delete this loan': 'حذف هذا الدَّين', 'Delete this loan?': 'حذف هذا الدَّين؟', 'Forgiven': 'مُسامَح', 'overdue': 'متأخر', 'Loan deleted': 'تم حذف الدَّين',
    'Enter the amount and date.': 'أدخل المبلغ والتاريخ.', 'Marked as forgiven': 'تم التسجيل كمُسامَح', 'Owed again': 'عاد كدَين',
    // wallets
    'Move money': 'تحويل مال', 'Move': 'تحويل', 'Fix balance': 'تصحيح الرصيد', 'Spend': 'صرف', 'History': 'السجل', 'tap to change or delete': 'اضغط للتعديل أو الحذف', 'Nothing yet': 'لا شيء بعد',
    'Came in this month': 'دخل هذا الشهر', 'Went out this month': 'خرج هذا الشهر', 'Lent from this wallet': 'أُقرض من هذه المحفظة', 'Tap a wallet to add, spend, move money or fix its balance.': 'اضغط على أي محفظة للإضافة أو الصرف أو التحويل أو تصحيح رصيدها.',
    'From': 'من', 'To': 'إلى', 'Amount (MRU)': 'المبلغ (أوقية)', 'Amount ($)': 'المبلغ ($)', 'optional': 'اختياري', 'Pick two different wallets.': 'اختر محفظتين مختلفتين.', 'Enter the amount.': 'أدخل المبلغ.', 'Enter the amount': 'أدخل المبلغ',
    'Between wallets': 'بين المحافظ', 'Money moved': 'تحويل', 'Balance set': 'ضبط الرصيد', 'correction': 'تصحيح', 'Set balance': 'ضبط الرصيد', 'Already right': 'الرصيد صحيح',
    'This adds one “balance set” entry for the difference. Nothing else changes, and you can delete it later.': 'يُضاف قيد واحد «ضبط الرصيد» بالفرق. لا يتغير شيء آخر، ويمكنك حذفه لاحقاً.',
    'Cash MRU': 'كاش', 'Cash': 'كاش', 'Sedad': 'Sedad', 'Bankily': 'Bankily', 'Masrvi': 'Masrvi', 'Click': 'Click', 'Bimbank': 'Bimbank',
    // business
    'Add purchase': 'إضافة شراء', 'Materials': 'مواد', 'Shipping': 'شحن', 'Fees & services': 'رسوم وخدمات', 'Search items, suppliers': 'ابحث في الأصناف والموردين', 'Search business': 'بحث في المشروع',
    'No business purchases yet': 'لا توجد مشتريات للمشروع بعد', 'Add tablets, tools, materials, shipping and fees, with photos.': 'أضف الأجهزة والأدوات والمواد والشحن والرسوم، مع الصور.',
    'Purchase': 'شراء', 'Business purchase': 'شراء للمشروع', 'Photos': 'الصور', 'Add photo': 'أضف صورة', 'Photo': 'صورة', 'What did you buy?': 'ماذا اشتريت؟', 'Kind': 'النوع',
    'Items on this invoice': 'أصناف هذه الفاتورة', 'No items yet. Add them one by one below, or just use quantity and price.': 'لا توجد أصناف. أضفها واحداً واحداً بالأسفل، أو استخدم الكمية والسعر فقط.',
    'Add an item': 'أضف صنفاً', 'Edit item': 'تعديل الصنف', 'Item name': 'اسم الصنف', 'Qty': 'الكمية', 'Price each': 'سعر الواحد', 'Quantity': 'الكمية', 'Cancel editing': 'إلغاء التعديل',
    'Supplier shipping': 'شحن المورّد', 'Payment fee': 'رسوم الدفع', 'Total': 'المجموع', 'Shipping to Mauritania (MRU)': 'الشحن لموريتانيا (أوقية)', 'Shipping rate (MRU per $1)': 'سعر الشحن (أوقية للدولار)',
    'Bought from': 'اشتُري من', 'Store / seller': 'المتجر / البائع', 'Invoice number': 'رقم الفاتورة', 'Invoice files (PDF or photo)': 'ملفات الفاتورة (PDF أو صورة)', 'Attach invoice': 'إرفاق فاتورة', 'Remove file': 'حذف الملف',
    'Delete this purchase': 'حذف هذا الشراء', 'Delete this and its photos?': 'حذف هذا مع صوره؟', 'old savings': 'مدخرات قديمة', '📄 invoice': '📄 فاتورة', 'Spent on the business': 'مصروف المشروع',
    'Write what you bought.': 'اكتب ما اشتريته.', 'Enter the price, or add items.': 'أدخل السعر أو أضف أصنافاً.', 'Write the item name.': 'اكتب اسم الصنف.', 'Invoice attached': 'تم إرفاق الفاتورة', 'Uploading photo…': 'جارٍ رفع الصورة…', 'Uploading…': 'جارٍ الرفع…',
    'Wait for the photos to finish uploading': 'انتظر حتى ينتهي رفع الصور', 'Landed cost sheet': 'ورقة التكلفة الكلية',
    // daily pay
    'Money on the way': 'مال في الطريق', 'Next payday': 'يوم الراتب القادم', 'You get': 'تستلم', 'Add yesterday': 'أضف دخل أمس', 'Add a day': 'أضف يوماً', 'Days worked': 'أيام العمل', 'Average day': 'متوسط اليوم', 'Best day': 'أفضل يوم',
    'Working now': 'أسبوع العمل الحالي', 'Payday — mark it': 'يوم الراتب — سجّله', 'Week total': 'مجموع الأسبوع', 'Car insurance': 'تأمين السيارة', '(same as last week)': '(مثل الأسبوع الماضي)', '· tap to add': '· اضغط للإضافة', '+ add': '+ أضف',
    'I got paid · report it': 'استلمت الراتب · سجّله', 'Undo “paid”': 'تراجع عن «مدفوع»', 'What did you make?': 'كم كسبت؟', 'Edit day': 'تعديل اليوم', 'Day you worked': 'يوم العمل', 'Add day': 'إضافة اليوم', 'Delete this day': 'حذف هذا اليوم',
    'Each Fri–Thu week is paid on the Friday two weeks after it ends. Days you log here don’t change your balance until you tap “I got paid”.': 'كل أسبوع (الجمعة–الخميس) يُدفع يوم الجمعة بعد أسبوعين من نهايته. الأيام التي تسجلها هنا لا تغيّر رصيدك حتى تضغط «استلمت الراتب».',
    'Amount that arrived ($)': 'المبلغ الذي وصل ($)', 'Save from this pay ($)': 'ادّخر من هذا الراتب ($)', 'Send to Mauritania ($)': 'أرسل لموريتانيا ($)', 'Left for spending': 'الباقي للصرف', 'Report this pay': 'تسجيل هذا الراتب',
    'Insurance for this week ($)': 'تأمين هذا الأسبوع ($)', 'Enter the amount that arrived.': 'أدخل المبلغ الذي وصل.', 'Saving and Sedad are more than the pay.': 'الادخار والإرسال أكثر من الراتب.', 'Pick the day you worked.': 'اختر يوم العمل.',
    'Enter what you made (0 if you were off).': 'أدخل ما كسبته (0 إذا كنت في إجازة).', 'Insurance saved': 'تم حفظ التأمين', 'Day deleted': 'تم حذف اليوم', 'Marked as not paid': 'سُجّل كغير مدفوع', 'Pay added as income': 'أُضيف الراتب كدخل', 'Pay reported': 'تم تسجيل الراتب',
    // bills
    'New fixed bill': 'فاتورة ثابتة جديدة', 'Edit bill': 'تعديل الفاتورة', 'Amount each month ($)': 'المبلغ كل شهر ($)', 'Due day of month': 'يوم الاستحقاق من الشهر', 'Save bill': 'حفظ الفاتورة', 'Delete this bill': 'حذف هذه الفاتورة',
    'e.g. Rent, Van payment': 'مثلاً: الإيجار، قسط السيارة', 'e.g. Wedding': 'مثلاً: الزواج', 'e.g. Samsung tablet': 'مثلاً: جهاز لوحي', 'e.g. Car wash supplies from Surainbow': 'مثلاً: مواد غسيل السيارات', 'Enter a name and an amount.': 'أدخل الاسم والمبلغ.', 'Bill saved': 'تم حفظ الفاتورة', 'Bill deleted': 'تم حذف الفاتورة',
    // misc
    'Mauritania · Sedad': 'موريتانيا · Sedad', 'Only the owner can change this.': 'المالك فقط يستطيع التعديل.', 'Couldn’t save. Check your connection and try again.': 'تعذّر الحفظ. تحقق من الاتصال وحاول مجدداً.',
    'owed to you': 'دَين لك', 'your pay': 'راتبك', 'Sent home': 'مُرسل', 'Savings': 'المدخرات', 'Moved': 'تحويل', 'Between accounts': 'بين الحسابات', 'From savings': 'من المدخرات', 'Taken from savings': 'مسحوب من المدخرات',
    'Search': 'بحث', 'Main': 'الرئيسية', 'Quick actions': 'إجراءات سريعة', 'Balance': 'الرصيد', 'yellow': 'أصفر', 'mint': 'نعناعي', 'blue': 'أزرق', 'violet': 'بنفسجي', 'coral': 'مرجاني'
  };

  function T(s) { return part(String(s)); }
  var R = [
    [/^Hello (.+)!$/, function (m) { return 'مرحباً ' + m[1]; }],
    [/^(\d+) days? worked$/, function (m) { return m[1] + ' أيام عمل'; }],
    [/^payday (.+)$/, function (m) { return 'يوم الراتب ' + m[1]; }],
    [/^(\d+) entr(?:y|ies)$/, function (m) { return m[1] + ' عملية'; }],
    [/^(\d+) of (\d+) bought$/, function (m) { return 'تم شراء ' + m[1] + ' من ' + m[2]; }],
    [/^(\d+) open$/, function (m) { return m[1] + ' مفتوحة'; }],
    [/^(\d+) overdue$/, function (m) { return m[1] + ' متأخرة'; }],
    [/^(\d+) items?$/, function (m) { return m[1] + ' صنف'; }],
    [/^(\d+) transfers?$/, function (m) { return m[1] + ' تحويل'; }],
    [/^(\d+)% of (.+)$/, function (m) { return m[1] + '% من ' + m[2]; }],
    [/^Balance set to (.+?)(?: \((.+)\))?$/, function (m) { return 'ضبط الرصيد إلى ' + m[1] + (m[2] ? ' (' + m[2] + ')' : ''); }],
    [/^(.+) goal: (.+) of (.+) \((\d+)%\)$/, function (m) { return 'هدف ' + m[1] + ': ' + m[2] + ' من ' + m[3] + ' (' + m[4] + '%)'; }],
    [/^(≈ )?(\u200E?[$−\d][^ ]*(?: أوقية)?) of (\u200E?[$\d].*)$/, function (m) { return (m[1] || '') + m[2] + ' من ' + m[3]; }],
    [/^of (.+)$/, function (m) { return 'من ' + m[1]; }],
    [/^by (.+)$/, function (m) { return 'قبل ' + m[1]; }],
    [/^(.+) short$/, function (m) { return 'ناقص ' + m[1]; }],
    [/^(.+) above$/, function (m) { return 'زيادة ' + m[1]; }],
    [/^(.+) left over$/, function (m) { return 'الباقي ' + m[1]; }],
    [/^(.+) on the way$/, function (m) { return m[1] + ' في الطريق'; }],
    [/^(.+) spent$/, function (m) { return 'صُرف ' + m[1]; }],
    [/^Save (\$.+|.+MRU|.+أوقية)$/, function (m) { return 'حفظ ' + m[1]; }],
    [/^(.+) spent$/, function (m) { return 'صُرف ' + m[1]; }],
    [/^(.+) still to buy$/, function (m) { return 'باقي للشراء ' + m[1]; }],
    [/^(.+) still to pay$/, function (m) { return 'باقي للدفع ' + m[1]; }],
    [/^(.+) to go$/, function (m) { return 'باقي ' + m[1]; }],
    [/^(.+) saved$/, function (m) { return 'ادُّخر ' + m[1]; }],
    [/^(.+) to Mauritania$/, function (m) { return m[1] + ' لموريتانيا'; }],
    [/^due on day (\d+)$/, function (m) { return 'تستحق يوم ' + m[1]; }],
    [/^Due (.+)$/, function (m) { return 'تستحق ' + m[1]; }],
    [/^Was due (.+)$/, function (m) { return 'كانت مستحقة ' + m[1]; }],
    [/^Paid back by (.+)$/, function (m) { return 'سدّد ' + m[1]; }],
    [/^paid back (.+)$/, function (m) { return 'سُدّد ' + m[1]; }],
    [/^Paid (.+)$/, function (m) { return 'دُفعت ' + m[1]; }],
    [/^Bought (.+)\?$/, function (m) { return 'اشتريت ' + m[1] + '؟'; }],
    [/^Bought (.+)$/, function (m) { return 'اشتُري ' + m[1]; }],
    [/^(.+) bought ✓$/, function (m) { return 'تم شراء ' + m[1] + ' ✓'; }],
    [/^(.+)\/week$/, function (m) { return m[1] + '/أسبوع'; }],
    [/^Balance (.+)$/, function (m) { return 'الرصيد ' + m[1]; }],
    [/^In savings (.+)$/, function (m) { return 'في المدخرات ' + m[1]; }],
    [/^Confirm (.+)$/, function (m) { return 'تأكيد ' + m[1]; }],
    [/^Saving goal (.+) a week$/, function (m) { return 'هدف الادخار ' + m[1] + ' في الأسبوع'; }],
    [/^(.+) so far$/, function (m) { return m[1] + ' حتى الآن'; }],
    [/^Everything together ≈ (.+)$/, function (m) { return 'المجموع الكلي ≈ ' + m[1]; }],
    [/^(.+) there now$/, function (m) { return 'الموجود الآن ' + m[1]; }],
    [/^(.+): real amount$/, function (m) { return T(m[1]) + ': المبلغ الحقيقي'; }],
    [/^The app shows (.+)$/, function (m) { return 'التطبيق يُظهر ' + m[1]; }],
    [/^≈ (.+) at ([\d.]+) (?:MRU|أوقية) per \$1$/, function (m) { return '≈ ' + m[1] + ' بسعر ' + m[2] + ' أوقية للدولار'; }],
    [/^What you really have now \((.+)\)$/, function (m) { return 'ما عندك فعلاً الآن (' + T(m[1]) + ')'; }],
    [/^(.+) list$/, function (m) { return 'قائمة ' + m[1]; }],
    [/^You need (.+) more to buy the rest\.$/, function (m) { return 'تحتاج ' + m[1] + ' إضافية لشراء الباقي.'; }],
    [/^Lent (.+) on (.+)$/, function (m) { return 'أقرضت ' + m[1] + ' بتاريخ ' + m[2]; }],
    [/^Lent to (.+)$/, function (m) { return 'أُقرض إلى ' + m[1]; }],
    [/^Sent to (.+)$/, function (m) { return 'أُرسل إلى ' + m[1]; }],
    [/^Saved to (.+)$/, function (m) { return 'ادُّخر في ' + m[1]; }],
    [/^Moved to (.+)$/, function (m) { return 'نُقل إلى ' + m[1]; }],
    [/^See all (\d+)$/, function (m) { return 'عرض الكل (' + m[1] + ')'; }],
    [/^Last: (.+)$/, function (m) { return 'آخر مرة: ' + m[1]; }],
    [/^Days (.+) − insurance (.+) = (.+)$/, function (m) { return 'الأيام ' + m[1] + ' − التأمين ' + m[2] + ' = ' + m[3]; }],
    [/^Pay for (.+)$/, function (m) { return 'راتب ' + m[1]; }],
    [/^wallet gets (.+)$/, function (m) { return 'يصل للمحفظة ' + m[1]; }],
    [/^in (\d+) days$/, function (m) { return 'بعد ' + m[1] + ' يوم'; }],
    [/^a week to reach it by (.+)\.$/, function (m) { return 'في الأسبوع لتصل قبل ' + m[1] + '.'; }],
    [/^Payday weeks run (.+) to (.+)$/, function (m) { return 'أسبوع الراتب من ' + m[1] + ' إلى ' + m[2]; }],
    [/^Items (.+)$/, function (m) { return 'الأصناف ' + m[1]; }],
    [/^supplier shipping (.+)$/, function (m) { return 'شحن المورّد ' + m[1]; }],
    [/^fee (.+)$/, function (m) { return 'الرسوم ' + m[1]; }],
    [/^shipping to Mauritania (.+)$/, function (m) { return 'الشحن لموريتانيا ' + m[1]; }],
    [/^(.+) added to business$/, function (m) { return 'أُضيف ' + m[1] + ' للمشروع'; }],
    [/^(.+) set to (.+)$/, function (m) { return 'تم ضبط ' + T(m[1]) + ' إلى ' + m[2]; }],
    [/^(.+): (.+) saved$/, function (m) { return m[1] + ': حُفظ ' + m[2]; }],
    [/^Edit (.+)$/, function (m) { return 'تعديل ' + m[1]; }],
    [/^Remove (.+)$/, function (m) { return 'حذف ' + m[1]; }],
    [/^(From|from|Into|To|In) (.+)$/, function (m) { return ({ From: 'من ', from: 'من ', Into: 'إلى ', To: 'إلى ', In: 'في ' })[m[1]] + T(m[2]); }],
    [/^(.+) → (.+)$/, function (m) { return T(m[1]) + ' ← ' + T(m[2]); }]
  ];

  var cache = Object.create(null);
  function part(p) {
    if (D[p] !== undefined) return D[p];
    if (p.indexOf(' + ') > 0 && /^Items /.test(p)) return p.split(' + ').map(part).join(' + ');
    for (var i = 0; i < R.length; i++) { var m = R[i][0].exec(p); if (m) return R[i][1](m); }
    return p.indexOf(' MRU') >= 0 ? p.replace(/ MRU/g, ' أوقية') : p;
  }
  function tr(s) {
    if (lang !== 'ar' || !s) return s;
    var c = cache[s]; if (c !== undefined) return c;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2], out;
    if (!core || !/[A-Za-z]/.test(core)) out = s;
    else out = m[1] + (D[core] !== undefined ? D[core] : core.split(' · ').map(part).join(' · ')) + m[3];
    cache[s] = out; return out;
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  function node(n) {
    if (n.nodeType === 3) { var p = n.parentNode; if (p && !SKIP[p.nodeName] && !(p.closest && p.closest('[data-notr]'))) { var v = n.nodeValue, t = tr(v); if (t !== v) n.nodeValue = t; } return; }
    if (n.nodeType !== 1 || SKIP[n.nodeName]) return;
    attrs(n);
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), x;
    while ((x = w.nextNode())) { if (x.nodeType === 3) node(x); else attrs(x); }
  }
  function attrs(el) {
    if (!el.getAttribute) return;
    var a = el.getAttribute('placeholder'); if (a) { var t = tr(a); if (t !== a) el.setAttribute('placeholder', t); }
    a = el.getAttribute('aria-label'); if (a) { t = tr(a); if (t !== a) el.setAttribute('aria-label', t); }
  }
  function start() {
    if (lang !== 'ar') return;
    document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl';
    node(document.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var m = ms[i];
        if (m.type === 'characterData') node(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) node(m.addedNodes[j]); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.MCLang = {
    lang: lang, tr: tr, start: start,
    MON: lang === 'ar' ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] : null,
    DAYS: lang === 'ar' ? ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] : null
  };
})();
