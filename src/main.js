import './style.css';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const app = document.getElementById('app');
const supportedLanguages = ['ru', 'uz', 'en'];
const language = localStorage.getItem('chiroy-language');

const state = {
  csrfToken: '',
  bootstrap: null,
  dashboard: null,
  salonDetails: new Map(),
  masterDetails: new Map(),
  message: null,
  language: supportedLanguages.includes(language) ? language : 'uz',
};

const translations = {
  en: {},
  ru: {
    'Home': 'Главная', 'Salons': 'Салоны', 'Masters': 'Мастера', 'Dashboard': 'Кабинет',
    'Logout': 'Выйти', 'Login': 'Войти', 'Register': 'Регистрация', 'Create account': 'Создать аккаунт',
    'Beauty booking made simple': 'Запись на процедуры — просто', 'Find your favorite salon and book the perfect master in one place.': 'Найдите любимый салон и запишитесь к мастеру в одном месте.',
    'Browse salons, explore masters, compare services, and book appointments with a soft, elegant interface designed to match the existing project.': 'Выбирайте салоны и мастеров, сравнивайте услуги и записывайтесь онлайн — легко и удобно.',
    'Explore salons': 'Найти салон', 'Meet the masters': 'Наши мастера', 'Quick stats': 'Коротко о нас',
    'Salons listed': 'Салонов', 'Top masters': 'Мастеров', 'Services': 'Услуги',
    'Search salons, masters, or services': 'Поиск салона, мастера или услуги', 'Filter by service name': 'Фильтр по услуге',
    'Search': 'Найти', 'Browse the most beautiful spaces in the city.': 'Выбирайте лучшие салоны Ташкента.',
    'View all salons': 'Все салоны', 'Featured masters': 'Популярные мастера', 'Top-rated professionals with polished portfolios.': 'Опытные специалисты с отличными отзывами.',
    'No salons found.': 'Салоны не найдены.', 'No masters yet.': 'Мастера пока не добавлены.',
    'services': 'услуг', 'masters': 'мастеров', 'Open salon': 'Открыть салон', 'View profile': 'Профиль',
    'Book now': 'Записаться', 'Book': 'Записаться', 'All salons': 'Все салоны', 'Choose a salon': 'Выберите салон',
    'No salons available.': 'Салоны пока недоступны.', 'Meet the team': 'Наша команда', 'No masters available.': 'Мастера пока недоступны.',
    'Salon detail': 'О салоне', 'Browse masters': 'Выбрать мастера', 'Masters in this salon': 'Мастера салона',
    'Profile': 'Профиль', 'Salon photos': 'Фото салона', 'No salon photos uploaded yet.': 'Фотографии пока не добавлены.',
    'No masters assigned to this salon yet.': 'В салоне пока нет мастеров.', 'No services listed for this salon.': 'Услуги пока не добавлены.',
    'Master profile': 'Профиль мастера', 'Book this master': 'Записаться к мастеру', 'View salon': 'О салоне',
    'Services offered': 'Услуги мастера', 'No services found.': 'Услуги не найдены.', 'Portfolio': 'Портфолио',
    'No portfolio photos uploaded yet.': 'Фотографии портфолио пока не добавлены.', 'Reviews': 'Отзывы', 'No reviews yet.': 'Отзывов пока нет.',
    'Master dashboard': 'Кабинет мастера', 'Pending bookings': 'Новые записи', 'Accepted and completed bookings': 'Подтверждённые и завершённые записи',
    'No pending bookings.': 'Новых записей нет.', 'No accepted or completed bookings.': 'Подтверждённых записей нет.',
    'Your master profile is not assigned yet. Ask an admin to attach your account to a salon and specialty.': 'Профиль мастера ещё не настроен. Обратитесь к администратору.',
    'Salon owner dashboard': 'Кабинет салона', 'Everything below is limited to your own salon only.': 'Здесь показана информация только о вашем салоне.',
    'Salon photos': 'Фото салона', 'No salon photos yet.': 'Фотографии салона пока не добавлены.', 'No services added yet.': 'Услуги пока не добавлены.',
    'No masters assigned yet.': 'Мастера пока не добавлены.', 'Bookings for your salon': 'Записи в ваш салон',
    'No bookings found for your salon.': 'Записей пока нет.', 'No salon is attached to your account yet.': 'К аккаунту пока не привязан салон.',
    'My bookings': 'Мои записи', 'You have no bookings yet.': 'У вас пока нет записей.', 'Admin overview': 'Панель администратора',
    'Admin features': 'Управление платформой', 'Manage salons, masters, services, bookings, reviews, and photos. You can also open the Django admin panel for full control.': 'Управляйте салонами, мастерами, услугами, записями, отзывами и фотографиями через панель администратора Django.',
    'Open Django admin': 'Открыть админ-панель', 'No bookings yet.': 'Записей пока нет.', 'Latest reviews': 'Последние отзывы',
    'welcome back': 'с возвращением', 'Your role is': 'Ваша роль:', 'Bookings': 'Записи', 'Master': 'Мастер', 'Salon owner': 'Владелец салона', 'Client': 'Клиент',
    'pending': 'ожидает', 'accepted': 'подтверждена', 'rejected': 'отклонена', 'completed': 'завершена', 'cancelled': 'отменена',
    'Accept': 'Подтвердить', 'Reject': 'Отклонить', 'Mark completed': 'Завершить', 'Completed': 'Завершена',
    'Leave review': 'Оставить отзыв', 'Review submitted': 'Отзыв отправлен', 'Book appointment': 'Запись на услугу',
    'Choose a service': 'Выберите услугу', 'Booking time': 'Дата и время', 'Notes': 'Комментарий',
    'Optional notes for the master': 'Комментарий мастеру (необязательно)', 'Confirm booking': 'Подтвердить запись',
    'Back to profile': 'Вернуться в профиль', 'Share feedback': 'Поделитесь впечатлениями', 'Review your booking': 'Оставить отзыв',
    'Rating': 'Оценка', 'Choose rating': 'Выберите оценку', 'Comment': 'Комментарий', 'Share your experience': 'Расскажите о впечатлениях',
    'Submit review': 'Отправить отзыв', 'Back to dashboard': 'В кабинет', 'Welcome back': 'С возвращением',
    'Email': 'Электронная почта', 'Email address': 'Адрес электронной почты', 'Password': 'Пароль', 'Create your account': 'Создать аккаунт',
    'Name': 'Имя', 'Full name': 'Полное имя', 'Account type': 'Тип аккаунта', 'Confirm password': 'Подтвердите пароль',
    'Join Chiroy.uz': 'Присоединяйтесь к Chiroy.uz', 'Salon owner details': 'Информация о салоне', 'Salon name': 'Название салона',
    'Address': 'Адрес', 'Description': 'Описание', 'Salon description': 'Описание салона', 'Salon photos': 'Фото салона',
    'Upload multiple photos for your salon.': 'Загрузите несколько фотографий салона.', 'Master profile details': 'Информация о мастере',
    'Salon': 'Салон', 'Choose a salon': 'Выберите салон', 'Specialty': 'Специализация', 'Bio': 'О себе',
    'Short bio': 'Коротко о себе', 'Portfolio photos': 'Фото портфолио', 'Upload multiple portfolio photos.': 'Загрузите фотографии портфолио.',
    'Login instead': 'Уже есть аккаунт? Войти', 'Find a time': 'Выберите время', 'Available times': 'Свободное время',
    'No available times for this date. Try another day.': 'На эту дату нет свободного времени. Выберите другой день.',
    'Select a date and service to see available times.': 'Выберите услугу и дату, чтобы увидеть свободное время.',
    'Cancel booking': 'Отменить запись', 'Reschedule': 'Перенести запись', 'Review not available.': 'Отзыв недоступен.',
    'Profile': 'Профиль', 'Open navigation': 'Открыть меню', 'Language': 'Язык',
    'Choose date': 'Выберите дату', 'Save new time': 'Сохранить время', 'Booking request sent': 'Запрос на запись отправлен',
    'The booking service is temporarily unavailable. Please try again shortly.': 'Сервис записи временно недоступен. Попробуйте позже.',
    'Could not reach the booking service. Check that the backend is running, VITE_API_BASE_URL is correct, and CORS_ALLOWED_ORIGINS includes this frontend origin.': 'Не удалось подключиться к сервису записи. Проверьте, что backend запущен, VITE_API_BASE_URL указан верно, а CORS_ALLOWED_ORIGINS содержит адрес сайта.',
    'CSRF verification failed. Refresh the page and check the frontend origin configuration.': 'Ошибка проверки CSRF. Обновите страницу и проверьте настройки адреса frontend.',
    'Could not initialize a CSRF token. Check the backend CORS and cookie settings.': 'Не удалось получить CSRF-токен. Проверьте CORS и настройки cookies на backend.',
    'Registration failed.': 'Не удалось зарегистрироваться.',
    'Registration could not be completed.': 'Не удалось завершить регистрацию.',
    'Passwords do not match.': 'Пароли не совпадают.',
    'A user with this email already exists.': 'Пользователь с таким email уже существует.',
    'This field is required.': 'Это поле обязательно.',
    'Enter a valid email address.': 'Введите корректный адрес электронной почты.',
    'This field is required for salon owner registration.': 'Это поле обязательно для регистрации владельца салона.',
    'Choose a salon to attach your master profile to.': 'Выберите салон для профиля мастера.',
    'Specialty is required for master registration.': 'Укажите специализацию мастера.',
    'Choose a valid master.': 'Выберите корректного мастера.',
    'You are not registered. Please register to book.': 'Войдите или зарегистрируйтесь, чтобы записаться.',
    'Only clients can create bookings.': 'Создавать записи могут только клиенты.',
    'email': 'Email', 'name': 'Имя', 'password1': 'Пароль', 'password2': 'Подтверждение пароля',
    'role': 'Тип аккаунта', 'salon_name': 'Название салона', 'salon_address': 'Адрес салона',
    'salon_district': 'Район салона', 'salon_description': 'Описание салона', 'salon': 'Салон',
    'specialty': 'Специализация', 'master_id': 'Мастер', 'service': 'Услуга',
    'booking_time': 'Дата и время', 'notes': 'Комментарий',
    'That time is unavailable.': 'Это время недоступно.', 'Choose a valid date and time.': 'Выберите корректные дату и время.',
    'Booking could not be created.': 'Не удалось создать запись.', 'Invalid login details.': 'Неверные данные для входа.',
    'Authentication required.': 'Требуется войти в аккаунт.', 'This booking already has a review.': 'Для этой записи отзыв уже оставлен.',
    'Booking requires a client account.': 'Для записи нужен аккаунт клиента.',
    'This account cannot create bookings. Sign in with a client account.': 'Этот аккаунт не может создавать записи. Войдите в аккаунт клиента.',
    'Sign in or create a client account to book.': 'Войдите или создайте аккаунт клиента, чтобы записаться.',
    'min': 'мин.',
    'Try again': 'Повторить', 'We could not load the booking service': 'Не удалось загрузить сервис записи',
    'Loading Chiroy.uz…': 'Загрузка Chiroy.uz…', 'Loading available times…': 'Загружаем свободное время…',
    'Select a date and service to see available times.': 'Выберите услугу и дату, чтобы увидеть свободное время.',
    'No available times for this date. Try another day.': 'На эту дату нет свободного времени. Выберите другой день.',
    'Reschedule': 'Перенести запись', 'Save new time': 'Сохранить время', 'Booking rescheduled.': 'Запись перенесена.',
    'Select an available time before continuing.': 'Сначала выберите свободное время.',
    'Toggle navigation': 'Открыть меню', 'Search by name, address, or specialty': 'Поиск по названию, адресу или специализации',
    'Chiroy.uz - beauty salon and master booking platform.': 'Chiroy.uz — платформа для записи в салоны красоты.',
    'Book with ': 'Запись к мастеру ', ' services': ' услуг', ' masters': ' мастеров', ' reviews': ' отзывов',
    ' min': ' мин.', 'Photo': 'Фото',
    'Booking updated.': 'Статус записи обновлён.', 'Saved successfully.': 'Успешно сохранено.',
    'Registration failed.': 'Не удалось зарегистрироваться.', 'Review could not be saved.': 'Не удалось сохранить отзыв.',
    'Only completed bookings can be reviewed.': 'Оставить отзыв можно только после завершённой записи.',
    'District': 'Район', 'All districts': 'Все районы', 'Schedule': 'Расписание', 'Working hours': 'Часы работы',
    'Available': 'Свободно', 'Booked': 'Занято', 'Unavailable': 'Недоступно', 'No schedule available.': 'Расписание недоступно.',
    'Choose date': 'Выберите дату', 'Select a service to view schedule.': 'Выберите услугу, чтобы посмотреть расписание.',
    'Date': 'Дата', 'Service': 'Услуга', 'Tashkent district': 'Район Ташкента', 'Loading schedule…': 'Загружаем расписание…',
    'Closed': 'Закрыто',
  },
  uz: {
    'Home': 'Bosh sahifa', 'Salons': 'Salonlar', 'Masters': 'Masterlar', 'Dashboard': 'Kabinet',
    'Logout': 'Chiqish', 'Login': 'Kirish', 'Register': 'Ro‘yxatdan o‘tish', 'Create account': 'Hisob yaratish',
    'Beauty booking made simple': 'Go‘zallik xizmatlariga yozilish oson', 'Find your favorite salon and book the perfect master in one place.': 'Sevimli saloningizni toping va kerakli Masterga bir joyda yoziling.',
    'Browse salons, explore masters, compare services, and book appointments with a soft, elegant interface designed to match the existing project.': 'Salon va Masterlarni ko‘ring, xizmatlarni solishtiring va qulay tarzda onlayn yoziling.',
    'Explore salons': 'Salonlarni ko‘rish', 'Meet the masters': 'Masterlar bilan tanishing', 'Quick stats': 'Qisqacha',
    'Salons listed': 'Salonlar', 'Top masters': 'Masterlar', 'Services': 'Xizmatlar',
    'Search salons, masters, or services': 'Salon, Master yoki xizmatni qidiring', 'Filter by service name': 'Xizmat bo‘yicha saralash',
    'Search': 'Qidirish', 'Browse the most beautiful spaces in the city.': 'Toshkentdagi go‘zal salonlarni kashf eting.',
    'View all salons': 'Barcha salonlar',     'Featured masters': 'Tavsiya etilgan Masterlar', 'Top-rated professionals with polished portfolios.': 'Yuqori baholangan mutaxassislar va ularning ishlari.',
    'No salons found.': 'Salonlar topilmadi.', 'No masters yet.': 'Hozircha Masterlar yo‘q.',
    'services': 'xizmat', 'masters': 'Masterlar', 'Open salon': 'Salonni ochish', 'View profile': 'Profilni ko‘rish',
    'Book now': 'Yozilish', 'Book': 'Yozilish', 'All salons': 'Barcha salonlar', 'Choose a salon': 'Salon tanlang',
    'No salons available.': 'Hozircha salonlar mavjud emas.', 'Meet the team': 'Jamoamiz', 'No masters available.': 'Hozircha Masterlar mavjud emas.',
    'Salon detail': 'Salon haqida', 'Browse masters': 'Masterlarni ko‘rish', 'Masters in this salon': 'Salon Masterlari',
    'Profile': 'Profil', 'Salon photos': 'Salon rasmlari', 'No salon photos uploaded yet.': 'Hozircha salon rasmlari yo‘q.',
    'No masters assigned to this salon yet.': 'Salonda hozircha Masterlar yo‘q.', 'No services listed for this salon.': 'Xizmatlar hali qo‘shilmagan.',
    'Master profile': 'Master profili', 'Book this master': 'Masterga yozilish', 'View salon': 'Salonni ko‘rish',
    'Services offered': 'Xizmatlar', 'No services found.': 'Xizmatlar topilmadi.', 'Portfolio': 'Portfolio',
    'No portfolio photos uploaded yet.': 'Portfolio rasmlari hali yuklanmagan.', 'Reviews': 'Sharhlar', 'No reviews yet.': 'Hozircha sharhlar yo‘q.',
    'Master dashboard': 'Master kabineti', 'Pending bookings': 'Kutilayotgan Bookinglar', 'Accepted and completed bookings': 'Tasdiqlangan va yakunlangan Bookinglar',
    'No pending bookings.': 'Yangi yozuvlar yo‘q.', 'No accepted or completed bookings.': 'Tasdiqlangan yozuvlar yo‘q.',
    'Your master profile is not assigned yet. Ask an admin to attach your account to a salon and specialty.': 'Master profilingiz hali sozlanmagan. Administratorga murojaat qiling.',
    'Salon owner dashboard': 'Salon egasi kabineti', 'Everything below is limited to your own salon only.': 'Bu yerda faqat saloningiz ma’lumotlari ko‘rsatiladi.',
    'No salon photos yet.': 'Salon rasmlari hali yo‘q.', 'No services added yet.': 'Xizmatlar hali qo‘shilmagan.',
    'No masters assigned yet.': 'Masterlar hali biriktirilmagan.', 'Bookings for your salon': 'Saloningizdagi Bookinglar',
    'No bookings found for your salon.': 'Hozircha Bookinglar yo‘q.', 'No salon is attached to your account yet.': 'Hisobingizga salon biriktirilmagan.',
    'My bookings': 'Mening Bookinglarim', 'You have no bookings yet.': 'Hozircha Bookinglaringiz yo‘q.', 'Admin overview': 'Administrator paneli',
    'Admin features': 'Platformani boshqarish', 'Manage salons, masters, services, bookings, reviews, and photos. You can also open the Django admin panel for full control.': 'Salonlar, Masterlar, xizmatlar, Bookinglar, sharhlar va rasmlarni Django boshqaruv panelida boshqaring.',
    'Open Django admin': 'Boshqaruv panelini ochish', 'No bookings yet.': 'Hozircha Bookinglar yo‘q.', 'Latest reviews': 'So‘nggi sharhlar',
    'welcome back': 'yana xush kelibsiz', 'Your role is': 'Hisob turi:', 'Bookings': 'Bookinglar', 'Master': 'Master', 'Salon owner': 'Salon egasi', 'Client': 'Mijoz',
    'pending': 'kutilmoqda', 'accepted': 'tasdiqlangan', 'rejected': 'rad etilgan', 'completed': 'yakunlangan', 'cancelled': 'bekor qilingan',
    'Accept': 'Tasdiqlash', 'Reject': 'Rad etish', 'Mark completed': 'Yakunlash', 'Completed': 'Yakunlangan',
    'Leave review': 'Sharh qoldirish', 'Review submitted': 'Sharh yuborildi', 'Book appointment': 'Xizmatga yozilish',
    'Choose a service': 'Xizmatni tanlang', 'Booking time': 'Sana va vaqt', 'Notes': 'Izoh',
    'Optional notes for the master': 'Masterga izoh (ixtiyoriy)', 'Confirm booking': 'Bookingni tasdiqlash',
    'Back to profile': 'Profilga qaytish', 'Share feedback': 'Fikringizni ulashing', 'Review your booking': 'Bookingga sharh qoldiring',
    'Rating': 'Baho', 'Choose rating': 'Bahoni tanlang', 'Comment': 'Izoh', 'Share your experience': 'Taassurotingizni yozing',
    'Submit review': 'Sharhni yuborish', 'Back to dashboard': 'Kabinetga qaytish', 'Welcome back': 'Xush kelibsiz',
    'Email': 'Elektron pochta', 'Email address': 'Elektron pochta manzili', 'Password': 'Parol', 'Create your account': 'Hisob yarating',
    'Name': 'Ism', 'Full name': 'To‘liq ism', 'Account type': 'Hisob turi', 'Confirm password': 'Parolni tasdiqlang',
    'Join Chiroy.uz': 'Chiroy.uz ga qo‘shiling', 'Salon owner details': 'Salon ma’lumotlari', 'Salon name': 'Salon nomi',
    'Address': 'Manzil', 'Description': 'Tavsif', 'Salon description': 'Salon tavsifi', 'Upload multiple photos for your salon.': 'Salon uchun bir nechta rasm yuklang.',
    'Master profile details': 'Master profili ma’lumotlari', 'Salon': 'Salon', 'Specialty': 'Mutaxassislik', 'Bio': 'O‘zingiz haqingizda',
    'Short bio': 'Qisqacha ma’lumot', 'Portfolio photos': 'Portfolio rasmlari', 'Upload multiple portfolio photos.': 'Portfolio uchun bir nechta rasm yuklang.',
    'Login instead': 'Hisobingiz bormi? Kiring', 'Find a time': 'Vaqtni tanlang', 'Available times': 'Bo‘sh vaqtlar',
    'No available times for this date. Try another day.': 'Bu sanada bo‘sh Slot yo‘q. Boshqa kunni tanlang.',
    'Select a date and service to see available times.': 'Bo‘sh Slotlarni ko‘rish uchun xizmat va sanani tanlang.',
    'Cancel booking': 'Bookingni bekor qilish', 'Reschedule': 'Vaqtni o‘zgartirish', 'Review not available.': 'Sharh mavjud emas.',
    'Open navigation': 'Menyuni ochish', 'Language': 'Til',
    'Choose date': 'Sanani tanlang', 'Save new time': 'Yangi vaqtni saqlash', 'Booking request sent': 'Booking so‘rovi yuborildi',
    'The booking service is temporarily unavailable. Please try again shortly.': 'Booking xizmati vaqtincha ishlamayapti. Birozdan so‘ng urinib ko‘ring.',
    'Could not reach the booking service. Check that the backend is running, VITE_API_BASE_URL is correct, and CORS_ALLOWED_ORIGINS includes this frontend origin.': 'Booking xizmatiga ulanib bo‘lmadi. Backend ishlayotganini, VITE_API_BASE_URL to‘g‘riligini va CORS_ALLOWED_ORIGINS sayt manzilini o‘z ichiga olganini tekshiring.',
    'CSRF verification failed. Refresh the page and check the frontend origin configuration.': 'CSRF tekshiruvi bajarilmadi. Sahifani yangilang va frontend manzili sozlamalarini tekshiring.',
    'Could not initialize a CSRF token. Check the backend CORS and cookie settings.': 'CSRF tokenini olib bo‘lmadi. Backenddagi CORS va cookie sozlamalarini tekshiring.',
    'Registration failed.': 'Ro‘yxatdan o‘tib bo‘lmadi.',
    'Registration could not be completed.': 'Ro‘yxatdan o‘tishni yakunlab bo‘lmadi.',
    'Passwords do not match.': 'Parollar mos kelmadi.',
    'A user with this email already exists.': 'Bu email bilan hisob allaqachon mavjud.',
    'This field is required.': 'Bu maydonni to‘ldirish shart.',
    'Enter a valid email address.': 'To‘g‘ri email manzilini kiriting.',
    'This field is required for salon owner registration.': 'Salon egasi sifatida ro‘yxatdan o‘tish uchun bu maydon shart.',
    'Choose a salon to attach your master profile to.': 'Master profilingiz uchun salonni tanlang.',
    'Specialty is required for master registration.': 'Master sifatida ro‘yxatdan o‘tish uchun mutaxassislikni kiriting.',
    'Choose a valid master.': 'To‘g‘ri Masterni tanlang.',
    'You are not registered. Please register to book.': 'Booking uchun hisobga kiring yoki ro‘yxatdan o‘ting.',
    'Only clients can create bookings.': 'Booking yaratish faqat mijozlar uchun mavjud.',
    'email': 'Email', 'name': 'Ism', 'password1': 'Parol', 'password2': 'Parol tasdig‘i',
    'role': 'Hisob turi', 'salon_name': 'Salon nomi', 'salon_address': 'Salon manzili',
    'salon_district': 'Salon tumani', 'salon_description': 'Salon tavsifi', 'salon': 'Salon',
    'specialty': 'Mutaxassislik', 'master_id': 'Master', 'service': 'Xizmat',
    'booking_time': 'Sana va vaqt', 'notes': 'Izoh',
    'That time is unavailable.': 'Bu vaqt bo‘sh emas.', 'Choose a valid date and time.': 'To‘g‘ri sana va vaqtni tanlang.',
    'Booking could not be created.': 'Booking yaratilmadi.', 'Invalid login details.': 'Kirish ma’lumotlari noto‘g‘ri.',
    'Authentication required.': 'Hisobga kiring.', 'This booking already has a review.': 'Bu yozuv uchun sharh qoldirilgan.',
    'Booking requires a client account.': 'Booking uchun mijoz hisobi kerak.',
    'This account cannot create bookings. Sign in with a client account.': 'Bu hisob Booking yarata olmaydi. Mijoz hisobiga kiring.',
    'Sign in or create a client account to book.': 'Booking uchun mijoz hisobiga kiring yoki uni yarating.',
    'min': 'daq.',
    'Try again': 'Qayta urinish', 'We could not load the booking service': 'Yozilish xizmatini yuklab bo‘lmadi',
    'Loading Chiroy.uz…': 'Chiroy.uz yuklanmoqda…', 'Loading available times…': 'Bo‘sh vaqtlar yuklanmoqda…',
    'Reschedule': 'Vaqtni o‘zgartirish', 'Booking rescheduled.': 'Booking vaqti o‘zgartirildi.',
    'Select an available time before continuing.': 'Davom etishdan oldin bo‘sh vaqtni tanlang.',
    'Toggle navigation': 'Menyuni ochish', 'Search by name, address, or specialty': 'Nom, manzil yoki mutaxassislik bo‘yicha qidirish',
    'Chiroy.uz - beauty salon and master booking platform.': 'Chiroy.uz — go‘zallik salonlariga yozilish platformasi.',
    'Book with ': 'Masterga yozilish: ', ' services': ' ta xizmat', ' masters': ' ta Master', ' reviews': ' ta sharh',
    ' min': ' daq.', 'Photo': 'Rasm',
    'Booking updated.': 'Booking holati yangilandi.', 'Saved successfully.': 'Muvaffaqiyatli saqlandi.',
    'Registration failed.': 'Ro‘yxatdan o‘tib bo‘lmadi.', 'Review could not be saved.': 'Sharhni saqlab bo‘lmadi.',
    'Only completed bookings can be reviewed.': 'Faqat yakunlangan yozuvga sharh qoldirish mumkin.',
    'District': 'Tuman', 'All districts': 'Barcha tumanlar', 'Schedule': 'Jadval', 'Working hours': 'Ish vaqti',
    'Available': 'Bo‘sh', 'Booked': 'Band', 'Unavailable': 'Mavjud emas', 'No schedule available.': 'Jadval mavjud emas.',
    'Select a service to view schedule.': 'Jadvalni ko‘rish uchun xizmatni tanlang.',
    'Date': 'Sana', 'Service': 'Xizmat', 'Tashkent district': 'Toshkent tumani', 'Loading schedule…': 'Jadval yuklanmoqda…',
    'Closed': 'Yopiq',
  },
};

