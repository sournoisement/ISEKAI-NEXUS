// --- COMMON UI LOGIC ---

document.addEventListener('DOMContentLoaded', () => {
    // Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('hidden');
            updateNavMenu();
        });

        document.addEventListener('click', (e) => {
            if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navMenu.classList.add('hidden');
            }
        });
    }

    // --- TRANSLATION SYSTEM (i18n) ---
    const i18n = {
        fr: {
            identity: "Identité Active",
            home: "Accueil",
            hub: "Hub Central",
            chat: "Nexus Chat",
            matrix: "Matrix Comm",
            leaderboard: "Classement",
            elite: "Élite Nexus",
            shop: "Nexus Market",
            market: "Équipement",
            settings: "Réglages",
            system: "Système",
            logout: "Déconnexion",
            exit: "Sortir de la Matrice",
            level: "Niveau",
            credits: "Crédits",
            edit_profile: "Modifier le profil",
            message: "Message"
        },
        en: {
            identity: "Active Identity",
            home: "Home",
            hub: "Central Hub",
            chat: "Nexus Chat",
            matrix: "Matrix Comm",
            leaderboard: "Leaderboard",
            elite: "Nexus Elite",
            shop: "Nexus Market",
            market: "Equipment",
            settings: "Settings",
            system: "System",
            logout: "Log Out",
            exit: "Exit Matrix",
            level: "Level",
            credits: "Credits",
            edit_profile: "Edit Profile",
            message: "Message"
        },
        jp: {
            identity: "アクティブなアイデンティティ",
            home: "ホーム",
            hub: "セントラルハブ",
            chat: "ネクサスチャット",
            matrix: "マトリックス通信",
            leaderboard: "ランキング",
            elite: "ネクサスエリート",
            shop: "ネクサスマーケット",
            market: "装備",
            settings: "設定",
            system: "システム",
            logout: "ログアウト",
            exit: "マトリックスを終了",
            level: "レベル",
            credits: "クレジット",
            edit_profile: "プロファイル編集",
            message: "メッセージ"
        }
    };

    function t(key) {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        const lang = (user && user.settings?.language) || 'fr';
        return i18n[lang][key] || key;
    }

    function updateNavMenu() {
        const currentUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        const nav = navMenu.querySelector('nav');
        
        nav.innerHTML = '';
        nav.className = 'flex flex-col gap-1 max-h-[70vh] overflow-y-auto custom-scrollbar pr-1';

        if (currentUser) {
            const userDisplay = document.createElement('div');
            userDisplay.className = 'p-6 border-b border-white/5 mb-4 flex items-center gap-4 bg-white/[0.02] rounded-2xl';
            userDisplay.innerHTML = `
                <div class="relative w-12 h-12 shrink-0">
                    <img src="${currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.username}`}" class="w-full h-full rounded-xl border border-cyan-500/30 object-cover shadow-[0_0_20px_rgba(0,242,255,0.15)]">
                    <div class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#111214] status-${currentUser.status || 'online'}"></div>
                </div>
                <div class="overflow-hidden">
                    <div class="text-[8px] text-cyan-500/50 font-orbitron uppercase tracking-[0.2em] mb-0.5">${t('identity')}</div>
                    <div class="text-[13px] font-black font-orbitron text-white truncate uppercase tracking-tighter">${currentUser.displayName || currentUser.username}</div>
                </div>
            `;
            nav.appendChild(userDisplay);
        }

        const links = [
            { href: 'index.html', icon: 'fa-home', label: t('home'), sub: t('hub'), color: 'text-gray-400' },
            { href: 'chat.html', icon: 'fa-comments', label: t('chat'), sub: t('matrix'), color: 'text-cyan-400' },
            { href: 'leaderboard.html', icon: 'fa-trophy', label: t('leaderboard'), sub: t('elite'), color: 'text-yellow-500' },
            { href: 'shop.html', icon: 'fa-shopping-cart', label: t('shop'), sub: t('market'), color: 'text-yellow-400' },
            { href: 'roblox.html', icon: 'fa-cube', label: 'Roblox', sub: 'Realms', color: 'text-blue-400' },
            { href: 'discord.html', icon: 'fa-brands fa-discord', label: 'Discord', sub: 'Community', color: 'text-indigo-400' },
            { href: 'games.html', icon: 'fa-puzzle-piece', label: 'Arcade', sub: 'Simulations', color: 'text-purple-400' }
        ];

        links.forEach(link => {
            const a = document.createElement('a');
            a.href = link.href;
            const isActive = window.location.pathname.includes(link.href);
            a.className = `p-4 ${isActive ? 'bg-cyan-500/10 border-cyan-500/20' : 'hover:bg-white/5 border-transparent'} border rounded-xl transition-all flex items-center gap-4 group/item mb-1`;
            a.innerHTML = `
                <div class="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 group-hover/item:scale-110 transition-transform">
                    <i class="fas ${link.icon} ${link.color}"></i>
                </div>
                <div class="flex flex-col">
                    <span class="font-orbitron text-[11px] font-bold text-white uppercase tracking-wider">${link.label}</span>
                    <span class="text-[8px] font-orbitron text-gray-600 uppercase tracking-widest font-medium">${link.sub}</span>
                </div>
            `;
            nav.appendChild(a);
        });

        if (currentUser) {
            const settingsLink = document.createElement('a');
            settingsLink.href = 'settings.html';
            settingsLink.className = 'p-4 hover:bg-white/5 border border-transparent rounded-xl transition-all flex items-center gap-4 group/item mb-1';
            settingsLink.innerHTML = `
                <div class="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 group-hover/item:rotate-90 transition-all">
                    <i class="fas fa-cog text-gray-500"></i>
                </div>
                <div class="flex flex-col">
                    <span class="font-orbitron text-[11px] font-bold text-white uppercase tracking-wider">${t('settings')}</span>
                    <span class="text-[8px] font-orbitron text-gray-600 uppercase tracking-widest font-medium">${t('system')}</span>
                </div>
            `;
            nav.appendChild(settingsLink);

            if (currentUser.isAdmin) {
                const adminBtn = document.createElement('a');
                adminBtn.href = 'admin.html';
                adminBtn.className = 'p-4 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-xl transition-all flex items-center gap-4 group/item mb-1';
                adminBtn.innerHTML = `
                    <div class="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
                        <i class="fas fa-user-shield text-red-500"></i>
                    </div>
                    <div class="flex flex-col">
                        <span class="font-orbitron text-[11px] font-bold text-red-500 uppercase tracking-wider">Console Admin</span>
                        <span class="text-[8px] font-orbitron text-red-900 uppercase tracking-widest font-medium">Overlord Access</span>
                    </div>
                `;
                nav.appendChild(adminBtn);
            }

            const profileBtn = document.createElement('a');
            profileBtn.href = 'profile.html';
            profileBtn.className = 'p-4 hover:bg-cyan-500/10 border border-transparent hover:border-cyan-500/20 rounded-xl transition-all flex items-center gap-4 group/item mb-1';
            profileBtn.innerHTML = `
                <div class="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                    <i class="fas fa-user-circle text-cyan-500"></i>
                </div>
                <div class="flex flex-col">
                    <span class="font-orbitron text-[11px] font-bold text-cyan-500 uppercase tracking-wider">Mon Profil</span>
                    <span class="text-[8px] font-orbitron text-cyan-900 uppercase tracking-widest font-medium">Nexus Identity</span>
                </div>
            `;
            nav.appendChild(profileBtn);

            const sep = document.createElement('div');
            sep.className = 'h-px bg-white/5 my-4 mx-4';
            nav.appendChild(sep);

            const logoutBtn = document.createElement('button');
            logoutBtn.className = 'p-4 hover:bg-red-600/20 border border-transparent hover:border-red-600/30 rounded-xl transition-all flex items-center gap-4 group/logout w-full text-left';
            logoutBtn.innerHTML = `
                <div class="w-10 h-10 rounded-xl bg-red-600/10 flex items-center justify-center border border-red-600/20 group-hover/logout:scale-110 transition-transform">
                    <i class="fas fa-power-off text-red-600"></i>
                </div>
                <div class="flex flex-col">
                    <span class="font-orbitron text-[11px] font-bold text-red-500 uppercase tracking-wider">${t('logout')}</span>
                    <span class="text-[8px] font-orbitron text-red-900 uppercase tracking-widest font-medium">${t('exit')}</span>
                </div>
            `;
            logoutBtn.onclick = () => {
                Auth.logout();
            };
            nav.appendChild(logoutBtn);
        } else {
            const loginLink = document.createElement('a');
            loginLink.href = 'auth.html';
            loginLink.className = 'p-4 bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-all flex items-center justify-center gap-3 font-orbitron text-xs font-black text-black uppercase shadow-lg shadow-cyan-500/20 mx-2 mt-4';
            loginLink.innerHTML = `<i class="fas fa-sign-in-alt"></i> ${t('identity')}`;
            nav.appendChild(loginLink);
        }
    }

    // Settings Panel
    const settingsToggle = document.getElementById('settings-toggle');
    const settingsPanel = document.getElementById('settings-panel');
    const closeSettings = document.getElementById('close-settings');

    if (settingsToggle && settingsPanel) {
        settingsToggle.addEventListener('click', () => {
            settingsPanel.classList.remove('hidden');
            if (navMenu) navMenu.classList.add('hidden');
        });
    }

    if (closeSettings && settingsPanel) {
        closeSettings.addEventListener('click', () => {
            settingsPanel.classList.add('hidden');
        });
    }

    // Theme Switching
    const themeBtns = document.querySelectorAll('.theme-btn');
    const currentUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
    
    function applyGlobalTheme(themeId) {
        // Supprimer toutes les classes de thème existantes
        const themeClasses = [
            'theme-cyberpunk', 'theme-inferno', 'theme-emerald', 
            'theme-void', 'theme-solar', 'theme-glacier', 
            'theme-sakura', 'theme-midnight'
        ];
        document.body.classList.remove(...themeClasses);
        document.body.classList.add(themeId);
        localStorage.setItem('nexus-theme', themeId);
    }

    const savedTheme = (currentUser && currentUser.activeTheme) || localStorage.getItem('nexus-theme') || 'theme-cyberpunk';
    applyGlobalTheme(savedTheme);

    themeBtns.forEach(btn => {
        if (btn.dataset.theme === savedTheme) {
            btn.classList.add('bg-white/20', 'border-white');
        }
        
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            
            if (currentUser) {
                const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
                const user = users[currentUser.username];
                if (user && (user.boughtThemes || []).includes(theme)) {
                    user.activeTheme = theme;
                    currentUser.activeTheme = theme;
                    localStorage.setItem('nexus_users', JSON.stringify(users));
                    localStorage.setItem('nexus_current_user', JSON.stringify(currentUser));
                    applyGlobalTheme(theme);
                    themeBtns.forEach(b => b.classList.remove('bg-white/20', 'border-white'));
                    btn.classList.add('bg-white/20', 'border-white');
                    window.showNotification("THÈME APPLIQUÉ");
                    window.dispatchEvent(new Event('storage'));
                } else {
                    window.showNotification("THÈME NON ACQUIS");
                }
            } else {
                applyGlobalTheme(theme);
                themeBtns.forEach(b => b.classList.remove('bg-white/20', 'border-white'));
                btn.classList.add('bg-white/20', 'border-white');
            }
        });
    });

    // Écouter les changements de thème depuis d'autres onglets
    window.addEventListener('storage', () => {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        const theme = (user && user.activeTheme) || localStorage.getItem('nexus-theme') || 'theme-cyberpunk';
        if (!document.body.classList.contains(theme)) {
            applyGlobalTheme(theme);
        }
    });

    if (currentUser) {
            // Respect existing status (dnd, idle) or default to online if it was offline
            // This ensures active users aren't shown as offline if they have the site open
            const currentStatus = currentUser.status || 'online';
            if (currentStatus === 'offline') {
                updateStatus('online');
            } else {
                updateStatus(currentStatus);
            }
            
            // Set offline on tab close to show as disconnected
            window.addEventListener('beforeunload', () => {
                updateStatus('offline');
            });
        }

    function updateStatus(status) {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (!user) return;

        const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
        if (users[user.username]) {
            users[user.username].status = status;
            user.status = status;
            localStorage.setItem('nexus_users', JSON.stringify(users));
            localStorage.setItem('nexus_current_user', JSON.stringify(user));
            // Trigger storage event manually for same tab
            window.dispatchEvent(new Event('storage'));
        }
    }

    // Real-time Status Sync (Force check every 5s if storage event missed)
    setInterval(() => {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (user) {
            const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
            if (users[user.username] && users[user.username].status !== user.status) {
                user.status = users[user.username].status;
                localStorage.setItem('nexus_current_user', JSON.stringify(user));
                window.dispatchEvent(new Event('storage'));
            }
        }
    }, 5000);

    // --- NOTIFICATIONS SYSTEM ---
    function injectNotificationUI() {
        const header = document.querySelector('header');
        const menuToggle = document.getElementById('menu-toggle');
        if (!header || !menuToggle || document.getElementById('notif-center')) return;

        // Create a wrapper for all header actions to keep them side-by-side
        const actionWrapper = document.createElement('div');
        actionWrapper.className = 'flex items-center gap-3';
        
        // Move menuToggle into the wrapper
        const originalParent = menuToggle.parentElement;
        originalParent.replaceChild(actionWrapper, menuToggle);
        
        // Add Notification Center
        const notifCenter = document.createElement('div');
        notifCenter.className = 'relative';
        notifCenter.id = 'notif-center';
        notifCenter.innerHTML = `
            <button id="notif-btn" class="header-btn" title="Notifications">
                <i class="fas fa-bell"></i>
                <span id="notif-badge" class="notif-badge hidden">0</span>
            </button>
            <div id="notif-menu" class="hidden absolute top-14 right-0 w-80 glass-panel p-0 neon-border animate-fadeIn z-[100] overflow-hidden">
                <div class="p-4 border-b border-white/10 bg-black/60 flex justify-between items-center">
                    <span class="text-[10px] font-orbitron text-gray-400 uppercase tracking-widest">Nexus Intelligence</span>
                    <button id="clear-notifs-btn" class="text-[9px] font-orbitron text-red-500 hover:text-red-400 transition-colors">TOUT EFFACER</button>
                </div>
                <div id="notif-list" class="max-h-96 overflow-y-auto bg-[#0a0a0f]">
                    <!-- Notifications injected here -->
                </div>
            </div>
        `;

        actionWrapper.appendChild(notifCenter);
        
        // Refine menu toggle and add it to wrapper
        menuToggle.className = 'header-btn';
        actionWrapper.appendChild(menuToggle);

        const notifBtn = document.getElementById('notif-btn');
        const notifMenu = document.getElementById('notif-menu');
        const clearBtn = document.getElementById('clear-notifs-btn');
        
        notifBtn.onclick = (e) => {
            e.stopPropagation();
            notifMenu.classList.toggle('hidden');
            notifBtn.classList.toggle('active');
        };

        if (clearBtn) {
            clearBtn.onclick = (e) => {
                e.stopPropagation();
                if (typeof Auth !== 'undefined' && Auth.clearNotifications) {
                    Auth.clearNotifications();
                    updateNotificationMenu();
                }
            };
        }

        document.addEventListener('click', () => {
            notifMenu.classList.add('hidden');
            notifBtn.classList.remove('active');
        });
        
        notifMenu.onclick = (e) => e.stopPropagation();

        updateNotificationMenu();
    }

    window.updateNotificationMenu = function() {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (!user) return;
        
        const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
        const userData = users[user.username];
        if (!userData || !userData.notifications) return;

        const list = document.getElementById('notif-list');
        const badge = document.getElementById('notif-badge');
        if (!list) return;

        const notifs = userData.notifications.sort((a, b) => b.timestamp - a.timestamp);
        const unreadCount = notifs.filter(n => !n.read).length;

        if (unreadCount > 0) {
            badge.innerText = unreadCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }

        if (notifs.length === 0) {
            list.innerHTML = '<div class="p-8 text-center text-xs font-orbitron text-gray-600">AUCUNE NOTIFICATION</div>';
            return;
        }

        list.innerHTML = notifs.map(n => {
            let icon = 'fa-bell';
            let color = 'text-cyan-400';
            if (n.type === 'mention') { icon = 'fa-at'; color = 'text-purple-400'; }
            if (n.type === 'dm') { icon = 'fa-envelope'; color = 'text-green-400'; }
            if (n.type === 'reply') { icon = 'fa-reply'; color = 'text-yellow-400'; }
            if (n.type === 'transfer') { icon = 'fa-coins'; color = 'text-yellow-500'; }

            return `
                <div class="notif-item ${!n.read ? 'unread' : ''}" onclick="handleNotifClick('${n.id}', '${n.type}')">
                    <div class="flex items-center gap-4">
                        <div class="notif-icon">
                            <i class="fas ${icon} ${color}"></i>
                        </div>
                        <div class="flex-1 overflow-hidden">
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-[10px] font-bold font-orbitron text-white uppercase tracking-tight">${n.from || 'SYSTÈME'}</span>
                                <span class="text-[8px] text-gray-600 font-orbitron">${new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div class="text-[11px] text-gray-400 leading-tight truncate">${n.text}</div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.handleNotifClick = (id, type) => {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
        const userData = users[user.username];
        
        const notif = userData.notifications.find(n => n.id.toString() === id.toString());
        if (notif) notif.read = true;
        
        localStorage.setItem('nexus_users', JSON.stringify(users));
        updateNotificationMenu();

        if (type === 'dm' || type === 'mention' || type === 'reply') {
            window.location.href = 'chat.html';
        }
    };

    function updateNotifications() {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (!user) return;
        
        const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
        const userData = users[user.username];
        if (!userData || !userData.notifications) return;
        
        const unread = userData.notifications.filter(n => !n.read && !n.toasted);
        if (unread.length > 0) {
            if (!userData.settings?.notificationsDisabled) {
                unread.forEach(n => {
                    showNotification(`[${n.type.toUpperCase()}] ${n.from}: ${n.text.substring(0, 30)}...`);
                    n.toasted = true;
                });
            } else {
                unread.forEach(n => n.toasted = true);
            }
            localStorage.setItem('nexus_users', JSON.stringify(users));
            updateNotificationMenu();
        }
    }
    setInterval(updateNotifications, 2000);

    // Settings Toggle Handler
    const settingsBtn = document.getElementById('settings-toggle');
    if (settingsBtn) {
        settingsBtn.onclick = () => {
            window.location.href = 'settings.html';
        };
    }

    // --- PROFILE MODAL SYSTEM ---
    window.openProfilePopup = function(username) {
        const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
        const user = users[username.toLowerCase()];
        if (!user) return;

        const currentUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        const isOwnProfile = currentUser && currentUser.username.toLowerCase() === username.toLowerCase();

        // Différencier la position selon si c'est notre profil (via HUD) ou un autre (via Chat)
        const isFromHUD = event && (event.target.closest('#hud-avatar-click') || event.target.id === 'hud-avatar-click');
        
        const modal = document.createElement('div');
        modal.id = 'profile-popup';
        
        if (isFromHUD && isOwnProfile) {
            // Position au dessus du HUD pour nous (Compact)
            modal.className = 'fixed bottom-[100px] left-6 z-[1000] w-[260px] animate-slideUp';
        } else {
            // Position au milieu pour les autres profils
            modal.className = 'fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn';
        }

        const modalHTML = `
            <div class="glass-panel neon-border overflow-hidden relative shadow-[0_0_50px_rgba(0,0,0,0.8)] rounded-2xl ${isFromHUD && isOwnProfile ? 'w-full' : 'w-[320px] scale-110'}">
                <button onclick="document.getElementById('profile-popup').remove()" class="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/60 hover:bg-white/10 rounded-full text-white transition-all z-20 text-[12px]">
                    <i class="fas fa-times"></i>
                </button>
                
                <div class="h-24 w-full bg-cyan-900/30 relative" style="background-color: ${user.profileColor || '#00f2ff'}; background-image: ${user.banner ? `url(${user.banner})` : 'none'}; background-size: cover; background-position: center;"></div>
                
                <div class="px-5 pb-5 -mt-10 relative">
                    <div class="relative w-20 h-20 mb-3">
                        <img src="${user.avatar || `https://ui-avatars.com/api/?name=${username}`}" class="w-full h-full rounded-2xl border-4 border-[#111214] object-cover bg-[#111214]">
                        <div class="absolute bottom-1 right-1 w-5 h-5 rounded-full border-4 border-[#111214] status-${user.status || 'offline'}"></div>
                    </div>
                    
                    <div class="bg-black/60 backdrop-blur-md rounded-2xl p-4 border border-white/5 shadow-inner">
                        <div class="flex items-center gap-2 mb-1">
                            <h2 class="text-sm font-black font-orbitron text-white uppercase tracking-tighter" style="color: ${user.nameColor || '#ffffff'}">${user.displayName || username}</h2>
                            ${Auth.isCreator(user) ? '<i class="fas fa-crown text-yellow-500 text-[10px]"></i>' : ''}
                        </div>
                        <div class="text-[9px] font-orbitron text-gray-500 mb-3 tracking-widest uppercase">@${username}</div>
                        
                        <div class="flex gap-1.5 mb-4">
                            ${(user.badges || []).map(b => {
                                const icons = { shield: 'fa-shield-alt text-blue-400', fire: 'fa-fire text-orange-500', star: 'fa-star text-yellow-400', ghost: 'fa-ghost text-purple-500' };
                                return `<div class="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center text-[10px] border border-white/5 hover:border-cyan-500/30 transition-all"><i class="fas ${icons[b] || 'fa-certificate'}"></i></div>`;
                            }).join('')}
                        </div>

                        <div class="text-[10px] text-gray-400 font-rajdhani mb-5 leading-relaxed line-clamp-3 italic border-l-2 border-cyan-500/30 pl-3">
                            ${user.bio || 'Aucune transmission...'}
                        </div>
                        
                        <div class="flex flex-col gap-2">
                            ${isOwnProfile ? `
                                <button onclick="window.location.href='profile.html?edit=true'; document.getElementById('profile-popup').remove()" class="w-full py-2.5 bg-white/5 border border-white/10 rounded-xl text-center font-orbitron text-[9px] text-gray-300 hover:text-white hover:bg-white/10 hover:border-cyan-500/30 transition-all uppercase font-bold tracking-widest">
                                    <i class="fas fa-pen mr-2 text-[8px] text-cyan-400"></i> Modifier le profil
                                </button>
                                <button onclick="Auth.logout()" class="w-full py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-center font-orbitron text-[9px] text-red-500 hover:bg-red-500 hover:text-white transition-all uppercase font-bold tracking-widest">
                                    <i class="fas fa-power-off mr-2 text-[8px]"></i> Déconnexion
                                </button>
                            ` : `
                                <button onclick="window.location.href='chat.html?dm=${username}'; document.getElementById('profile-popup').remove()" class="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-black font-orbitron font-black text-[10px] rounded-xl transition-all shadow-[0_0_20px_rgba(0,242,255,0.3)] uppercase tracking-widest">
                                    Transmettre Message
                                </button>
                                <button onclick="window.location.href='profile.html?user=${username}'; document.getElementById('profile-popup').remove()" class="w-full py-2.5 bg-white/5 border border-white/10 rounded-xl text-center font-orbitron text-[9px] text-gray-300 hover:text-white hover:bg-white/10 transition-all uppercase font-bold tracking-widest">
                                    Voir le Profil
                                </button>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;

        modal.innerHTML = isFromHUD && isOwnProfile ? modalHTML : `<div class="flex items-center justify-center w-full h-full">${modalHTML}</div>`;

        const old = document.getElementById('profile-popup');
        if (old) old.remove();

        document.body.appendChild(modal);
        
        const closeHandler = (e) => {
            if (!modal.contains(e.target) && !e.target.closest('#hud-avatar-click')) {
                modal.remove();
                document.removeEventListener('mousedown', closeHandler);
            }
        };
        setTimeout(() => document.addEventListener('mousedown', closeHandler), 10);
    }

    // --- RPG SYSTEM (XP & LEVEL) ---
    injectNotificationUI();

    function getSyncStats() {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (user) {
            return {
                xp: user.xp || 0,
                level: user.level || 1,
                coins: user.coins || 0
            };
        }
        return {
            xp: parseInt(localStorage.getItem('nexus-xp')) || 0,
            level: parseInt(localStorage.getItem('nexus-level')) || 1,
            coins: parseInt(localStorage.getItem('nexus-coins')) || 0
        };
    }

    let stats = getSyncStats();
    let hp = 100;

    function saveStats() {
        let user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (user) {
            user.xp = stats.xp;
            user.level = stats.level;
            user.coins = stats.coins;
            localStorage.setItem('nexus_current_user', JSON.stringify(user));
            
            const users = JSON.parse(localStorage.getItem('nexus_users') || '{}');
            if (users[user.username]) {
                users[user.username].xp = stats.xp;
                users[user.username].level = stats.level;
                users[user.username].coins = stats.coins;
                localStorage.setItem('nexus_users', JSON.stringify(users));
            }
        } else {
            localStorage.setItem('nexus-xp', stats.xp);
            localStorage.setItem('nexus-level', stats.level);
            localStorage.setItem('nexus-coins', stats.coins);
        }
        // Force immediate sync for other components
        window.dispatchEvent(new Event('storage'));
    }

    // Listen for external changes (Admin Panel / Other Tabs)
    window.addEventListener('storage', (e) => {
        const oldCoins = stats.coins;
        const oldLevel = stats.level;
        
        stats = getSyncStats();
        
        // Visual notification if coins or level changed externally
        if (stats.coins > oldCoins) {
            window.showNotification(`+${stats.coins - oldCoins} COINS REÇUS !`);
        } else if (stats.coins < oldCoins) {
            window.showNotification(`${stats.coins - oldCoins} COINS RETIRÉS`);
        }
        
        if (stats.level > oldLevel) {
            window.showNotification(`NIVEAU SUPÉRIEUR : ${stats.level} !`);
        } else if (stats.level < oldLevel) {
            window.showNotification(`NIVEAU RÉDUIT : ${stats.level}`);
        }

        updateHUD();
    });

    function updateHUD() {
        if (!document.querySelector('.hud-container')) return;
        
        const levelElement = document.getElementById('hud-level');
        const xpBar = document.getElementById('hud-xp-bar');
        const xpText = document.getElementById('hud-xp-text');
        const coinsElement = document.getElementById('hud-coins');
        const hudAvatar = document.getElementById('hud-avatar');
        const hudName = document.getElementById('hud-name');
        const hudStatus = document.getElementById('hud-status');
        const nitroBadge = document.getElementById('hud-nitro-badge');
        const creatorBadge = document.getElementById('hud-creator-badge');

        if (levelElement) levelElement.innerText = stats.level;
        if (xpBar) {
            const progress = stats.xp % 100;
            xpBar.style.width = `${progress}%`;
        }
        if (xpText) xpText.innerText = `${stats.xp % 100}/100`;
        if (coinsElement) coinsElement.innerHTML = `<i class="fas fa-coins mr-1"></i>${stats.coins}`;
        
        const currentUser = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (currentUser) {
            if (hudAvatar) hudAvatar.src = currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.username}&background=random`;
            if (hudName) {
                hudName.innerText = currentUser.displayName || currentUser.username;
                hudName.style.color = currentUser.nameColor || '#ffffff';
            }
            if (hudStatus) {
                hudStatus.className = `absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#111214] status-${currentUser.status || 'online'}`;
            }
            if (nitroBadge) {
                const hasNitro = currentUser.nitroUntil && currentUser.nitroUntil > Date.now();
                nitroBadge.classList.toggle('hidden', !hasNitro);
            }
            if (creatorBadge) {
                creatorBadge.classList.toggle('hidden', !Auth.isCreator(currentUser));
            }
        }

        saveStats();
    }

    // Inject HUD if it doesn't exist
    const isAuthPage = window.location.pathname.includes('auth.html');
    if (!document.querySelector('.hud-container') && !isAuthPage) {
        const hud = document.createElement('div');
        hud.className = 'fixed bottom-6 left-6 z-40 hud-container transition-all duration-300';
        hud.id = 'nexus-hud';
        hud.innerHTML = `
            <div class="glass-panel p-1 neon-border flex items-center gap-2 bg-[#111214]/95 backdrop-blur-2xl rounded-2xl border border-white/5 shadow-2xl">
                <!-- User Profile Section -->
                <div id="hud-avatar-click" class="flex items-center gap-3 p-2 hover:bg-white/5 rounded-xl cursor-pointer transition-all group min-w-[140px]">
                    <div class="relative w-9 h-9">
                        <img id="hud-avatar" src="" class="w-full h-full rounded-xl object-cover border border-white/10">
                        <div id="hud-status" class="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#111214]"></div>
                    </div>
                    <div class="flex-1 overflow-hidden">
                        <div class="flex items-center gap-1">
                            <span id="hud-name" class="text-[11px] font-black font-orbitron text-white truncate max-w-[80px] uppercase tracking-tighter">User</span>
                            <i id="hud-creator-badge" class="fas fa-crown text-[8px] text-yellow-500 hidden"></i>
                            <i id="hud-nitro-badge" class="fas fa-gem text-[8px] text-pink-500 hidden animate-pulse"></i>
                        </div>
                        <div class="text-[8px] text-gray-500 font-orbitron font-bold uppercase tracking-widest">${t('level')} <span id="hud-level" class="text-cyan-400">1</span></div>
                    </div>
                </div>

                <!-- Controls Area -->
                <div id="hud-controls" class="flex items-center gap-1 border-l border-white/5 pl-1 pr-2">
                    <button id="hud-mic-btn" onclick="toggleHUDControl(event, 'mic')" class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/5 transition-all">
                        <i class="fas fa-microphone text-xs"></i>
                    </button>
                    <button id="hud-audio-btn" onclick="toggleHUDControl(event, 'audio')" class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/5 transition-all">
                        <i class="fas fa-headphones text-xs"></i>
                    </button>
                    <button onclick="window.location.href='settings.html'; event.stopPropagation();" class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-cyan-400 hover:bg-white/5 transition-all">
                        <i class="fas fa-cog text-xs"></i>
                    </button>
                </div>

                <!-- Stats Section -->
                <div id="hud-stats-area" class="hidden flex items-center gap-6 border-l border-white/5 pl-4 pr-4 transition-all duration-300">
                    <div class="flex flex-col gap-1">
                        <div class="flex justify-between text-[8px] font-orbitron font-bold text-gray-600 uppercase tracking-widest">
                            <span>Matrix Sync</span>
                            <span id="hud-xp-text">0/100</span>
                        </div>
                        <div class="w-20 h-1 bg-black/50 rounded-full overflow-hidden border border-white/5">
                            <div id="hud-xp-bar" class="h-full bg-cyan-500 shadow-[0_0_10px_#00f2ff] w-0 transition-all duration-500"></div>
                        </div>
                    </div>
                    <div class="flex flex-col items-center">
                        <span class="text-[8px] font-orbitron font-bold text-gray-600 uppercase tracking-widest">${t('credits')}</span>
                        <span id="hud-coins" class="text-xs font-black font-orbitron text-yellow-400 tracking-tighter">0</span>
                    </div>
                </div>

                <button onclick="toggleHUD(event)" class="w-6 h-10 flex items-center justify-center text-gray-700 hover:text-white transition-all">
                    <i id="hud-toggle-icon" class="fas fa-chevron-right text-[10px]"></i>
                </button>
            </div>
        `;
        document.body.appendChild(hud);

        // ATTACH CLICK EVENT FOR POPUP
        document.getElementById('hud-avatar-click').onclick = (e) => {
            e.stopPropagation();
            const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
            if (user) openProfilePopup(user.username);
        };
    }

    window.toggleHUDControl = (e, type) => {
        e.stopPropagation();
        const btn = document.getElementById(`hud-${type}-btn`);
        const icon = btn.querySelector('i');
        const isActive = !btn.classList.contains('text-red-500');
        
        if (isActive) {
            btn.classList.add('text-red-500');
            icon.className = `fas fa-${type === 'mic' ? 'microphone-slash' : 'volume-mute'} text-xs`;
            window.showNotification(`${type === 'mic' ? 'MICRO' : 'AUDIO'} DÉSACTIVÉ`);
        } else {
            btn.classList.remove('text-red-500');
            icon.className = `fas fa-${type === 'mic' ? 'microphone' : 'headphones'} text-xs`;
            window.showNotification(`${type === 'mic' ? 'MICRO' : 'AUDIO'} ACTIVÉ`);
        }
    };

    window.toggleHUD = (e) => {
        e.stopPropagation();
        const statsArea = document.getElementById('hud-stats-area');
        const icon = document.getElementById('hud-toggle-icon');
        
        const isCollapsed = statsArea.classList.contains('hidden');
        
        if (isCollapsed) {
            statsArea.classList.remove('hidden');
            icon.className = 'fas fa-chevron-left text-[10px]';
        } else {
            statsArea.classList.add('hidden');
            icon.className = 'fas fa-chevron-right text-[10px]';
        }
    };

    // --- NEXUS MODAL SYSTEM (Custom Prompt/Alert) ---
    window.NexusModal = {
        activeResolve: null,
        
        show: (options) => {
            return new Promise((resolve) => {
                const modal = document.createElement('div');
                modal.id = 'nexus-custom-modal';
                modal.className = 'fixed inset-0 z-[1000] flex items-center justify-center p-6 animate-fadeIn';
                modal.innerHTML = `
                    <div class="absolute inset-0 bg-black/80 backdrop-blur-md"></div>
                    <div class="relative w-full max-w-md glass-chat-panel p-8 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] animate-slideUp">
                        <div class="flex items-center gap-5 mb-8 border-b border-white/5 pb-6">
                            <div class="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(8,145,178,0.2)]">
                                <i class="fas ${options.icon || 'fa-terminal'} text-xl"></i>
                            </div>
                            <div>
                                <h3 class="font-orbitron text-lg font-black text-white uppercase tracking-tighter">${options.title || 'NEXUS TERMINAL'}</h3>
                                <p class="text-[9px] text-cyan-500/50 font-orbitron uppercase tracking-[0.2em] font-bold">${options.subtitle || 'LIAISON DE CONSCIENCE'}</p>
                            </div>
                        </div>
                        
                        <div class="text-gray-300 font-rajdhani text-lg mb-8 leading-relaxed">${options.message || ''}</div>
                        
                        ${options.input ? `
                            <div class="relative mb-8 group">
                                <i class="fas ${options.inputIcon || 'fa-pen-nib'} absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 text-sm group-focus-within:text-cyan-400 transition-colors"></i>
                                <input type="${options.inputType || 'text'}" id="modal-input" 
                                       placeholder="${options.placeholder || 'Transmission de données...'}" 
                                       value="${options.defaultValue || ''}"
                                       class="w-full bg-black/40 border border-white/10 rounded-xl p-4 pl-12 font-rajdhani text-sm text-white focus:border-cyan-500/50 outline-none transition-all focus:bg-black/60">
                            </div>
                        ` : ''}
                        
                        <div class="flex gap-4">
                            ${options.showCancel ? `
                                <button id="modal-cancel" class="flex-1 px-6 py-4 border border-white/5 text-gray-500 font-orbitron font-black text-[10px] rounded-xl hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 transition-all uppercase tracking-widest">
                                    ANNULER
                                </button>
                            ` : ''}
                            <button id="modal-confirm" class="flex-1 px-6 py-4 bg-cyan-600 text-black font-orbitron font-black text-[10px] rounded-xl hover:bg-cyan-500 transition-all uppercase tracking-widest shadow-lg shadow-cyan-500/20 active:scale-95">
                                ${options.confirmText || 'CONFIRMER'}
                            </button>
                        </div>
                    </div>
                `;
                
                document.body.appendChild(modal);
                const input = modal.querySelector('#modal-input');
                if (input) {
                    input.focus();
                    input.onkeydown = (e) => {
                        if (e.key === 'Enter') modal.querySelector('#modal-confirm').click();
                        if (e.key === 'Escape' && options.showCancel) modal.querySelector('#modal-cancel').click();
                    };
                }

                modal.querySelector('#modal-confirm').onclick = () => {
                    const value = input ? input.value : true;
                    modal.classList.add('animate-fadeOut');
                    setTimeout(() => {
                        modal.remove();
                        resolve(value);
                    }, 300);
                };

                if (options.showCancel) {
                    modal.querySelector('#modal-cancel').onclick = () => {
                        modal.classList.add('animate-fadeOut');
                        setTimeout(() => {
                            modal.remove();
                            resolve(null);
                        }, 300);
                    };
                }
            });
        },

        prompt: (message, defaultValue = '', icon = 'fa-pen-nib') => {
            return NexusModal.show({
                message,
                defaultValue,
                input: true,
                showCancel: true,
                icon,
                title: 'INPUT REQUIS',
                confirmText: 'TRANSMETTRE'
            });
        },

        alert: (message, title = 'NOTIFICATION') => {
            return NexusModal.show({
                message,
                title,
                showCancel: false,
                confirmText: 'COMPRIS',
                icon: 'fa-info-circle'
            });
        },

        confirm: (message, title = 'CONFIRMATION') => {
            return NexusModal.show({
                message,
                title,
                showCancel: true,
                confirmText: 'PROCÉDER',
                icon: 'fa-shield-halved',
                subtitle: 'VÉRIFICATION DE SÉCURITÉ'
            });
        }
    };

    // Gain 5 Coins every level up
    setInterval(() => {
        const user = JSON.parse(localStorage.getItem('nexus_current_user') || 'null');
        if (!user) return;
        
        // Don't gain XP if maintenance or banned
        if (localStorage.getItem('nexus_maintenance') === 'true' && !user.isAdmin) return;
        if (user.isBanned || (user.kickUntil && user.kickUntil > Date.now())) return;

        stats.xp += 2;
        const newLevel = Math.floor(stats.xp / 100) + 1;
        
        if (newLevel !== stats.level) {
            if (newLevel > stats.level) {
                stats.coins += (newLevel - stats.level) * 5; // 5 coins per level up
                if (!user.settings?.levelUpNotifsDisabled) {
                    window.showNotification(`LEVEL UP! NIVEAU ${newLevel} ATTEINT (+5 COINS)`);
                }
            }
            stats.level = newLevel;
            saveStats(); // Save immediately after level change
        } else {
            // Just update XP regularly but maybe less frequent saving to localStorage
            if (stats.xp % 10 === 0) saveStats();
        }
        updateHUD();
    }, 2000);

    window.showNotification = function(message) {
        if (window.location.pathname.includes('auth.html')) return; // No notifications on auth page
        const notif = document.createElement('div');
        notif.className = 'fixed top-24 left-1/2 -translate-x-1/2 z-[70] glass-panel px-6 py-3 neon-border animate-fadeIn font-orbitron text-cyan-400';
        notif.innerText = message;
        document.body.appendChild(notif);
        setTimeout(() => {
            notif.classList.add('animate-fadeOut');
            setTimeout(() => notif.remove(), 500);
        }, 3000);
    }

    // Initial HUD update
    updateHUD();

    // Maintenance Check
    if (localStorage.getItem('nexus_maintenance') === 'true' && !currentUser?.isAdmin) {
        if (window.location.pathname.indexOf('index.html') === -1 && window.location.pathname !== '/') {
            // Allow only index for non-admins during maintenance (or show overlay)
            document.body.innerHTML = `
                <div class="min-h-screen flex items-center justify-center bg-black text-white font-orbitron flex-col gap-6 p-10 text-center">
                    <i class="fas fa-tools text-6xl text-orange-500 animate-bounce"></i>
                    <h1 class="text-4xl neon-text">NEXUS EN MAINTENANCE</h1>
                    <p class="text-gray-500 max-w-md uppercase tracking-widest text-sm">Le système est actuellement en cours de mise à jour par le Créateur. Revenez plus tard.</p>
                    <a href="index.html" class="px-6 py-2 border border-cyan-500 text-cyan-400 rounded hover:bg-cyan-500/20">RETOUR</a>
                </div>
            `;
        }
    }
});
