// ========== КОНФИГУРАЦИЯ ==========
const CONFIG = {
    APP_NAME: 'UbuShop',
    STAR_EMOJI: '⭐',
    MIN_PASSWORD_LENGTH: 6,
    DEFAULT_STARS: 1000,
    DEFAULT_ENERGY: 6
};

// ========== БАЗА ДАННЫХ ==========
class Database {
    constructor() {
        this.initDatabase();
    }

    initDatabase() {
        const stores = ['users', 'listings', 'auctions'];
        
        stores.forEach(store => {
            if (!localStorage.getItem(`ubushop_${store}`)) {
                localStorage.setItem(`ubushop_${store}`, JSON.stringify([]));
            }
        });
    }

    // ========== ПОЛЬЗОВАТЕЛИ ==========
    createUser(userData) {
        const users = this.getUsers();
        
        // Проверяем уникальность
        if (users.some(u => u.nickname === userData.nickname)) {
            throw new Error('Никнейм уже занят');
        }
        if (users.some(u => u.email === userData.email)) {
            throw new Error('Email уже используется');
        }
        
        const user = {
            id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...userData,
            stars: CONFIG.DEFAULT_STARS,
            energy: CONFIG.DEFAULT_ENERGY,
            level: 1,
            rating: 5.0,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            isActive: true
        };
        
        users.push(user);
        localStorage.setItem('ubushop_users', JSON.stringify(users));
        
        // Сохраняем как текущего пользователя
        this.setCurrentUser(user);
        
        return user;
    }

    authenticateUser(identifier, password) {
        const users = this.getUsers();
        const user = users.find(u => 
            (u.email === identifier || u.nickname === identifier) && 
            u.password === password &&
            u.isActive !== false
        );
        
        if (user) {
            user.lastLogin = new Date().toISOString();
            this.updateUser(user);
            this.setCurrentUser(user);
            return user;
        }
        
        return null;
    }

    getUser(id) {
        const users = this.getUsers();
        return users.find(u => u.id === id) || null;
    }

    getUserByTelegramId(telegramId) {
        const users = this.getUsers();
        return users.find(u => u.telegramId === telegramId) || null;
    }