function tr(text) {
  return translations[state.language]?.[text] || text;
}

function translatePage() {
  const dictionary = translations[state.language] || {};
  const entries = Object.entries(dictionary).sort(([a], [b]) => b.length - a.length);
  const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.nodeValue;
    const trimmed = text.trim();
    if (dictionary[trimmed]) {
      walker.currentNode.nodeValue = text.replace(trimmed, dictionary[trimmed]);
      continue;
    }
    walker.currentNode.nodeValue = entries.reduce((value, [source, target]) => (
      /\s/.test(source) ? value.replaceAll(source, target) : value
    ), text);
  }
  app.querySelectorAll('[placeholder], [aria-label], [title]').forEach((element) => {
    for (const attribute of ['placeholder', 'aria-label', 'title']) {
      const value = element.getAttribute(attribute);
      if (value && dictionary[value]) element.setAttribute(attribute, dictionary[value]);
    }
  });
  app.querySelectorAll('.status').forEach((element) => {
    element.textContent = tr(element.textContent.trim());
  });
}

const PHOTO_FALLBACK = 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1200&q=80';
const PHOTO_FALLBACK_MASTER = 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(value) {
  const amount = Number(value || 0);
  const locale = { ru: 'ru-UZ', uz: 'uz-UZ', en: 'en-US' }[state.language];
  const currency = { ru: 'сум', uz: 'so‘m', en: 'UZS' }[state.language];
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
}

