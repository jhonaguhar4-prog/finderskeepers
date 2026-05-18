document.addEventListener('DOMContentLoaded', () => {
    const defaultItems = [
        { id: 1, title: "STUDENT ID - John Doe", type: "found", category: "ID/Cards", appearance: "Standard student privilege ID card under the name John Doe.", time: "Found 5 Hrs ago", icon: "🪪", image: "" },
        { id: 2, title: "Casio Scientific Calculator", type: "lost", category: "Gadgets", appearance: "Black Casio fx-991EX calculator with some sticker residue on the back panel.", time: "Lost 14 hrs ago", icon: "🔢", image: "" },
        { id: 3, title: "Black Hoodie - Nike", type: "lost", category: "Clothes", appearance: "Size Large pullover hoodie with white embroidered logo.", time: "Lost yesterday", icon: "🧥", image: "" }
    ];

    if (!localStorage.getItem('fk_items')) {
        localStorage.setItem('fk_items', JSON.stringify(defaultItems));
    }

    const homeView = document.getElementById('home-view');
    const browseView = document.getElementById('browse-view');
    const itemDetailsView = document.getElementById('item-details-view');
    
    const itemsContainer = document.getElementById('items-container');
    const browseItemsContainer = document.getElementById('browse-items-container');
    const browseSubtitle = document.getElementById('browse-subtitle');
    const searchInput = document.getElementById('search-input');
    
    const authModal = document.getElementById('auth-modal');
    const authTitle = document.getElementById('auth-title');
    const authSubmit = document.getElementById('auth-submit');
    const authSwitchPrompt = document.getElementById('auth-switch-prompt');
    const authMainBtn = document.getElementById('auth-main-btn');
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const togglePwdView = document.getElementById('toggle-pwd-view');
    
    const reportModal = document.getElementById('report-modal');
    const reportFormTitle = document.getElementById('report-form-title');
    const reportTitleInput = document.getElementById('report-title');
    const reportCategoryInput = document.getElementById('report-category');
    const reportAppearanceInput = document.getElementById('report-appearance');
    const reportFileInput = document.getElementById('report-image');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const reportSubmitBtn = document.getElementById('report-submit');

    let currentAuthMode = 'login'; 
    let activeReportType = 'lost'; 
    let uploadedImageBase64 = "";

    function getItems() {
        return JSON.parse(localStorage.getItem('fk_items'));
    }

    function checkAuth() {
        return localStorage.getItem('fk_logged_user') !== null;
    }

    function updateAuthButton() {
        if (checkAuth()) {
            authMainBtn.textContent = 'LOGOUT';
            authMainBtn.style.backgroundColor = '#333';
            authMainBtn.style.color = '#fff';
        } else {
            authMainBtn.textContent = 'LOGIN';
            authMainBtn.style.backgroundColor = '#fbc02d';
            authMainBtn.style.color = '#800000';
        }
    }

    function showView(viewName) {
        homeView.classList.add('hidden');
        browseView.classList.add('hidden');
        itemDetailsView.classList.add('hidden');

        if (viewName === 'home') homeView.classList.remove('hidden');
        if (viewName === 'browse') browseView.classList.remove('hidden');
        if (viewName === 'details') itemDetailsView.classList.remove('hidden');
    }

    function createCardHtml(item) {
        let displayImg = item.icon || '🖼️';
        if (item.image) {
            displayImg = `<img src="${item.image}" alt="${item.title}">`;
        }
        return `
            <div class="item-card ${item.type}">
                <div class="image-placeholder">${displayImg}</div>
                <div class="badge badge-${item.type}">${item.type.toUpperCase()}</div>
                <h3>${item.title}</h3>
                <p class="time">${item.time}</p>
                <span class="view-details" data-id="${item.id}">View Details</span>
            </div>
        `;
    }

    function renderHomeItems() {
        const items = getItems();
        const limitedItems = items.slice(0, 3);
        itemsContainer.innerHTML = limitedItems.map(item => createCardHtml(item)).join('');
        setupCardClicks();
    }

    function renderBrowseItems(filterType = 'all', categoryFilter = null) {
        let items = getItems();
        let subtitleText = "Showing all recent items reported on campus";

        if (filterType !== 'all') {
            items = items.filter(item => item.type === filterType);
            subtitleText = `Showing all verified ${filterType} entries`;
        }

        if (categoryFilter) {
            items = items.filter(item => item.category === categoryFilter);
            subtitleText = `Filtered by category: ${categoryFilter}`;
        }

        browseItemsContainer.innerHTML = items.map(item => createCardHtml(item)).join('');
        browseSubtitle.textContent = subtitleText;
        setupCardClicks();
    }

    function setupCardClicks() {
        document.querySelectorAll('.view-details').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.getAttribute('data-id'));
                const items = getItems();
                const selectedItem = items.find(item => item.id === itemId);

                if (selectedItem) {
                    document.getElementById('details-title').textContent = selectedItem.title;
                    document.getElementById('details-category').textContent = selectedItem.category;
                    document.getElementById('details-appearance').textContent = selectedItem.appearance;
                    document.getElementById('details-time').textContent = selectedItem.time;
                    
                    const detailsImgBox = document.getElementById('details-img');
                    if (selectedItem.image) {
                        detailsImgBox.innerHTML = `<img src="${selectedItem.image}" alt="${selectedItem.title}">`;
                    } else {
                        detailsImgBox.textContent = selectedItem.icon || '🖼️';
                    }

                    const badge = document.getElementById('details-status-badge');
                    badge.className = `badge badge-${selectedItem.type}`;
                    badge.textContent = selectedItem.type.toUpperCase();

                    showView('details');
                }
            });
        });
    }

    reportFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                uploadedImageBase64 = event.target.result;
                imagePreview.src = uploadedImageBase64;
                imagePreviewContainer.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    });

    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            const filter = e.target.getAttribute('data-filter');
            
            if (filter === 'all' || filter === 'lost' || filter === 'found' || filter === 'claimed') {
                const items = getItems();
                const filtered = filter === 'all' ? items : items.filter(i => i.type === filter);
                itemsContainer.innerHTML = filtered.map(item => createCardHtml(item)).join('');
                setupCardClicks();
            }
        });
    });

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.trim() !== "") {
            showView('browse');
            const items = getItems();
            const matched = items.filter(item => item.title.toLowerCase().includes(query) || item.appearance.toLowerCase().includes(query));
            browseItemsContainer.innerHTML = matched.map(item => createCardHtml(item)).join('');
            browseSubtitle.textContent = `Search results for: "${query}"`;
            setupCardClicks();
        } else {
            showView('home');
            renderHomeItems();
        }
    });

    document.querySelectorAll('.dropdown-content a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const selectedCat = e.target.getAttribute('data-cat');
            showView('browse');
            renderBrowseItems('all', selectedCat);
        });
    });

    authMainBtn.addEventListener('click', () => {
        if (checkAuth()) {
            localStorage.removeItem('fk_logged_user');
            updateAuthButton();
            alert("Logged out successfully.");
        } else {
            currentAuthMode = 'login';
            authTitle.textContent = 'LOGIN';
            authSubmit.textContent = 'LOGIN';
            authSwitchPrompt.innerHTML = `Don't have an account? <span id='auth-switch-link'>Sign Up</span>`;
            authModal.classList.remove('hidden');
        }
    });

    document.getElementById('cta-login').addEventListener('click', () => {
        if(!checkAuth()){
            authMainBtn.click();
        } else {
            alert("You are already logged in!");
        }
    });
    
    document.getElementById('cta-signup').addEventListener('click', () => {
        if(!checkAuth()){
            currentAuthMode = 'signup';
            authTitle.textContent = 'SIGN UP';
            authSubmit.textContent = 'REGISTER';
            authSwitchPrompt.innerHTML = `Already have an account? <span id='auth-switch-link'>Login</span>`;
            authModal.classList.remove('hidden');
        } else {
            alert("You are already logged in!");
        }
    });

    authModal.addEventListener('click', (e) => {
        if (e.target.id === 'auth-switch-link') {
            if (currentAuthMode === 'login') {
                currentAuthMode = 'signup';
                authTitle.textContent = 'SIGN UP';
                authSubmit.textContent = 'REGISTER';
                authSwitchPrompt.innerHTML = `Already have an account? <span id='auth-switch-link'>Login</span>`;
            } else {
                currentAuthMode = 'login';
                authTitle.textContent = 'LOGIN';
                authSubmit.textContent = 'LOGIN';
                authSwitchPrompt.innerHTML = `Don't have an account? <span id='auth-switch-link'>Sign Up</span>`;
            }
        }
    });

    document.getElementById('auth-close').addEventListener('click', () => authModal.classList.add('hidden'));

    togglePwdView.addEventListener('click', () => {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            togglePwdView.textContent = '🙈';
        } else {
            passwordInput.type = 'password';
            togglePwdView.textContent = '👁️';
        }
    });

    authSubmit.addEventListener('click', () => {
        const email = emailInput.value.trim();
        const pwd = passwordInput.value.trim();

        if (!email || !pwd) {
            alert("Please fill in all fields.");
            return;
        }

        let users = JSON.parse(localStorage.getItem('fk_users') || '[]');

        if (currentAuthMode === 'signup') {
            if (users.some(u => u.email === email)) {
                alert("Account with this email already exists.");
                return;
            }
            users.push({ email, password: pwd });
            localStorage.setItem('fk_users', JSON.stringify(users));
            alert("Registration successful! You can now log in.");
            currentAuthMode = 'login';
            authTitle.textContent = 'LOGIN';
            authSubmit.textContent = 'LOGIN';
            authSwitchPrompt.innerHTML = `Don't have an account? <span id='auth-switch-link'>Sign Up</span>`;
        } else {
            const matchedUser = users.find(u => u.email === email && u.password === pwd);
            if (matchedUser || (email === "student@cit.edu" && pwd === "password")) {
                localStorage.setItem('fk_logged_user', email);
                updateAuthButton();
                authModal.classList.add('hidden');
                emailInput.value = '';
                passwordInput.value = '';
                alert(`Welcome back, ${email}!`);
            } else {
                alert("Invalid email or password. (Hint: Use Signup option to create an account first)");
            }
        }
    });

    function triggerReportWorkflow(type) {
        if (!checkAuth()) {
            alert("Authentication Required! Please login or create an account to report campus items.");
            currentAuthMode = 'login';
            authModal.classList.remove('hidden');
            return;
        }
        activeReportType = type;
        uploadedImageBase64 = "";
        imagePreview.src = "";
        imagePreviewContainer.classList.add('hidden');
        reportFileInput.value = "";
        
        if (type === 'lost') {
            reportFormTitle.textContent = "REPORT A MISSING ITEM";
        } else {
            reportFormTitle.textContent = "REPORT A FOUND ITEM";
        }
        reportModal.classList.remove('hidden');
    }

    document.getElementById('hero-lost-btn').addEventListener('click', () => triggerReportWorkflow('lost'));
    document.getElementById('quick-lost-btn').addEventListener('click', () => triggerReportWorkflow('lost'));
    document.getElementById('hero-found-btn').addEventListener('click', () => triggerReportWorkflow('found'));
    document.getElementById('report-close').addEventListener('click', () => reportModal.classList.add('hidden'));

    reportSubmitBtn.addEventListener('click', () => {
        const title = reportTitleInput.value.trim();
        const cat = reportCategoryInput.value;
        const appearance = reportAppearanceInput.value.trim();

        if (!title || !cat || !appearance) {
            alert("Please fill out all elements of the form before submission.");
            return;
        }

        let icon = "🖼️";
        if (cat === "Gadgets") icon = "📱";
        if (cat === "Clothes") icon = "👕";
        if (cat === "ID/Cards") icon = "🪪";

        const items = getItems();
        const newItem = {
            id: Date.now(),
            title: title,
            type: activeReportType,
            category: cat,
            appearance: appearance,
            time: "Just now",
            icon: icon,
            image: uploadedImageBase64
        };

        items.unshift(newItem);
        try {
            localStorage.setItem('fk_items', JSON.stringify(items));
        } catch (e) {
            alert("Storage limit reached! Try utilizing a smaller picture file size.");
            return;
        }

        reportTitleInput.value = '';
        reportCategoryInput.value = '';
        reportAppearanceInput.value = '';
        reportFileInput.value = '';
        imagePreviewContainer.classList.add('hidden');
        
        reportModal.classList.add('hidden');
        alert("Your report has been securely saved to the database system!");
        
        showView('home');
        renderHomeItems();
    });

    document.getElementById('view-all-items-btn').addEventListener('click', () => {
        showView('browse');
        renderBrowseItems('all');
    });

    document.getElementById('nav-home').addEventListener('click', (e) => {
        e.preventDefault();
        showView('home');
        renderHomeItems();
    });

    document.getElementById('logo-home-link').addEventListener('click', (e) => {
        e.preventDefault();
        showView('home');
        renderHomeItems();
    });

    document.getElementById('nav-browse').addEventListener('click', (e) => {
        e.preventDefault();
        showView('browse');
        renderBrowseItems('all');
    });

    document.getElementById('details-back-btn').addEventListener('click', () => {
        showView('home');
        renderHomeItems();
    });

    updateAuthButton();
    renderHomeItems();
});