    updateUser(user) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === user.id);
        
        if (index !== -1) {
            users[index] = user;
            localStorage.setItem('ubushop_users', JSON.stringify(users));
            
            // Обновляем текущего пользователя если это он
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === user.id) {
                this.setCurrentUser(user);
            }
            
            return true;
        }
        
        return false;
    }

    getUsers() {
        return JSON.parse(localStorage.getItem('ubushop_users')) || [];
    }

    setCurrentUser(user) {
        localStorage.setItem('ubushop_current_user', JSON.stringify(user));
    }

    getCurrentUser() {
        const user = localStorage.getItem('ubushop_current_user');
        return user ? JSON.parse(user) : null;
    }

    clearCurrentUser() {
        localStorage.removeItem('ubushop_current_user');
    }

    // ========== ОБЪЯВЛЕНИЯ ==========
    createListing(listingData) {
        const listings = this.getListings();
        
        const listing = {
            id: `listing_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            ...listingData,
            views: Math.floor(Math.random() * 100) + 10,
            interest: Math.floor(Math.random() * 20),
            isActive: true,
            isSold: false,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
        };
        
        listings.push(listing);
        localStorage.setItem('ubushop_listings', JSON.stringify(listings));
        
        return listing;
    }

    getListings(filters = {}) {
        let listings = JSON.parse(localStorage.getItem('ubushop_listings')) || [];
        
        // Фильтрация
        if (filters.category) {
            listings = listings.filter(l => l.category === filters.category);
        }
        
        if (filters.search) {
            const search = filters.search.toLowerCase();
            listings = listings.filter(l => 
                l.title.toLowerCase().includes(search) || 
                l.description.toLowerCase().includes(search)
            );
        }
        
        if (filters.minStars) {
            listings = listings.filter(l => l.stars >= filters.minStars);
        }
        
        if (filters.maxStars) {
            listings = listings.filter(l => l.stars <= filters.maxStars);
        }
        
        // Только активные
        listings = listings.filter(l => l.isActive && !l.isSold);
        
        // Сортировка
        if (filters.sortBy) {
            switch (filters.sortBy) {
                case 'newest':
                    listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    break;
                case 'stars_asc':
                    listings.sort((a, b) => a.stars - b.stars);
                    break;
                case 'stars_desc':
                    listings.sort((a, b) => b.stars - a.stars);
                    break;
            }
        }
        
        return listings;
    }

    // ========== ТЕСТОВЫЕ ДАННЫЕ ==========
    createSampleData() {
        const listings = this.getListings();
        if (listings.length > 0) return; // Уже есть данные
        
        const sampleListings = [
            {
                title: "NFT Космический корабль",
                description: "Уникальный NFT космического корабля с анимацией и звуками",
                category: "NFT",
                stars: 500,
                sellerId: "sample_seller_1"
            },
            {
                title: "Premium аккаунт Telegram",
                description: "Аккаунт с премиум статусом и уникальным ID",
                category: "Аккаунт",
                stars: 250,
                sellerId: "sample_seller_2"
            },
            {
                title: "Приватный чат IT",
                description: "Чат для IT специалистов с полезными материалами",
                category: "Чат",
                stars: 150,
                sellerId: "sample_seller_3"
            },
            {
                title: "Канал криптовалют",
                description: "Аналитика и сигналы по криптовалютам",
                category: "Канал",
                stars: 300,
                sellerId: "sample_seller_4"
            },
            {
                title: "Красивый номер",
                description: "Номер телефона с красивой комбинацией цифр",
                category: "Номер",
                stars: 100,
                sellerId: "sample_seller_5"
            },
            {
                title: "Космический арт",
                description: "Цифровой арт в космической тематике",
                category: "Другое",
                stars: 75,
                sellerId: "sample_seller_6"
            }
        ];
        
        sampleListings.forEach(listing => {
            this.createListing(listing);
        });
    }
}

// ========== TELEGRAM ИНТЕГРАЦИЯ ==========
class TelegramIntegration {
    constructor() {
        this.tg = window.Telegram?.WebApp || null;
        this.isTelegramApp = !!this.tg;
        this.init();
    }

    init() {
        if (!this.isTelegramApp) return null;
        
        this.tg.ready();
        this.tg.expand();
        this.tg.enableClosingConfirmation();
        
        // Настраиваем тему
        this.setupTheme();
        
        return this.tg.initDataUnsafe?.user;
    }

    setupTheme() {
        if (!this.isTelegramApp) return;
        
        if (this.tg.colorScheme === 'dark') {
            document.body.classList.add('telegram-dark');
            document.body.classList.remove('telegram-light');
        } else {
            document.body.classList.add('telegram-light');
            document.body.classList.remove('telegram-dark');
        }
        
        this.tg.setHeaderColor('secondary_bg_color');
        this.tg.setBackgroundColor('secondary_bg_color');
    }

    handleTelegramUser(telegramUser, db) {
        // Ищем существующего пользователя
        let user = db.getUserByTelegramId(telegramUser.id);
        
        if (user) {
            // Обновляем данные
            user.telegramData = telegramUser;
            user.lastLogin = new Date().toISOString();
            
            // Обновляем аватар если есть
            if (telegramUser.photo_url) {
                user.avatar = telegramUser.photo_url;
            }
            
            db.updateUser(user);
        } else {
            // Создаем нового пользователя
            user = {
                telegramId: telegramUser.id,
                telegramUsername: telegramUser.username ? `@${telegramUser.username}` : null,
                firstName: telegramUser.first_name,
                lastName: telegramUser.last_name,
                nickname: telegramUser.username || `user_${telegramUser.id}`,
                avatar: telegramUser.photo_url,
                email: `telegram_${telegramUser.id}@ubushop.com`,
                password: Math.random().toString(36).slice(-12),
                isTelegramUser: true
            };
            
            user = db.createUser(user);
        }
        
        return user;
    }

    showAlert(message) {
        if (this.isTelegramApp) {
            this.tg.showAlert(message);
        } else {
            alert(message);
        }
    }

    openTelegram() {
        if (this.isTelegramApp) return false;
        
        const telegramUrl = `https://t.me/ubushop_bot/app?startapp=ubushop`;
        window.open(telegramUrl, '_blank');
        return true;
    }
}

// ========== ОСНОВНОЕ ПРИЛОЖЕНИЕ ==========
class UbuShopApp {
    constructor() {
        this.db = new Database();
        this.tg = new TelegramIntegration();
        this.currentUser = this.db.getCurrentUser();
        this.currentView = this.currentUser ? 'main' : 'auth';
        this.currentCategory = null;
        this.searchQuery = '';
        
        this.init();
    }

    init() {
        // Инициализируем частицы
        this.initParticles();
        
        // Создаем тестовые данные
        this.db.createSampleData();
        
        // Запускаем загрузку
        this.startLoading();
        
        // Проверяем Telegram пользователя
        this.checkTelegramUser();
        
        // Настраиваем глобальные события
        this.setupGlobalEvents();
    }

    initParticles() {
        if (typeof particlesJS !== 'undefined') {
            particlesJS('particles-js', {
                particles: {
                    number: { value: 80, density: { enable: true, value_area: 800 } },
                    color: { value: "#00d4ff" },
                    shape: { type: "circle" },
                    opacity: { value: 0.3, random: true },
                    size: { value: 3, random: true },
                    line_linked: {
                        enable: true,
                        distance: 150,
                        color: "#9d4edd",
                        opacity: 0.2,
                        width: 1
                    },
                    move: {
                        enable: true,
                        speed: 2,
                        direction: "none",
                        random: true,
                        straight: false,
                        out_mode: "out",
                        bounce: false
                    }
                }
            });
        }
    }