function formatDateTime(value) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  const locale = { ru: 'ru-UZ', uz: 'uz-UZ', en: 'en-GB' }[state.language];
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tashkent' }).format(date);
}

function pathToUrl(pathname) {
  return `${API_BASE}${pathname}`;
}

function getCookie(name) {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

function apiErrorMessage(data, status, responseText = '') {
  const detail = data?.detail || data?.message;
  const fieldErrors = Object.entries(data?.errors || {}).flatMap(([field, messages]) => {
    const translatedField = tr(field);
    const label = field === 'non_field_errors'
      ? ''
      : `${translatedField === field ? field.replaceAll('_', ' ') : translatedField}: `;
    return (Array.isArray(messages) ? messages : [messages])
      .filter(Boolean)
      .map((message) => `${label}${tr(String(message))}`);
  });
  if (detail || fieldErrors.length) {
    return [detail ? tr(String(detail)) : '', ...fieldErrors].filter(Boolean).join(' ');
  }
  if (status === 403 && /csrf/i.test(responseText)) {
    return tr('CSRF verification failed. Refresh the page and check the frontend origin configuration.');
  }
  const serverMessage = responseText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
  return serverMessage
    ? `The server returned an unexpected response (HTTP ${status}): ${serverMessage}`
    : `The server could not complete this request (HTTP ${status}). Please try again or contact support if it continues.`;
}

async function ensureCsrf(forceRefresh = false) {
  if (!forceRefresh) {
    state.csrfToken = state.csrfToken || getCookie('csrftoken');
  }
  if (state.csrfToken) {
    return state.csrfToken;
  }
  let response;
  try {
    response = await fetch(pathToUrl('/api/bootstrap/'), {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(tr('Could not reach the booking service. Check that the backend is running, VITE_API_BASE_URL is correct, and CORS_ALLOWED_ORIGINS includes this frontend origin.'));
    }
    throw error;
  }
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) {
    throw new Error(apiErrorMessage(data, response.status, text));
  }
  state.csrfToken = data?.csrfToken || (forceRefresh ? '' : getCookie('csrftoken'));
  if (data) {
    state.bootstrap = data;
  }
  if (!state.csrfToken) {
    throw new Error(tr('Could not initialize a CSRF token. Check the backend CORS and cookie settings.'));
  }
  return state.csrfToken;
}

async function api(pathname, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  const init = {
    method,
    credentials: 'include',
    headers,
  };

  if (options.body instanceof FormData) {
    init.body = options.body;
  } else if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    init.body = JSON.stringify(options.body);
  }

  if (method !== 'GET' && method !== 'HEAD') {
    const token = await ensureCsrf();
    if (token) {
      headers.set('X-CSRFToken', token);
    }
  }

  let response;
  try {
    response = await fetch(pathToUrl(pathname), init);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(tr('Could not reach the booking service. Check that the backend is running, VITE_API_BASE_URL is correct, and CORS_ALLOWED_ORIGINS includes this frontend origin.'));
    }
    throw error;
  }
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (data?.csrfToken) {
    state.csrfToken = data.csrfToken;
  }
  const csrfFailure = data?.code === 'csrf_failed' || /csrf/i.test(text);
  if (method === 'POST' && response.status === 403 && csrfFailure && !options.csrfRetry) {
    state.csrfToken = '';
    try {
      const refreshedToken = await ensureCsrf(true);
      const retryHeaders = new Headers(options.headers || {});
      retryHeaders.set('X-CSRFToken', refreshedToken);
      return api(pathname, { ...options, headers: retryHeaders, csrfRetry: true });
    } catch (error) {
      throw new Error(`${apiErrorMessage(data, response.status, text)} ${error.message}`);
    }
  }
  if (!response.ok) {
    throw new Error(apiErrorMessage(data, response.status, text));
  }
  return data;
}

async function loadBootstrap() {
  if (!state.bootstrap) {
    state.bootstrap = await api('/api/bootstrap/');
  }
  return state.bootstrap;
}

async function loadDashboard() {
  if (!state.dashboard) {
    state.dashboard = await api('/api/dashboard/');
  }
  return state.dashboard;
}

async function loadSalonDetail(id) {
  if (!state.salonDetails.has(id)) {
    state.salonDetails.set(id, await api(`/api/salons/${id}/`));
  }
  return state.salonDetails.get(id);
}

async function loadMasterDetail(id) {
  if (!state.masterDetails.has(id)) {
    state.masterDetails.set(id, await api(`/api/masters/${id}/`));
  }
  return state.masterDetails.get(id);
}

function invalidatePrivateData() {
  state.bootstrap = null;
  state.dashboard = null;
  state.salonDetails.clear();
  state.masterDetails.clear();
}

function showMessage(text, tone = 'info') {
  state.message = { text, tone };
  render();
  window.clearTimeout(showMessage.timer);
  showMessage.timer = window.setTimeout(() => {
    if (state.message?.text === text) {
      state.message = null;
      render();
    }
  }, 3200);
}

function navigate(url) {
  history.pushState({}, '', url);
  render();
}

function currentRoute() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(window.location.search);
  const segments = pathname.split('/').filter(Boolean);

  if (pathname === '/') return { name: 'home', query };
  if (pathname === '/salons') return { name: 'salons', query };
  if (segments[0] === 'salons' && segments[1]) return { name: 'salon-detail', id: segments[1], query };
  if (pathname === '/masters') return { name: 'masters', query };
  if (segments[0] === 'masters' && segments[1]) return { name: 'master-detail', id: segments[1], query };
  if (segments[0] === 'book' && segments[1]) return { name: 'book', id: segments[1], query };
  if (segments[0] === 'review' && segments[1]) return { name: 'review', id: segments[1], query };
  if (pathname === '/dashboard') return { name: 'dashboard', query };
  if (pathname === '/login') return { name: 'login', query };
  if (pathname === '/register') return { name: 'register', query };
  return { name: 'home', query };
}

function layout(content, route) {
  const bootstrap = state.bootstrap;
  const user = bootstrap?.user;
  const authenticated = Boolean(user?.is_authenticated);

  return `
    <header class="site-header">
      <div class="container nav">
        <a class="brand" href="/" data-nav>
          <svg class="brand-mark" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
            <path d="M24.1 5.2A12.1 12.1 0 1 0 24 26.8" fill="none" stroke="#A66376" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M21.3 9.5c-2 .2-3.5 1-4.1 2.2-.5 1-.2 1.8.8 2.2-.2.5-.6 1.2-1.1 1.8-.3.4-.2.7.3.8l1.2.2c.2 1.9 1.5 3.2 3.5 3.4" fill="none" stroke="#A66376" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M8.2 10.1c-2.1-.1-3.5-1.2-4.1-3.1 2.2.1 3.7 1.1 4.1 3.1Zm.2 2.1c-2 .6-3.7.1-5-1.5 2-.7 3.7-.2 5 1.5Z" fill="none" stroke="#C18D9B" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="m25.9 3.1.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1Z" fill="#C18D9B"/>
          </svg>
          <span>Chiroy.uz</span>
        </a>
        <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="site-navigation">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <nav class="nav-links" id="site-navigation">
          <div class="nav-primary">
            <a href="/" data-nav class="${route.name === 'home' ? 'active' : ''}">Home</a>
            <a href="/salons" data-nav class="${route.name === 'salons' || route.name === 'salon-detail' ? 'active' : ''}">Salons</a>
            <a href="/masters" data-nav class="${route.name === 'masters' || route.name === 'master-detail' ? 'active' : ''}">Masters</a>
          </div>
          <div class="nav-actions">
            <div class="language-switch" role="group" aria-label="Language">
              ${supportedLanguages.map((code) => `<button type="button" data-language="${code}" aria-pressed="${state.language === code}">${code.toUpperCase()}</button>`).join('')}
            </div>
            ${authenticated ? `
              <a href="/dashboard" data-nav class="${route.name === 'dashboard' ? 'active' : ''}">Dashboard</a>
              <button type="button" data-action="logout">Logout</button>
            ` : `
              <a href="/login" data-nav class="${route.name === 'login' ? 'active' : ''}">Login</a>
              <a href="/register" data-nav class="btn btn-primary">Register</a>
            `}
          </div>
        </nav>
      </div>
    </header>
    <main>
      <div class="container">
        ${state.message ? `<div class="alert-stack"><div class="alert alert-${state.message.tone}">${escapeHtml(state.message.text)}</div></div>` : ''}
        ${content}
      </div>
    </main>
    <footer class="site-footer">
      <div class="container">
        <p>Chiroy.uz - beauty salon and master booking platform.</p>
      </div>
    </footer>
  `;
}

function cardImage(item, kind) {
  const image = item?.image_url || item?.imageUrl || '';
  const alt = escapeHtml(item?.name || item?.caption || kind);
  const fallback = kind === 'salon' ? PHOTO_FALLBACK : PHOTO_FALLBACK_MASTER;
  return `<div class="${kind === 'salon' ? 'salon-cover' : 'master-cover'}"><img src="${escapeHtml(image || fallback)}" alt="${alt}" onerror="this.onerror=null;this.src='${fallback}'"></div>`;
}

function photoImage(photo, altText) {
  return `<div class="photo-frame"><img src="${escapeHtml(photo.image_url || PHOTO_FALLBACK)}" alt="${escapeHtml(altText || photo.caption || 'Photo')}" onerror="this.onerror=null;this.src='${PHOTO_FALLBACK}'"></div>`;
}

function formatScheduleDate(value) {
  const date = new Date(`${value}T12:00:00+05:00`);
  const locale = { ru: 'ru-UZ', uz: 'uz-UZ', en: 'en-GB' }[state.language];
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Tashkent' }).format(date);
}

function renderScheduleTable(schedule, selectable = false) {
  if (!schedule?.length) return `<div class="info-card">${tr('No schedule available.')}</div>`;
  return `
    <div class="schedule-scroll">
      <table class="schedule-table">
        <thead><tr><th>${tr('Date')}</th><th>${tr('Working hours')}</th><th>${tr('Schedule')}</th></tr></thead>
        <tbody>
          ${schedule.map((day) => `
            <tr>
              <th scope="row">${escapeHtml(formatScheduleDate(day.date))}</th>
              <td>${escapeHtml(day.working_hours)}</td>
              <td><div class="schedule-times">
                ${(day.slots || []).map((slot) => {
                  const label = slot.status === 'available' ? 'Available' : slot.status === 'booked' ? 'Booked' : 'Unavailable';
                  const content = `${escapeHtml(slot.label)} <small>${tr(label)}</small>`;
                  return selectable && slot.status === 'available'
                    ? `<button class="schedule-slot schedule-${slot.status}" type="button" data-slot="${escapeHtml(slot.value)}">${content}</button>`
                    : `<span class="schedule-slot schedule-${slot.status}">${content}</span>`;
                }).join('')}
              </div></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function schedulePanel(master, scheduleData, services, selectable = false) {
  const scheduleId = `schedule-${master.id}`;
  const serviceOptions = (services || []).map((service) => (
    `<option value="${escapeHtml(service.id)}" ${String(scheduleData?.service_id) === String(service.id) ? 'selected' : ''}>${escapeHtml(service.name)} · ${escapeHtml(service.duration_minutes)} ${tr('min')}</option>`
  )).join('');
  return `
    <section class="schedule-panel">
      <div class="schedule-panel-head">
        <h3>${tr('Schedule')}</h3>
        <label class="schedule-service">
          <span>${tr('Service')}</span>
          <select ${selectable ? 'id="booking-service" name="service"' : `data-schedule-selector="${master.id}"`} data-schedule-master="${master.id}" data-schedule-target="${scheduleId}" required>
            <option value="">${tr('Choose a service')}</option>
            ${serviceOptions}
          </select>
        </label>
      </div>
      <div id="${scheduleId}" class="schedule-content" aria-live="polite">
        ${selectable ? tr('Select a service to view schedule.') : renderScheduleTable(scheduleData?.schedule, selectable)}
      </div>
    </section>
  `;
}

function filterItems(items, query, fields) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter((item) => fields.some((field) => String(item?.[field] ?? '').toLowerCase().includes(needle)));
}