    checkTelegramUser() {
        if (this.tg.isTelegramApp && !this.currentUser) {
            const tgUser = this.tg.init();
            if (tgUser) {
                const user = this.tg.handleTelegramUser(tgUser, this.db);
                if (user) {
                    this.currentUser = user;
                    this.currentView = 'main';
                    
                    // Показываем приветственное уведомление
                    setTimeout(() => {
                        this.showNotification(`Добро пожаловать в космос, ${user.nickname}! 🚀`, 'success');
                    }, 1000);
                }
            }
        }
    }

    startLoading() {
        // Быстрая загрузка - 1.5 секунды
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            loadingScreen.classList.remove('active');
            
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                this.render();
                
                // Показываем быстрые кнопки если пользователь авторизован
                if (this.currentUser) {
                    document.querySelector('.quick-actions').classList.remove('hidden');
                }
                
                // Показываем кнопку Telegram если не в Telegram
                if (!this.tg.isTelegramApp) {
                    document.getElementById('telegram-toggle').classList.remove('hidden');
                }
            }, 300);
        }, 1500);
    }

    setupGlobalEvents() {
        window.switchToTelegram = () => {
            this.tg.openTelegram();
        };
        
        window.logout = () => {
            this.db.clearCurrentUser();
            this.currentUser = null;
            this.currentView = 'auth';
            this.render();
            document.querySelector('.quick-actions').classList.add('hidden');
            this.showNotification('Вы успешно вышли из системы', 'success');
        };
        
        window.closeModal = () => {
            const modal = document.querySelector('.modal-overlay');
            if (modal) modal.remove();
        };
        
        // Глобальный обработчик для кнопок навигации
        document.addEventListener('click', (e) => {
            const navBtn = e.target.closest('.nav-btn');
            if (navBtn) {
                const action = navBtn.dataset.action;
                this.handleNavAction(action);
            }
            
            // Обработчик для кнопок категорий
            const categoryBtn = e.target.closest('.category-btn');
            if (categoryBtn && categoryBtn.dataset.category) {
                this.setCategory(categoryBtn.dataset.category);
            }
            
            // Обработчик для вкладок аутентификации
            const tabBtn = e.target.closest('.tab-btn');
            if (tabBtn && tabBtn.dataset.tab) {
                this.switchAuthTab(tabBtn.dataset.tab);
            }
        });
        
        // Обработчик поиска по Enter
        document.addEventListener('keypress', (e) => {
            if (e.target.id === 'search-input' && e.key === 'Enter') {
                this.searchListings();
            }
        });
    }

    // ========== РЕНДЕРИНГ ==========
    render() {
        const app = document.getElementById('app');
        
        switch (this.currentView) {
            case 'auth':
                app.innerHTML = this.renderAuthScreen();
                break;
            case 'main':
                app.innerHTML = this.renderMainInterface();
                this.renderContentArea();
                break;
            case 'buy':
                app.innerHTML = this.renderMainInterface();
                this.renderBuyCategory();
                break;
            case 'auction':
                app.innerHTML = this.renderMainInterface();
                this.renderAuctionCategory();
                break;
            case 'profile':
                app.innerHTML = this.renderMainInterface();
                this.renderProfile();
                break;
        }
    }

    renderAuthScreen() {
        return `
            <div class="auth-container animate__animated animate__fadeIn">
                <div class="brand-title">
                    <h1 class="nebula-text">UbuShop</h1>
                    <p class="powered-by">powered by <span class="ubuway-gradient">Ubuway</span></p>
                </div>
                
                <h2 class="auth-title">Космический Маркетплейс</h2>
                <p class="auth-subtitle">Покупайте и продавайте с помощью Telegram Stars ${CONFIG.STAR_EMOJI}</p>
                
                <div class="auth-tabs">
                    <button class="tab-btn active" data-tab="login">Вход</button>
                    <button class="tab-btn" data-tab="register">Регистрация</button>
                </div>
                
                <div id="auth-forms">
                    ${this.renderLoginForm()}
                </div>
                
                <div class="auth-divider">
                    <span>или</span>
                </div>
                
                <div class="telegram-auth">
                    <button class="btn btn-secondary" onclick="switchToTelegram()" style="width: 100%;">
                        <i class="fab fa-telegram"></i> Продолжить в Telegram
                    </button>
                    <p class="auth-hint">Рекомендуется для быстрого доступа и уведомлений</p>
                </div>
            </div>
        `;
    }

    renderLoginForm() {
        return `
            <div id="login-form" class="auth-form active">
                <div class="form-group">
                    <input type="text" id="login-identifier" class="form-input" placeholder="Email или Никнейм">
                </div>
                
                <div class="form-group">
                    <input type="password" id="login-password" class="form-input" placeholder="Пароль">
                    <div class="password-actions">
                        <button class="btn-text" onclick="app.togglePassword('login-password')">
                            <i class="fas fa-eye"></i> Показать
                        </button>
                    </div>
                </div>
                
                <button class="btn btn-primary" onclick="app.login()" style="width: 100%; margin-top: 20px;">
                    <i class="fas fa-sign-in-alt"></i> Войти
                </button>
            </div>
        `;
    }

    renderRegisterForm() {
        return `
            <div id="register-form" class="auth-form">
                <div class="form-group">
                    <input type="text" id="register-nickname" class="form-input" placeholder="Уникальный никнейм">
                </div>
                
                <div class="form-group">
                    <input type="email" id="register-email" class="form-input" placeholder="Ваш email">
                </div>
                
                <div class="form-group">
                    <input type="password" id="register-password" class="form-input" placeholder="Минимум ${CONFIG.MIN_PASSWORD_LENGTH} символов">
                </div>
                
                <div class="form-group">
                    <input type="password" id="register-password-confirm" class="form-input" placeholder="Подтвердите пароль">
                </div>
                
                <div class="form-group">
                    <input type="text" id="register-telegram" class="form-input" placeholder="@username (опционально)">
                </div>
                
                <button class="btn btn-primary" onclick="app.register()" style="width: 100%; margin-top: 20px;">
                    <i class="fas fa-user-plus"></i> Зарегистрироваться
                </button>
            </div>
        `;
    }

    renderMainInterface() {
        if (!this.currentUser) return this.renderAuthScreen();
        
        return `
            <div class="main-interface animate__animated animate__fadeIn">
                <div class="market-header">
                    <div class="header-content">
                        <div class="logo-section">
                            <div class="logo-main">UbuShop</div>
                            <div class="logo-sub">космический маркетплейс</div>
                        </div>
                        
                        <div class="user-info">
                            <div class="balance">
                                <div class="stars-count">
                                    <i class="fas fa-star"></i> ${this.currentUser.stars || 0}
                                </div>
                                <div class="energy-count">
                                    <i class="fas fa-bolt"></i> ${this.currentUser.energy || 0}
                                </div>
                            </div>
                            
                            <div class="user-profile">
                                <div class="user-avatar-small">
                                    ${this.currentUser.avatar ? 
                                        `<img src="${this.currentUser.avatar}" alt="${this.currentUser.nickname}" onerror="this.style.display='none';">` :
                                        `<i class="fas fa-user-astronaut"></i>`
                                    }
                                </div>
                                <div class="user-details">
                                    <div class="user-nickname">${this.currentUser.nickname}</div>
                                    <div class="user-level">Уровень ${this.currentUser.level || 1}</div>
                                </div>
                            </div>
                            
                            <button class="btn btn-outline btn-small" onclick="logout()">
                                <i class="fas fa-sign-out-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="nav-container">
                    <button class="nav-btn" data-action="buy">
                        <i class="fas fa-shopping-cart nav-icon"></i>
                        <span class="nav-text">Купить</span>
                        <span class="nav-subtext">Найдите нужный товар</span>
                    </button>
                    
                    <button class="nav-btn" data-action="sell">
                        <i class="fas fa-coins nav-icon"></i>
                        <span class="nav-text">Продать</span>
                        <span class="nav-subtext">Разместите объявление</span>
                    </button>
                    
                    <button class="nav-btn" data-action="auction">
                        <i class="fas fa-gavel nav-icon"></i>
                        <span class="nav-text">Аукцион</span>
                        <span class="nav-subtext">Участвуйте в торгах</span>
                    </button>
                    
                    <button class="nav-btn" data-action="profile">
                        <i class="fas fa-user-astronaut nav-icon"></i>
                        <span class="nav-text">Профиль</span>
                        <span class="nav-subtext">Ваш аккаунт</span>
                    </button>
                </div>
                
                <div id="content-area" class="content-area"></div>
            </div>
        `;
    }

    renderContentArea() {
        const contentArea = document.getElementById('content-area');
        if (!contentArea) return;
        
        contentArea.innerHTML = `
            <div class="cosmic-card animate__animated animate__fadeIn">
                <h2 style="color: var(--accent-neon); margin-bottom: 20px; font-size: 2.2rem;">Добро пожаловать в космический маркетплейс! 🚀</h2>
                <p style="color: var(--text-dim); font-size: 1.2rem; line-height: 1.6; margin-bottom: 30px;">
                    Здесь вы можете покупать и продавать товары с помощью Telegram Stars ${CONFIG.STAR_EMOJI}<br>
                    Выберите раздел в меню выше для начала работы.
                </p>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 40px;">
                    <div style="background: rgba(0, 212, 255, 0.1); padding: 25px; border-radius: 16px; text-align: center;">
                        <i class="fas fa-shopping-cart" style="font-size: 2.5rem; color: var(--accent-neon); margin-bottom: 15px;"></i>
                        <h3 style="color: var(--text-light); margin-bottom: 10px;">Покупайте</h3>
                        <p style="color: var(--text-dim); font-size: 0.95rem;">Найдите нужный товар среди тысяч предложений</p>
                    </div>
                    
                    <div style="background: rgba(157, 78, 221, 0.1); padding: 25px; border-radius: 16px; text-align: center;">
                        <i class="fas fa-coins" style="font-size: 2.5rem; color: var(--accent-purple); margin-bottom: 15px;"></i>
                        <h3 style="color: var(--text-light); margin-bottom: 10px;">Продавайте</h3>
                        <p style="color: var(--text-dim); font-size: 0.95rem;">Разместите свои товары и получайте Telegram Stars</p>
                    </div>
                    
                    <div style="background: rgba(255, 215, 0, 0.1); padding: 25px; border-radius: 16px; text-align: center;">
                        <i class="fas fa-gavel" style="font-size: 2.5rem; color: var(--accent-gold); margin-bottom: 15px;"></i>
                        <h3 style="color: var(--text-light); margin-bottom: 10px;">Торгуйте</h3>
                        <p style="color: var(--text-dim); font-size: 0.95rem;">Участвуйте в аукционах и находите лучшие предложения</p>
                    </div>
                </div>
            </div>
        `;
    }

    renderBuyCategory() {
        const categories = ['NFT', 'Аккаунт', 'Чат', 'Канал', 'Номер', 'Другое'];
        
        document.getElementById('content-area').innerHTML = `
            <div class="content-area animate__animated animate__fadeIn">
                <div class="search-container">
                    <div class="search-box">
                        <input type="text" 
                               id="search-input" 
                               class="search-input" 
                               placeholder="Поиск товаров..."
                               value="${this.searchQuery}">
                        <button class="btn btn-primary" onclick="app.searchListings()">
                            <i class="fas fa-search"></i> Поиск
                        </button>
                        <button class="btn btn-outline" onclick="app.clearSearch()">
                            <i class="fas fa-times"></i> Очистить
                        </button>
                    </div>
                    
                    <div class="category-selector">
                        ${categories.map(cat => `
                            <button class="category-btn ${this.currentCategory === cat ? 'active' : ''}" 
                                    data-category="${cat}">
                                <i class="fas fa-${this.getCategoryIcon(cat)}"></i>
                                ${cat}
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                <div id="listings-container">
                    ${this.renderListings()}
                </div>
            </div>
        `;
    }

    renderListings() {
        const filters = {};
        if (this.currentCategory) filters.category = this.currentCategory;
        if (this.searchQuery) filters.search = this.searchQuery;
        
        const listings = this.db.getListings(filters);
        
        if (listings.length === 0) {
            return `
                <div class="empty-state cosmic-card">
                    <div style="text-align: center; padding: 50px 20px;">
                        <i class="fas fa-box-open" style="font-size: 4rem; color: var(--text-dim); margin-bottom: 20px;"></i>
                        <h3 style="color: var(--text-dim); margin-bottom: 15px; font-size: 1.8rem;">Нет объявлений</h3>
                        <p style="color: var(--text-dim); margin-bottom: 30px; font-size: 1.1rem;">
                            ${this.currentCategory ? 
                                `В категории "${this.currentCategory}" пока нет объявлений` : 
                                'Не найдено объявлений по вашему запросу'
                            }
                        </p>
                        <button class="btn btn-primary" onclick="app.showSellModal()">
                            <i class="fas fa-plus"></i> Создать первое объявление
                        </button>
                    </div>
                </div>
            `;
        }
        
        return `
            <div class="items-grid">
                ${listings.map((listing, index) => `
                    <div class="item-card animate__animated animate__fadeInUp" style="animation-delay: ${index * 0.1}s">
                        <div class="item-header">
                            <h3 class="item-title">${listing.title}</h3>
                            <span class="item-category">${listing.category}</span>
                        </div>
                        
                        <p class="item-description">${listing.description}</p>
                        
                        <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
                            <div style="color: var(--text-dim); font-size: 0.9rem;">
                                <i class="fas fa-eye"></i> ${listing.views} просмотров
                            </div>
                            <div style="color: var(--text-dim); font-size: 0.9rem;">
                                <i class="fas fa-heart"></i> ${listing.interest} интересов
                            </div>
                        </div>
                        
                        <div class="item-footer">
                            <div class="stars-price">
                                <i class="fas fa-star"></i> ${listing.stars}
                            </div>
                            <button class="btn btn-primary" onclick="app.showInterest('${listing.id}')">
                                <i class="fas fa-shopping-cart"></i> Купить
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderAuctionCategory() {
        document.getElementById('content-area').innerHTML = `
            <div class="content-area animate__animated animate__fadeIn">
                <div class="cosmic-card">
                    <div style="text-align: center; padding: 40px 20px;">
                        <i class="fas fa-gavel" style="font-size: 4rem; color: var(--accent-gold); margin-bottom: 20px;"></i>
                        <h2 style="color: var(--accent-neon); margin-bottom: 15px;">Аукционы</h2>
                        <p style="color: var(--text-dim); margin-bottom: 30px; font-size: 1.1rem;">
                            Раздел аукционов в разработке<br>
                            Скоро вы сможете участвовать в увлекательных торгах!
                        </p>
                        <button class="btn btn-primary" onclick="app.showNotification('Функция скоро будет доступна!', 'info')">
                            <i class="fas fa-bell"></i> Уведомить о запуске
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderProfile() {
        document.getElementById('content-area').innerHTML = `
            <div class="content-area animate__animated animate__fadeIn">
                <div class="cosmic-card">
                    <div style="text-align: center; margin-bottom: 40px;">
                        <div class="user-avatar-small" style="width: 100px; height: 100px; font-size: 2.5rem; margin: 0 auto 20px;">
                            ${this.currentUser.avatar ? 
                                `<img src="${this.currentUser.avatar}" alt="${this.currentUser.nickname}">` :
                                `<i class="fas fa-user-astronaut"></i>`
                            }
                        </div>
                        <h2 style="color: var(--text-light); margin-bottom: 10px;">${this.currentUser.nickname}</h2>
                        <p style="color: var(--text-dim);">${this.currentUser.email}</p>
                        ${this.currentUser.telegramUsername ? 
                            `<p style="color: var(--accent-neon); margin-top: 10px;">
                                <i class="fab fa-telegram"></i> ${this.currentUser.telegramUsername}
                            </p>` : ''
                        }
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px;">
                        <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 16px; text-align: center;">
                            <div style="font-size: 2.5rem; font-weight: 800; color: var(--accent-gold); margin-bottom: 10px;">
                                ${this.currentUser.stars || 0}
                            </div>
                            <div style="color: var(--text-dim);">Telegram Stars</div>
                        </div>
                        
                        <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 16px; text-align: center;">
                            <div style="font-size: 2.5rem; font-weight: 800; color: var(--accent-green); margin-bottom: 10px;">
                                ${this.currentUser.energy || 0}
                            </div>
                            <div style="color: var(--text-dim);">Энергия</div>
                        </div>
                        
                        <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 16px; text-align: center;">
                            <div style="font-size: 2.5rem; font-weight: 800; color: var(--accent-neon); margin-bottom: 10px;">
                                ${this.currentUser.level || 1}
                            </div>
                            <div style="color: var(--text-dim);">Уровень</div>
                        </div>
                        
                        <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 16px; text-align: center;">
                            <div style="font-size: 2.5rem; font-weight: 800; color: var(--accent-purple); margin-bottom: 10px;">
                                ${this.currentUser.rating || 5.0}
                            </div>
                            <div style="color: var(--text-dim);">Рейтинг</div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 15px; justify-content: center;">
                        <button class="btn btn-primary" onclick="app.showEditProfileModal()">
                            <i class="fas fa-edit"></i> Редактировать профиль
                        </button>
                        <button class="btn btn-secondary" onclick="app.claimDailyBonus()">
                            <i class="fas fa-gift"></i> Получить бонус
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ========== МЕТОДЫ ==========
    handleNavAction(action) {
        if (action === 'sell') {
            this.showSellModal();
        } else {
            this.currentView = action;
            this.renderContentArea();
        }
    }

    switchAuthTab(tabName) {
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.tab === tabName));
        
        const forms = document.getElementById('auth-forms');
        if (!forms) return;
        
        forms.innerHTML = tabName === 'login' ? this.renderLoginForm() : this.renderRegisterForm();
    }

    login() {
        const identifier = document.getElementById('login-identifier')?.value.trim();
        const password = document.getElementById('login-password')?.value;
        
        if (!identifier || !password) {
            this.showNotification('Заполните все поля', 'error');
            return;
        }
        
        const user = this.db.authenticateUser(identifier, password);
        
        if (user) {
            this.currentUser = user;
            this.currentView = 'main';
            this.render();
            document.querySelector('.quick-actions').classList.remove('hidden');
            this.showNotification(`Добро пожаловать, ${user.nickname}! 🚀`, 'success');
        } else {
            this.showNotification('Неверный email/никнейм или пароль', 'error');
        }
    }

    register() {
        const nickname = document.getElementById('register-nickname')?.value.trim();
        const email = document.getElementById('register-email')?.value.trim();
        const password = document.getElementById('register-password')?.value;
        const passwordConfirm = document.getElementById('register-password-confirm')?.value;
        const telegram = document.getElementById('register-telegram')?.value.trim();
        
        if (!nickname || !email || !password || !passwordConfirm) {
            this.showNotification('Заполните все обязательные поля', 'error');
            return;
        }
        
        if (password.length < CONFIG.MIN_PASSWORD_LENGTH) {
            this.showNotification(`Пароль должен быть не менее ${CONFIG.MIN_PASSWORD_LENGTH} символов`, 'error');
            return;
        }
        
        if (password !== passwordConfirm) {
            this.showNotification('Пароли не совпадают', 'error');
            return;
        }
        
        try {
            const userData = {
                nickname,
                email,
                password,
                telegramUsername: telegram || null
            };
            
            const user = this.db.createUser(userData);
            
            this.currentUser = user;
            this.currentView = 'main';
            this.render();
            document.querySelector('.quick-actions').classList.remove('hidden');
            this.showNotification(`Регистрация успешна! Добро пожаловать, ${nickname}! 🎉`, 'success');
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    setCategory(category) {
        this.currentCategory = this.currentCategory === category ? null : category;
        this.renderContentArea();
    }

    searchListings() {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            this.searchQuery = searchInput.value.trim();
            this.renderContentArea();
        }
    }

    clearSearch() {
        this.searchQuery = '';
        this.currentCategory = null;
        
        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.value = '';
        
        this.renderContentArea();
    }

    getCategoryIcon(category) {
        const icons = {
            'NFT': 'gem',
            'Аккаунт': 'user-circle',
            'Чат': 'comments',
            'Канал': 'broadcast-tower',
            'Номер': 'phone',
            'Другое': 'cubes'
        };
        return icons[category] || 'cube';
    }

    togglePassword(inputId) {
        const input = document.getElementById(inputId);
        if (input) {
            input.type = input.type === 'password' ? 'text' : 'password';
        }
    }

    showSellModal() {
        if (!this.currentUser) {
            this.showNotification('Войдите в аккаунт чтобы продавать товары', 'error');
            return;
        }
        
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Создать объявление</h2>
                    <button class="close-btn" onclick="closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div class="form-group">
                    <label>Название товара *</label>
                    <input type="text" id="listing-title" class="form-input" placeholder="Краткое и понятное название">
                </div>
                
                <div class="form-group">
                    <label>Описание *</label>
                    <textarea id="listing-description" class="form-input" rows="4" placeholder="Подробное описание товара"></textarea>
                </div>
                
                <div class="form-group">
                    <label>Категория *</label>
                    <select id="listing-category" class="form-input">
                        <option value="">Выберите категорию</option>
                        <option value="NFT">NFT</option>
                        <option value="Аккаунт">Аккаунт</option>
                        <option value="Чат">Чат</option>
                        <option value="Канал">Канал</option>
                        <option value="Номер">Номер</option>
                        <option value="Другое">Другое</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Цена в Telegram Stars *</label>
                    <div style="position: relative;">
                        <input type="number" id="listing-stars" class="form-input" placeholder="0" min="1">
                        <span style="position: absolute; right: 15px; top: 50%; transform: translateY(-50%); color: var(--accent-gold); font-weight: 600;">
                            ${CONFIG.STAR_EMOJI}
                        </span>
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Контакты для связи *</label>
                    <input type="text" id="listing-contact" class="form-input" 
                           placeholder="Telegram, WhatsApp, Email" 
                           value="${this.currentUser.telegramUsername || ''}">
                </div>
                
                <div class="btn-group">
                    <button class="btn btn-primary" onclick="app.publishListing()">
                        <i class="fas fa-paper-plane"></i> Опубликовать
                    </button>
                    <button class="btn btn-outline" onclick="closeModal()">
                        Отмена
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    publishListing() {
        const title = document.getElementById('listing-title')?.value.trim();
        const description = document.getElementById('listing-description')?.value.trim();
        const category = document.getElementById('listing-category')?.value;
        const stars = parseInt(document.getElementById('listing-stars')?.value) || 0;
        const contact = document.getElementById('listing-contact')?.value.trim();
        
        if (!title || !description || !category || !stars || !contact) {
            this.showNotification('Заполните все поля', 'error');
            return;
        }
        
        if (stars < 1) {
            this.showNotification('Цена должна быть больше 0', 'error');
            return;
        }
        
        try {
            const listing = this.db.createListing({
                title,
                description,
                category,
                stars,
                contact,
                sellerId: this.currentUser.id
            });
            
            closeModal();
            this.showNotification('Объявление успешно опубликовано! 🚀', 'success');
            
            // Переходим в категорию с новым объявлением
            this.currentCategory = category;
            this.currentView = 'buy';
            this.renderContentArea();
        } catch (error) {
            this.showNotification('Ошибка при создании объявления', 'error');
        }
    }

    showInterest(listingId) {
        if (!this.currentUser) {
            this.showNotification('Войдите в аккаунт чтобы купить товар', 'error');
            return;
        }
        
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Покупка товара</h2>
                    <button class="close-btn" onclick="closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div style="text-align: center; padding: 30px 20px;">
                    <div style="width: 80px; height: 80px; background: linear-gradient(135deg, var(--accent-green), var(--accent-cyan)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 25px;">
                        <i class="fas fa-shopping-cart" style="font-size: 2.5rem; color: white;"></i>
                    </div>
                    <h3 style="color: var(--text-light); margin-bottom: 15px; font-size: 1.5rem;">Товар добавлен в корзину!</h3>
                    <p style="color: var(--text-dim); margin-bottom: 25px; font-size: 1.1rem; line-height: 1.6;">
                        Свяжитесь с продавцом для завершения сделки.<br>
                        Используйте Telegram Stars ${CONFIG.STAR_EMOJI} для оплаты.
                    </p>
                    
                    <div style="background: rgba(0, 212, 255, 0.1); padding: 20px; border-radius: 15px; margin-bottom: 30px;">
                        <h4 style="color: var(--accent-neon); margin-bottom: 10px;">Следующие шаги:</h4>
                        <ol style="color: var(--text-dim); text-align: left; padding-left: 20px;">
                            <li>Свяжитесь с продавцом через Telegram</li>
                            <li>Обсудите детали покупки</li>
                            <li>Оплатите через Telegram Stars</li>
                            <li>Получите товар и подтвердите получение</li>
                        </ol>
                    </div>
                    
                    <div class="btn-group">
                        <button class="btn btn-primary" onclick="app.openTelegramChat()">
                            <i class="fab fa-telegram"></i> Открыть Telegram
                        </button>
                        <button class="btn btn-outline" onclick="closeModal()">
                            Продолжить покупки
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    openTelegramChat() {
        this.showNotification('Открываем Telegram...', 'info');
        setTimeout(() => {
            window.open('https://t.me/', '_blank');
        }, 500);
    }

    showEditProfileModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Редактировать профиль</h2>
                    <button class="close-btn" onclick="closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <div style="text-align: center; margin-bottom: 30px;">
                    <div class="user-avatar-small" style="width: 80px; height: 80px; font-size: 2rem; margin: 0 auto 15px; cursor: pointer;" onclick="app.changeAvatar()">
                        ${this.currentUser.avatar ? 
                            `<img src="${this.currentUser.avatar}" alt="${this.currentUser.nickname}">` :
                            `<i class="fas fa-user-astronaut"></i>`
                        }
                    </div>
                    <button class="btn-text" onclick="app.changeAvatar()" style="color: var(--accent-neon);">
                        <i class="fas fa-camera"></i> Изменить аватар
                    </button>
                </div>
                
                <div class="form-group">
                    <label>Никнейм</label>
                    <input type="text" id="edit-nickname" class="form-input" value="${this.currentUser.nickname}">
                </div>
                
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="edit-email" class="form-input" value="${this.currentUser.email}">
                </div>
                
                <div class="form-group">
                    <label>Telegram @username</label>
                    <input type="text" id="edit-telegram" class="form-input" value="${this.currentUser.telegramUsername || ''}">
                </div>
                
                <div class="btn-group">
                    <button class="btn btn-primary" onclick="app.saveProfile()">
                        <i class="fas fa-save"></i> Сохранить
                    </button>
                    <button class="btn btn-outline" onclick="closeModal()">
                        Отмена
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    saveProfile() {
        const nickname = document.getElementById('edit-nickname')?.value.trim();
        const email = document.getElementById('edit-email')?.value.trim();
        const telegram = document.getElementById('edit-telegram')?.value.trim();
        
        if (!nickname || !email) {
            this.showNotification('Заполните обязательные поля', 'error');
            return;
        }
        
        this.currentUser.nickname = nickname;
        this.currentUser.email = email;
        this.currentUser.telegramUsername = telegram || null;
        
        this.db.updateUser(this.currentUser);
        closeModal();
        this.render();
        this.showNotification('Профиль успешно обновлен!', 'success');
    }

    changeAvatar() {
        this.showNotification('В будущем здесь можно будет загрузить аватар', 'info');
    }

    claimDailyBonus() {
        if (!this.currentUser.lastBonus || (Date.now() - new Date(this.currentUser.lastBonus).getTime()) > 24 * 60 * 60 * 1000) {
            this.currentUser.stars = (this.currentUser.stars || 0) + 50;
            this.currentUser.energy = (this.currentUser.energy || 0) + 2;
            this.currentUser.lastBonus = new Date().toISOString();
            
            this.db.updateUser(this.currentUser);
            this.render();
            this.showNotification('🎁 Ежедневный бонус получен! +50 ⭐ и +2 энергии', 'success');
        } else {
            this.showNotification('Вы уже получали бонус сегодня. Приходите завтра!', 'info');
        }
    }

    refreshContent() {
        this.showNotification('Обновление данных...', 'info');
        
        // Анимация обновления
        const contentArea = document.getElementById('content-area');
        if (contentArea) {
            contentArea.classList.add('animate__animated', 'animate__fadeOut');
            setTimeout(() => {
                contentArea.classList.remove('animate__fadeOut');
                contentArea.classList.add('animate__fadeIn');
                
                // Обновляем данные пользователя
                this.currentUser = this.db.getCurrentUser();
                this.renderContentArea();
                
                setTimeout(() => {
                    contentArea.classList.remove('animate__fadeIn');
                    this.showNotification('Данные обновлены! ✅', 'success');
                }, 500);
            }, 300);
        }
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        const notification = document.createElement('div');
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        
        const colors = {
            success: 'var(--accent-green)',
            error: '#ff4757',
            info: 'var(--accent-neon)',
            warning: 'var(--accent-gold)'
        };
        
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="${icons[type] || icons.info} notification-icon"></i>
                <div style="flex: 1;">${message}</div>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        container.appendChild(notification);
        
        // Показываем с анимацией
        setTimeout(() => notification.classList.add('show'), 10);
        
        // Автоматическое скрытие
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
}

// ========== ЗАПУСК ПРИЛОЖЕНИЯ ==========
// Глобальный объект приложения
window.app = new UbuShopApp();

// Глобальные вспомогательные функции
window.togglePassword = function(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
    }
};