function groupPhotos(photos) {
  const map = new Map();
  for (const photo of photos || []) {
    const key = `${photo.target_type}:${photo.target_id}`;
    if (!map.has(key)) {
      map.set(key, photo);
    }
  }
  return map;
}

function buildSalonStats(bootstrap) {
  const serviceCounts = new Map();
  const masterCounts = new Map();

  for (const service of bootstrap.services || []) {
    const key = String(service.salon);
    serviceCounts.set(key, (serviceCounts.get(key) || 0) + 1);
  }

  for (const master of bootstrap.masters || []) {
    const key = String(master.salon);
    masterCounts.set(key, (masterCounts.get(key) || 0) + 1);
  }

  return { serviceCounts, masterCounts };
}

function topPhoto(map, type, id) {
  return map.get(`${type}:${id}`);
}

function salonCard(salon, photoMap, stats) {
  const photo = topPhoto(photoMap, 'salon', salon.id);
  return `
    <article class="salon-card">
      ${photo ? cardImage(photo, 'salon') : cardImage({ image_url: PHOTO_FALLBACK, name: salon.name }, 'salon')}
      <span class="chip">${stats.serviceCounts.get(String(salon.id)) || 0} services</span>
      <span class="chip">${stats.masterCounts.get(String(salon.id)) || 0} masters</span>
      <span class="rating-pill">★ ${escapeHtml(salon.rating_avg ?? '0.00')} · ${escapeHtml(salon.reviews_count || 0)}</span>
      <h3 style="margin-top: 12px;">${escapeHtml(salon.name)}</h3>
      <p class="district-label">${escapeHtml(salon.district || '')}</p>
      <p>${escapeHtml(salon.address)}</p>
      <p>${escapeHtml((salon.description || '').slice(0, 110))}${salon.description && salon.description.length > 110 ? '...' : ''}</p>
      <div class="button-row">
        <a class="btn btn-primary" href="/salons/${salon.id}" data-nav>Open salon</a>
      </div>
    </article>
  `;
}

function masterCard(master, photoMap) {
  const photo = topPhoto(photoMap, 'master_work', master.id);
  return `
    <article class="master-card">
      ${photo ? cardImage(photo, 'master') : cardImage({ image_url: PHOTO_FALLBACK_MASTER, name: master.name }, 'master')}
      <div class="badge-row">
        <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
        <span class="chip">${escapeHtml(master.salon_name || '')}</span>
        <span class="chip">${escapeHtml(master.salon_district || '')}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(master.name)}</h3>
      <p>${escapeHtml(master.specialty || '')}</p>
      <div class="button-row">
        <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>View profile</a>
        <a class="btn btn-primary" href="/book/${master.id}" data-nav>Book now</a>
      </div>
    </article>
  `;
}

function statCard(value, label) {
  return `<div class="stat-card"><div class="stats-number">${escapeHtml(value)}</div><div class="muted">${escapeHtml(label)}</div></div>`;
}

function homePage(route, bootstrap) {
  const query = route.query.get('q') || '';
  const serviceFilter = route.query.get('service') || '';
  const districtFilter = route.query.get('district') || '';
  const photoMap = groupPhotos(bootstrap.photos || []);
  const salonStats = buildSalonStats(bootstrap);
  const salons = filterItems(bootstrap.salons || [], query, ['name', 'address', 'district', 'description']).filter((salon) => {
    if (districtFilter && salon.district !== districtFilter) return false;
    if (!serviceFilter) return true;
    return (bootstrap.services || []).some(
      (service) => String(service.salon) === String(salon.id) && String(service.name || '').toLowerCase().includes(serviceFilter.toLowerCase()),
    );
  });
  const masters = filterItems(bootstrap.featuredMasters || [], query, ['name', 'specialty', 'salon_name', 'salon_district']).filter((master) => {
    if (districtFilter && master.salon_district !== districtFilter) return false;
    if (!serviceFilter) return true;
    return (bootstrap.services || []).some(
      (service) => String(service.salon) === String(master.salon)
        && String(service.name || '').toLowerCase().includes(serviceFilter.toLowerCase()),
    );
  });
  const availableServices = bootstrap.availableServices || [];

  return `
    <section class="hero">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Beauty booking made simple</span>
          <h1>Find your favorite salon and book the perfect master in one place.</h1>
          <p>Browse salons, explore masters, compare services, and book appointments with a soft, elegant interface designed to match the existing project.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/salons" data-nav>Explore salons</a>
            <a class="btn btn-secondary" href="/masters" data-nav>Meet the masters</a>
          </div>
        </div>
        <div class="hero-panel">
          <h3>Quick stats</h3>
          <div class="grid stats" style="margin-top: 16px;">
            ${statCard(bootstrap.salonsCount || 0, 'Salons listed')}
            ${statCard(bootstrap.featuredMasters?.length || 0, 'Top masters')}
            ${statCard(availableServices.length, 'Services')}
          </div>
        </div>
      </div>

      <div class="card search-card">
        <form method="get" class="search-grid" data-search-form="home">
          <input type="text" name="q" value="${escapeHtml(query)}" placeholder="Search salons, masters, or services">
          <select name="district" aria-label="District">
            <option value="">All districts</option>
            ${(bootstrap.districts || []).map((district) => `<option value="${escapeHtml(district)}" ${districtFilter === district ? 'selected' : ''}>${escapeHtml(district)}</option>`).join('')}
          </select>
          <select name="service">
            <option value="">Filter by service name</option>
            ${availableServices.map((service) => `<option value="${escapeHtml(service)}" ${serviceFilter === service ? 'selected' : ''}>${escapeHtml(service)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" type="submit">Search</button>
        </form>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <h2>Salons</h2>
          <p>Browse the most beautiful spaces in the city.</p>
        </div>
        <a class="btn btn-soft" href="/salons" data-nav>View all salons</a>
      </div>
      <div class="grid salons">
        ${salons.length ? salons.map((salon) => salonCard(salon, photoMap, salonStats)).join('') : '<div class="info-card">No salons found.</div>'}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <h2>Featured masters</h2>
          <p>Top-rated professionals with polished portfolios.</p>
        </div>
      </div>
      <div class="grid masters">
        ${masters.length ? masters.map((master) => masterCard(master, photoMap)).join('') : '<div class="info-card">No masters yet.</div>'}
      </div>
    </section>
  `;
}

function listPage(title, subtitle, items, emptyText, renderItem, searchValue, districts, districtValue) {
  return `
    <section class="section">
      <div class="section-head">
        <div>
          <span class="eyebrow">${escapeHtml(title)}</span>
          <h2>${escapeHtml(subtitle)}</h2>
        </div>
        <form method="get" class="toolbar" style="width:min(100%, 520px);" data-search-form="list">
          <input type="text" name="q" value="${escapeHtml(searchValue)}" placeholder="Search by name, address, or specialty">
          <select name="district" aria-label="District">
            <option value="">All districts</option>
            ${(districts || []).map((district) => `<option value="${escapeHtml(district)}" ${districtValue === district ? 'selected' : ''}>${escapeHtml(district)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" type="submit">Search</button>
        </form>
      </div>
      <div class="grid ${title === 'Salons' ? 'salons' : 'masters'}">
        ${items.length ? items.map(renderItem).join('') : `<div class="info-card">${escapeHtml(emptyText)}</div>`}
      </div>
    </section>
  `;
}

function salonDetailPage(detail) {
  const salon = detail.salon;
  return `
    <section class="section">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Salon detail</span>
          <h1>${escapeHtml(salon.name)}</h1>
          <p class="district-label">${escapeHtml(salon.district || '')}</p>
          <p>${escapeHtml(salon.address)}</p>
          <p>${escapeHtml(salon.description)}</p>
          <div class="button-row">
            <a class="btn btn-primary" href="/masters" data-nav>Browse masters</a>
          </div>
        </div>
        <div class="hero-panel">
          <div class="salon-cover" style="margin-bottom: 18px;">
            ${detail.photos?.[0] ? `<img src="${escapeHtml(detail.photos[0].image_url)}" alt="${escapeHtml(salon.name)}" onerror="this.onerror=null;this.src='${PHOTO_FALLBACK}'">` : `<img src="${PHOTO_FALLBACK}" alt="${escapeHtml(salon.name)}">`}
          </div>
          <h3>Services</h3>
          <div class="stack" style="margin-top: 16px;">
            ${detail.services.length ? detail.services.map((service) => `
              <div class="info-card">
                <strong>${escapeHtml(service.name)}</strong>
                <div class="muted">${escapeHtml(service.duration_minutes)} min</div>
                <div class="chip" style="margin-top: 10px;">${escapeHtml(formatMoney(service.price))}</div>
              </div>
            `).join('') : '<div class="info-card">No services listed for this salon.</div>'}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Masters in this salon</h2></div>
      <div class="grid masters">
        ${detail.masters.length ? detail.masters.map((master) => `
          <article class="master-card">
            ${cardImage(topPhoto(groupPhotos(detail.masterPhotos || []), 'master_work', master.id) || { image_url: PHOTO_FALLBACK_MASTER, name: master.name }, 'master')}
            <div class="badge-row">
              <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
              <span class="chip">${escapeHtml(master.specialty)}</span>
            </div>
            <h3 style="margin-top: 12px;">${escapeHtml(master.name)}</h3>
            <p>${escapeHtml((master.bio || '').slice(0, 150))}</p>
            <div class="button-row">
              <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>Profile</a>
              <a class="btn btn-primary" href="/book/${master.id}" data-nav>Book</a>
            </div>
            ${schedulePanel(master, detail.masterSchedules?.[String(master.id)], detail.services)}
          </article>
        `).join('') : '<div class="info-card">No masters assigned to this salon yet.</div>'}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Salon photos</h2></div>
      <div class="grid photos">
        ${detail.photos.length ? detail.photos.map((photo) => `
          <article class="photo-card">
            ${photoImage(photo, photo.caption || salon.name)}
            ${photo.caption ? `<p>${escapeHtml(photo.caption)}</p>` : ''}
          </article>
        `).join('') : '<div class="info-card">No salon photos uploaded yet.</div>'}
      </div>
    </section>
  `;
}

function masterDetailPage(detail) {
  const master = detail.master;
  return `
    <section class="section">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Master profile</span>
          <h1>${escapeHtml(master.name)}</h1>
          <p>${escapeHtml(master.specialty)}</p>
          <p>${escapeHtml(master.bio)}</p>
          <div class="badge-row">
            <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
            <span class="chip">${escapeHtml(master.salon_name || '')}</span>
            <span class="chip">${escapeHtml(detail.reviews.length)} reviews</span>
          </div>
          <div class="button-row" style="margin-top: 18px;">
            <a class="btn btn-primary" href="/book/${master.id}" data-nav>Book this master</a>
            <a class="btn btn-secondary" href="/salons/${master.salon}" data-nav>View salon</a>
          </div>
        </div>
        <div class="hero-panel">
          <div class="master-cover" style="margin-bottom: 18px;">
            ${detail.photos?.[0] ? `<img src="${escapeHtml(detail.photos[0].image_url)}" alt="${escapeHtml(master.name)}" onerror="this.onerror=null;this.src='${PHOTO_FALLBACK_MASTER}'">` : `<img src="${PHOTO_FALLBACK_MASTER}" alt="${escapeHtml(master.name)}">`}
          </div>
          <h3>Services offered</h3>
          <div class="stack" style="margin-top: 16px;">
            ${detail.services.length ? detail.services.map((service) => `
              <div class="info-card">
                <strong>${escapeHtml(service.name)}</strong>
                <div class="muted">${escapeHtml(service.duration_minutes)} min</div>
                <div class="chip" style="margin-top: 10px;">${escapeHtml(formatMoney(service.price))}</div>
              </div>
            `).join('') : '<div class="info-card">No services found.</div>'}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      ${schedulePanel(master, { service_id: detail.scheduleServiceId, schedule: detail.schedule }, detail.services)}
    </section>

    <section class="section">
      <div class="section-head"><h2>Portfolio</h2></div>
      <div class="grid photos">
        ${detail.photos.length ? detail.photos.map((photo) => `
          <article class="photo-card">
            ${photoImage(photo, photo.caption || master.name)}
            ${photo.caption ? `<p>${escapeHtml(photo.caption)}</p>` : ''}
          </article>
        `).join('') : '<div class="info-card">No portfolio photos uploaded yet.</div>'}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Reviews</h2></div>
      <div class="stack">
        ${detail.reviews.length ? detail.reviews.map((review) => `
          <article class="review-card">
            <div class="badge-row">
              <span class="rating-pill">★ ${escapeHtml(review.rating)}</span>
              <span class="chip">${escapeHtml(review.client_name)}</span>
            </div>
            <p style="margin-top: 12px;">${escapeHtml(review.comment)}</p>
          </article>
        `).join('') : '<div class="info-card">No reviews yet.</div>'}
      </div>
    </section>
  `;
}

function dashboardPage(data) {
  const role = data.role;
  let roleSection = '';
  if (role === 'master') {
    roleSection = `
      <section class="section">
        <div class="section-head"><h2>Master dashboard</h2></div>
        ${data.masterProfile ? `
          <div class="info-card" style="margin-bottom: 18px;">
            <strong>${escapeHtml(data.masterProfile.name)}</strong>
            <div class="muted">${escapeHtml(data.masterProfile.salon_name)} - ${escapeHtml(data.masterProfile.specialty)}</div>
            <div class="rating-pill" style="margin-top: 10px;">★ ${escapeHtml(data.masterProfile.rating_avg ?? '0.00')}</div>
          </div>
          <div class="section-head"><h3>Pending bookings</h3></div>
          <div class="grid bookings">
            ${data.pendingBookings.length ? data.pendingBookings.map((booking) => bookingCardWithActions(booking, true)).join('') : '<div class="info-card">No pending bookings.</div>'}
          </div>
          <div class="section-head" style="margin-top: 24px;"><h3>Accepted and completed bookings</h3></div>
          <div class="grid bookings">
            ${data.confirmedBookings.length ? data.confirmedBookings.map((booking) => bookingCardWithActions(booking, false)).join('') : '<div class="info-card">No accepted or completed bookings.</div>'}
          </div>
        ` : '<div class="info-card">Your master profile is not assigned yet. Ask an admin to attach your account to a salon and specialty.</div>'}
      </section>
    `;
  } else if (role === 'salon_owner') {
    roleSection = `
      <section class="section">
        <div class="section-head">
          <div>
            <h2>Salon owner dashboard</h2>
            <p>Everything below is limited to your own salon only.</p>
          </div>
        </div>
        ${data.ownedSalon ? `
          <div class="info-card" style="margin-bottom: 18px;">
            <strong>${escapeHtml(data.ownedSalon.name)}</strong>
            <div class="muted">${escapeHtml(data.ownedSalon.address)}</div>
            <p style="margin-top: 8px;">${escapeHtml(data.ownedSalon.description)}</p>
          </div>

          <div class="section-head"><h3>Salon photos</h3></div>
          <div class="grid photos">
            ${data.ownedPhotos.length ? data.ownedPhotos.map((photo) => `<article class="photo-card">${photoImage(photo, photo.caption || data.ownedSalon.name)}</article>`).join('') : '<div class="info-card">No salon photos yet.</div>'}
          </div>

          <div class="section-head" style="margin-top: 24px;"><h3>Services</h3></div>
          <div class="grid bookings">
            ${data.ownedServices.length ? data.ownedServices.map((service) => `
              <article class="booking-card">
                <h3>${escapeHtml(service.name)}</h3>
                <p>${escapeHtml(service.duration_minutes)} min</p>
                <span class="chip">${escapeHtml(formatMoney(service.price))}</span>
              </article>
            `).join('') : '<div class="info-card">No services added yet.</div>'}
          </div>

          <div class="section-head" style="margin-top: 24px;"><h3>Masters</h3></div>
          <div class="grid masters">
            ${data.ownedMasters.length ? data.ownedMasters.map((master) => `
              <article class="master-card">
                <div class="badge-row">
                  <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
                  <span class="chip">${escapeHtml(master.specialty)}</span>
                </div>
                <h3 style="margin-top: 12px;">${escapeHtml(master.name)}</h3>
                <p>${escapeHtml((master.bio || '').slice(0, 140))}</p>
              </article>
            `).join('') : '<div class="info-card">No masters assigned yet.</div>'}
          </div>

          <div class="section-head" style="margin-top: 24px;"><h3>Bookings for your salon</h3></div>
          <div class="grid bookings">
            ${data.ownedBookings.length ? data.ownedBookings.map((booking) => bookingCardWithActions(booking, true)).join('') : '<div class="info-card">No bookings found for your salon.</div>'}
          </div>
        ` : '<div class="info-card">No salon is attached to your account yet.</div>'}
      </section>
    `;
  } else if (role === 'client') {
    roleSection = `
      <section class="section">
        <div class="section-head"><h2>My bookings</h2></div>
        <div class="grid bookings">
          ${data.clientBookings.length ? data.clientBookings.map((booking) => bookingCardClient(booking)).join('') : '<div class="info-card">You have no bookings yet.</div>'}
        </div>
      </section>
    `;
  } else {
    roleSection = `
      <section class="section">
        <div class="section-head"><h2>Admin overview</h2></div>
        <div class="info-card" style="margin-bottom: 18px;">
          <strong>Admin features</strong>
          <p style="margin: 8px 0 0;">Manage salons, masters, services, bookings, reviews, and photos. You can also open the Django admin panel for full control.</p>
          <div class="button-row" style="margin-top: 14px;">
            <a class="btn btn-primary" href="/admin/" target="_blank" rel="noreferrer">Open Django admin</a>
          </div>
        </div>
        <div class="grid bookings">
          ${data.latestBookings.length ? data.latestBookings.map((booking) => bookingCardSimple(booking)).join('') : '<div class="info-card">No bookings yet.</div>'}
        </div>
        <div class="section-head" style="margin-top: 24px;"><h3>Latest reviews</h3></div>
        <div class="stack">
          ${data.latestReviews.length ? data.latestReviews.map((review) => `
            <article class="review-card">
              <div class="badge-row">
                <span class="rating-pill">★ ${escapeHtml(review.rating)}</span>
                <span class="chip">${escapeHtml(review.client_name)}</span>
              </div>
              <p style="margin-top: 12px;">${escapeHtml(review.comment)}</p>
            </article>
          `).join('') : '<div class="info-card">No reviews yet.</div>'}
        </div>
      </section>
    `;
  }

  return `
    <section class="section">
      <div class="section-head">
        <div>
          <span class="eyebrow">Dashboard</span>
          <h2>${escapeHtml(data.user?.name || 'Welcome back')}, welcome back</h2>
          <p>Your role is <strong>${escapeHtml(role)}</strong>.</p>
        </div>
      </div>
      <div class="grid stats">
        ${statCard(data.salonsCount || 0, 'Salons')}
        ${statCard(data.mastersCount || 0, 'Masters')}
        ${statCard(data.servicesCount || 0, 'Services')}
        ${statCard(data.bookingsCount || 0, 'Bookings')}
      </div>
    </section>
    ${roleSection}
  `;
}

function bookingCardSimple(booking) {
  return `
    <article class="booking-card">
      <div class="badge-row">
        <span class="status ${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        <span class="chip">${escapeHtml(booking.service_name)}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(booking.client_name)}</h3>
      <p>${escapeHtml(booking.master_name)} - ${escapeHtml(formatDateTime(booking.booking_time))}</p>
      ${['pending', 'accepted'].includes(booking.status) ? bookingManagementControls(booking, false) : ''}
    </article>
  `;
}

function bookingCardWithActions(booking, allowReject) {
  const buttons = booking.status === 'pending'
    ? `
      <div class="button-row">
        <button class="btn btn-primary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="accept">Accept</button>
        ${allowReject ? `<button class="btn btn-secondary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="reject">${tr('Reject')}</button>` : ''}
        <button class="btn btn-secondary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="cancel">${tr('Cancel booking')}</button>
      </div>
    `
    : booking.status === 'accepted'
      ? `<div class="button-row"><button class="btn btn-primary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="complete">${tr('Mark completed')}</button><button class="btn btn-secondary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="cancel">${tr('Cancel booking')}</button></div>`
      : '<span class="chip" style="margin-top: 12px;">Completed</span>';

  return `
    <article class="booking-card">
      <div class="badge-row">
        <span class="status ${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        <span class="chip">${escapeHtml(booking.service_name)}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(booking.client_name)}</h3>
      <p>${escapeHtml(formatDateTime(booking.booking_time))}</p>
      ${buttons}
    </article>
  `;
}

function bookingCardClient(booking) {
  return `
    <article class="booking-card">
      <div class="badge-row">
        <span class="status ${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        <span class="chip">${escapeHtml(booking.service_name)}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(booking.master_name)}</h3>
      <p>${escapeHtml(booking.master_salon_name || '')}</p>
      <p>${escapeHtml(formatDateTime(booking.booking_time))}</p>
      ${booking.status === 'completed' && !booking.review ? `<button class="btn btn-primary" type="button" data-nav-target="/review/${booking.id}">${tr('Leave review')}</button>` : booking.review ? `<span class="chip">${tr('Review submitted')}</span>` : ''}
      ${['pending', 'accepted'].includes(booking.status) ? bookingManagementControls(booking, true) : ''}
    </article>
  `;
}

function bookingManagementControls(booking, allowReschedule) {
  return `
    <div class="button-row booking-management">
      <button class="btn btn-secondary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="cancel">${tr('Cancel booking')}</button>
      ${allowReschedule ? `
        <form class="reschedule-form" data-form="reschedule" data-booking-id="${booking.id}">
          <label for="reschedule-${booking.id}">${tr('Reschedule')}</label>
          <input id="reschedule-${booking.id}" name="booking_time" type="datetime-local" required>
          <button class="btn btn-soft" type="submit">${tr('Save new time')}</button>
        </form>
      ` : ''}
    </div>
  `;
}

function bookingFormPage(master, detail) {
  const services = detail.services || [];
  const user = state.bootstrap?.user;
  const canBook = user?.is_authenticated && (user.role === 'client' || user.is_superuser);
  if (!canBook) {
    const message = user?.is_authenticated
      ? 'This account cannot create bookings. Sign in with a client account.'
      : 'Sign in or create a client account to book.';
    return `
      <section class="section">
        <div class="form-card">
          <span class="eyebrow">${tr('Book appointment')}</span>
          <h2 style="margin-top: 12px;">${tr('Booking requires a client account.')}</h2>
          <p>${tr(message)}</p>
          <div class="form-actions">
            <a class="btn btn-primary" href="/login" data-nav>${tr('Login')}</a>
            <a class="btn btn-secondary" href="/register" data-nav>${tr('Create account')}</a>
            <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>${tr('Back to profile')}</a>
          </div>
        </div>
      </section>
    `;
  }
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">${tr('Book appointment')}</span>
        <h2 style="margin-top: 12px;">Book with ${escapeHtml(master.name)}</h2>
        <p>${escapeHtml(master.salon_name)} - ${escapeHtml(master.specialty)}</p>
        <form method="post" class="stack" style="margin-top: 20px;" data-form="booking">
          <input type="hidden" name="master_id" value="${escapeHtml(master.id)}">
          <input type="hidden" name="booking_time" id="booking-time-value" required>
          <div class="form-grid">
            ${schedulePanel(master, { schedule: [] }, services, true)}
            <div class="field-group full">
              <label for="booking-notes">Notes</label>
              <textarea id="booking-notes" name="notes" rows="4" placeholder="Optional notes for the master"></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${tr('Confirm booking')}</button>
            <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>${tr('Back to profile')}</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function reviewFormPage(booking) {
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Share feedback</span>
        <h2 style="margin-top: 12px;">Review your booking</h2>
        <p>${escapeHtml(booking.master_name)} - ${escapeHtml(booking.service_name)}</p>
        <form method="post" class="stack" style="margin-top: 20px;" data-form="review">
          <input type="hidden" name="booking_id" value="${escapeHtml(booking.id)}">
          <div class="form-grid">
            <div class="field-group full">
              <label for="review-rating">Rating</label>
              <select id="review-rating" name="rating" required>
                <option value="">Choose rating</option>
                ${[5, 4, 3, 2, 1].map((value) => `<option value="${value}">${value}</option>`).join('')}
              </select>
            </div>
            <div class="field-group full">
              <label for="review-comment">Comment</label>
              <textarea id="review-comment" name="comment" rows="4" placeholder="Share your experience" required></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Submit review</button>
            <a class="btn btn-secondary" href="/dashboard" data-nav>Back to dashboard</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function loginPage() {
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Welcome back</span>
        <h2 style="margin-top: 12px;">Login</h2>
        <form method="post" class="stack" style="margin-top: 20px;" data-form="login">
          <div class="form-grid">
            <div class="field-group full">
              <label for="login-email">Email</label>
              <input id="login-email" name="email" type="email" placeholder="Email address" required>
            </div>
            <div class="field-group full">
              <label for="login-password">Password</label>
              <input id="login-password" name="password" type="password" placeholder="Password" required>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Login</button>
            <a class="btn btn-secondary" href="/register" data-nav>Create account</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function registerPage() {
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Join Chiroy.uz</span>
        <h2 style="margin-top: 12px;">Create your account</h2>
        <form method="post" enctype="multipart/form-data" class="stack" style="margin-top: 20px;" data-form="register">
          <div class="form-grid">
            <div class="field-group">
              <label for="register-name">Name</label>
              <input id="register-name" name="name" type="text" placeholder="Full name" required>
            </div>
            <div class="field-group">
              <label for="register-email">Email</label>
              <input id="register-email" name="email" type="email" placeholder="Email address" required>
            </div>
            <div class="field-group full">
              <label for="register-role">Account type</label>
              <select id="register-role" name="role" required>
                <option value="client">Client</option>
                <option value="master">Master</option>
                <option value="salon_owner">Salon owner</option>
              </select>
            </div>
            <div class="field-group">
              <label for="register-password1">Password</label>
              <input id="register-password1" name="password1" type="password" placeholder="Password" required>
            </div>
            <div class="field-group">
              <label for="register-password2">Confirm password</label>
              <input id="register-password2" name="password2" type="password" placeholder="Confirm password" required>
            </div>
          </div>

          <div class="role-panel" data-role-panel="salon_owner">
            <h3 style="font-size: 1.25rem; margin-bottom: 8px;">Salon owner details</h3>
            <div class="form-grid">
              <div class="field-group">
                <label for="register-salon-name">Salon name</label>
                <input id="register-salon-name" name="salon_name" type="text" placeholder="Salon name">
              </div>
              <div class="field-group">
                <label for="register-salon-address">Address</label>
                <input id="register-salon-address" name="salon_address" type="text" placeholder="Address">
              </div>
              <div class="field-group full">
                <label for="register-salon-district">District</label>
                <input id="register-salon-district" name="salon_district" type="text" placeholder="Tashkent district">
              </div>
              <div class="field-group full">
                <label for="register-salon-description">Description</label>
                <textarea id="register-salon-description" name="salon_description" rows="4" placeholder="Salon description"></textarea>
              </div>
              <div class="field-group full">
                <label for="register-salon-photos">Salon photos</label>
                <input id="register-salon-photos" name="salon_photos" type="file" multiple>
                <div class="small">Upload multiple photos for your salon.</div>
              </div>
            </div>
          </div>

          <div class="role-panel" data-role-panel="master">
            <h3 style="font-size: 1.25rem; margin-bottom: 8px;">Master profile details</h3>
            <div class="form-grid">
              <div class="field-group full">
                <label for="register-salon">Salon</label>
                <select id="register-salon" name="salon">
                  <option value="">Choose a salon</option>
                  ${(state.bootstrap?.salons || []).map((salon) => `<option value="${escapeHtml(salon.id)}">${escapeHtml(salon.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field-group">
                <label for="register-specialty">Specialty</label>
                <input id="register-specialty" name="specialty" type="text" placeholder="Specialty">
              </div>
              <div class="field-group full">
                <label for="register-bio">Bio</label>
                <textarea id="register-bio" name="bio" rows="4" placeholder="Short bio"></textarea>
              </div>
              <div class="field-group full">
                <label for="register-portfolio">Portfolio photos</label>
                <input id="register-portfolio" name="portfolio_photos" type="file" multiple>
                <div class="small">Upload multiple portfolio photos.</div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Register</button>
            <a class="btn btn-secondary" href="/login" data-nav>Login instead</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function bookingActionLinks(booking) {
  return `<button class="btn btn-primary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="complete">Mark completed</button>`;
}

function searchParamPath(route, formData) {
  const params = new URLSearchParams(window.location.search);
  const q = (formData.get('q') || '').toString().trim();
  const service = (formData.get('service') || '').toString().trim();
  const district = (formData.get('district') || '').toString().trim();
  if (q) params.set('q', q); else params.delete('q');
  if (service) params.set('service', service); else params.delete('service');
  if (district) params.set('district', district); else params.delete('district');
  const base = route.name === 'home' ? '/' : `/${route.name}`.replace('/salon-detail', '/salons').replace('/master-detail', '/masters');
  const url = `${base}${params.toString() ? `?${params.toString()}` : ''}`;
  return url;
}

async function submitForm(kind, form) {
  const formData = new FormData(form);
  if (kind === 'reschedule') {
    formData.set('action', 'reschedule');
    return api(`/api/bookings/${form.getAttribute('data-booking-id')}/action/`, { method: 'POST', body: formData });
  }
  if (kind === 'booking' || kind === 'review') {
    const response = await api(kind === 'booking' ? '/api/bookings/' : '/api/reviews/', { method: 'POST', body: formData });
    return response;
  }
  if (kind === 'login') {
    const response = await api('/api/auth/login/', { method: 'POST', body: formData });
    state.csrfToken = '';
    return response;
  }
  if (kind === 'register') {
    const response = await api('/api/auth/register/', { method: 'POST', body: formData });
    state.csrfToken = '';
    return response;
  }
  return null;
}

function setRegisterPanels() {
  const roleField = document.getElementById('register-role');
  if (!roleField) return;
  const panels = document.querySelectorAll('[data-role-panel]');
  const update = () => {
    panels.forEach((panel) => {
      panel.style.display = panel.getAttribute('data-role-panel') === roleField.value ? 'block' : 'none';
    });
  };
  roleField.addEventListener('change', update);
  update();
}

function tashkentToday() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tashkent' }).format(new Date());
}

async function loadSchedule(masterId, serviceId, targetId, selectable = false) {
  const scheduleContainer = document.getElementById(targetId);
  if (!scheduleContainer || !serviceId) return;
  const bookingForm = scheduleContainer.closest('[data-form="booking"]');
  const selectedTime = bookingForm?.querySelector('#booking-time-value');
  if (selectedTime) selectedTime.value = '';
  scheduleContainer.textContent = tr('Loading schedule…');
  try {
    const params = new URLSearchParams({
      start_date: tashkentToday(),
      service_id: serviceId,
      days: '7',
    });
    const result = await api(`/api/masters/${masterId}/availability/?${params}`);
    const selector = app.querySelector(`[data-schedule-master="${masterId}"][data-schedule-target="${targetId}"]`);
    if (selector && selector.value !== String(serviceId)) return;
    scheduleContainer.innerHTML = renderScheduleTable(result.schedule, selectable);
  } catch (error) {
    scheduleContainer.innerHTML = `<div class="info-card">${escapeHtml(error.message)}</div>`;
  }
}

function wireNavigation() {
  document.addEventListener('click', (event) => {
    const languageButton = event.target.closest('[data-language]');
    if (languageButton) {
      state.language = languageButton.getAttribute('data-language');
      localStorage.setItem('chiroy-language', state.language);
      render();
      return;
    }

    const slotButton = event.target.closest('[data-slot]');
    if (slotButton) {
      const bookingForm = slotButton.closest('[data-form="booking"]');
      if (bookingForm) {
        bookingForm.querySelector('#booking-time-value').value = slotButton.getAttribute('data-slot');
      }
      bookingForm?.querySelectorAll('[data-slot]').forEach((button) => button.classList.toggle('is-selected', button === slotButton));
      return;
    }

    const link = event.target.closest('[data-nav]');
    if (link) {
      const target = link.getAttribute('href');
      if (target && !target.startsWith('/admin/')) {
        event.preventDefault();
        navigate(target);
      }
    }

    const actionButton = event.target.closest('[data-action="booking-status"]');
    if (actionButton) {
      event.preventDefault();
      const bookingId = actionButton.getAttribute('data-booking-id');
      const status = actionButton.getAttribute('data-status');
      const formData = new FormData();
      formData.set('action', status);
      api(`/api/bookings/${bookingId}/action/`, {
        method: 'POST',
        body: formData,
      })
        .then((response) => {
          showMessage(response.detail || 'Booking updated.', 'success');
          invalidatePrivateData();
          render();
        })
        .catch((error) => showMessage(error.message, 'error'));
    }

    const reviewButton = event.target.closest('[data-nav-target]');
    if (reviewButton) {
      event.preventDefault();
      navigate(reviewButton.getAttribute('data-nav-target'));
    }
  });

  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('form');
    if (!form) return;
    const kind = form.getAttribute('data-form');
    const search = form.getAttribute('data-search-form');
    if (!kind && !search) return;
    event.preventDefault();
    try {
      if (search) {
        navigate(searchParamPath(currentRoute(), new FormData(form)));
        return;
      }
      if (kind === 'booking' && !form.querySelector('#booking-time-value')?.value) {
        showMessage(tr('Select an available time before continuing.'), 'error');
        return;
      }
      const response = await submitForm(kind, form);
      invalidatePrivateData();
      if (kind === 'reschedule') {
        showMessage(response.detail || 'Booking rescheduled.', 'success');
        render();
        return;
      }
      if (kind === 'login' || kind === 'register' || kind === 'booking' || kind === 'review') {
        const detail = kind === 'booking' && response.booking
          ? `${tr('Booking request sent')} #${response.booking.id} · ${formatDateTime(response.booking.booking_time)} · ${tr(response.booking.status)}`
          : response.detail || 'Saved successfully.';
        showMessage(detail, 'success');
        navigate(kind === 'booking' || kind === 'review' ? '/dashboard' : '/dashboard');
      }
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });

  document.addEventListener('change', (event) => {
    const serviceSelector = event.target.closest('[data-schedule-master]');
    if (!serviceSelector) return;
    loadSchedule(
      serviceSelector.getAttribute('data-schedule-master'),
      serviceSelector.value,
      serviceSelector.getAttribute('data-schedule-target'),
      serviceSelector.closest('[data-form="booking"]') !== null,
    );
  });
}

async function renderPage() {
  const route = currentRoute();
  const bootstrap = await loadBootstrap();
  let content = '';

  if (route.name === 'home') {
    content = homePage(route, bootstrap);
  } else if (route.name === 'salons') {
    const query = route.query.get('q') || '';
    const district = route.query.get('district') || '';
    const photoMap = groupPhotos(bootstrap.photos || []);
    const salonStats = buildSalonStats(bootstrap);
    const salons = filterItems(bootstrap.salons || [], query, ['name', 'address', 'district', 'description'])
      .filter((salon) => !district || salon.district === district);
    content = listPage('All salons', 'Choose a salon', salons, 'No salons available.', (salon) => salonCard(salon, photoMap, salonStats), query, bootstrap.districts, district);
  } else if (route.name === 'salon-detail') {
    const detail = await loadSalonDetail(route.id);
    content = salonDetailPage(detail);
  } else if (route.name === 'masters') {
    const query = route.query.get('q') || '';
    const district = route.query.get('district') || '';
    const photoMap = groupPhotos(bootstrap.photos || []);
    const masters = filterItems(bootstrap.masters || [], query, ['name', 'specialty', 'salon_name', 'salon_district'])
      .filter((master) => !district || master.salon_district === district);
    content = listPage('Masters', 'Meet the team', masters, 'No masters available.', (master) => masterCard(master, photoMap), query, bootstrap.districts, district);
  } else if (route.name === 'master-detail') {
    const detail = await loadMasterDetail(route.id);
    content = masterDetailPage(detail);
  } else if (route.name === 'dashboard') {
    const dashboard = await loadDashboard();
    content = dashboardPage(dashboard);
  } else if (route.name === 'login') {
    content = loginPage();
  } else if (route.name === 'register') {
    content = registerPage();
  } else if (route.name === 'book') {
    const detail = await loadMasterDetail(route.id);
    content = bookingFormPage(detail.master, detail);
  } else if (route.name === 'review') {
    const dashboard = await loadDashboard().catch(() => null);
    const booking = (dashboard?.clientBookings || dashboard?.bookings || bootstrap.bookings || []).find((item) => String(item.id) === String(route.id));
    if (booking) {
      content = reviewFormPage(booking);
    } else {
      content = '<section class="section"><div class="info-card">Review not available.</div></section>';
    }
  }

  app.innerHTML = layout(content, route);
  document.documentElement.lang = state.language;
  translatePage();
  setRegisterPanels();
  app.querySelectorAll('.reschedule-form input[type="datetime-local"]').forEach((input) => {
    input.min = `${tashkentToday()}T00:00`;
  });
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }
}

async function render() {
  try {
    await renderPage();
  } catch (error) {
    app.innerHTML = `<div class="container"><div class="empty-state"><h2>${tr('We could not load the booking service')}</h2><p>${escapeHtml(error.message)}</p><button class="btn btn-primary" type="button" data-action="retry">${tr('Try again')}</button></div></div>`;
    document.documentElement.lang = state.language;
    translatePage();
  }
}

wireNavigation();

document.addEventListener('click', async (event) => {
  const retryButton = event.target.closest('[data-action="retry"]');
  if (retryButton) {
    invalidatePrivateData();
    render();
    return;
  }
  const logoutButton = event.target.closest('[data-action="logout"]');
  if (!logoutButton) return;
  event.preventDefault();
  try {
    const response = await api('/api/auth/logout/', { method: 'POST', body: new FormData() });
    invalidatePrivateData();
    showMessage(response.detail || 'You have been signed out.', 'info');
    navigate('/');
  } catch (error) {
    showMessage(error.message, 'error');
  }
});

window.addEventListener('popstate', render);

app.innerHTML = `<div class="container"><div class="loading-state">${tr('Loading Chiroy.uz…')}</div></div>`;
document.documentElement.lang = state.language;
render();