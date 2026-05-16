// --- NEXUS AUTH & REAL-TIME SYSTEM ---

const CREATOR_ID = 'NX-YCREX2VAK';

const Auth = {
    getUsers: () => JSON.parse(localStorage.getItem('nexus_users') || '{}'),
    saveUsers: (users) => {
        const value = JSON.stringify(users);
        if (!Auth.safeStorageSet('nexus_users', value)) {
            console.error("NEXUS STORAGE: Impossible de sauvegarder les utilisateurs!");
            return false;
        }
        // Sync current user if updated
        const current = Auth.getCurrentUser();
        if (current && users[current.username]) {
            const updated = users[current.username];
            // Only update if data actually changed to avoid infinite loops with storage event
            if (JSON.stringify(current) !== JSON.stringify(updated)) {
                Auth.setCurrentUser(updated);
            }
        }
        // Dispatch storage event for other tabs and same tab
        window.dispatchEvent(new Event('storage'));
        return true;
    },
    
    getAdminLogs: () => JSON.parse(localStorage.getItem('nexus_admin_logs') || '[]'),
    addAdminLog: (action, target = null, details = '') => {
        const user = Auth.getCurrentUser();
        const logs = Auth.getAdminLogs();
        logs.unshift({
            id: Date.now(),
            admin: user ? user.username : 'SYSTEM',
            action,
            target,
            details,
            timestamp: Date.now()
        });
        Auth.safeStorageSet('nexus_admin_logs', JSON.stringify(logs.slice(0, 100)));
    },

    getCurrentUser: () => JSON.parse(localStorage.getItem('nexus_current_user') || 'null'),
    setCurrentUser: (user) => Auth.safeStorageSet('nexus_current_user', JSON.stringify(user)),

    isCreator: (user) => {
        if (!user) return false;
        const username = typeof user === 'string' ? user.toLowerCase() : (user.username ? user.username.toLowerCase() : '');
        const id = typeof user === 'string' ? '' : (user.id || '');
        return username === 'maudit' || id === CREATOR_ID;
    },

    getRolePriority: (role) => {
        const priorities = {
            'creator': 100,
            'architecte': 100,
            'admin': 80,
            'moderator': 60,
            'vip': 40,
            'premium': 20,
            'user': 0
        };
        return priorities[role] || 0;
    },

    hasPermission: (user, requiredRole) => {
        if (!user) return false;
        if (Auth.isCreator(user)) return true;
        return Auth.getRolePriority(user.role) >= Auth.getRolePriority(requiredRole);
    },

    // --- STORAGE MANAGEMENT ---
    getStorageSize: () => {
        let total = 0;
        for (let x in localStorage) {
            if (localStorage.hasOwnProperty(x)) {
                total += ((localStorage[x].length + x.length) * 2);
            }
        }
        return (total / 1024).toFixed(2); // KB
    },

    optimizeStorage: () => {
        console.log("NEXUS STORAGE: Optimisation agressive en cours...");
        
        // 1. Reduce Public Chat (keep only 20 if files are present, or 50 if text only)
        let publicMsgs = Auth.getPublicMessages();
        if (publicMsgs.length > 20) {
            // Priority: keep recent messages, but if storage is tight, remove those with big files first
            publicMsgs = publicMsgs.slice(-20);
            localStorage.setItem('nexus_public_chat', JSON.stringify(publicMsgs));
        }

        // 2. Clear old Admin Logs (keep 30)
        let logs = Auth.getAdminLogs();
        if (logs.length > 30) {
            localStorage.setItem('nexus_admin_logs', JSON.stringify(logs.slice(0, 30)));
        }

        // 3. Clear AI Logs (keep 10)
        let aiLogs = JSON.parse(localStorage.getItem('nexus_ai_logs') || '[]');
        if (aiLogs.length > 10) {
            localStorage.setItem('nexus_ai_logs', JSON.stringify(aiLogs.slice(0, 10)));
        }

        // 4. Clean Notifications (keep 10)
        const users = Auth.getUsers();
        let changed = false;
        Object.values(users).forEach(u => {
            if (u.notifications && u.notifications.length > 10) {
                u.notifications = u.notifications.slice(-10);
                changed = true;
            }
        });
        if (changed) Auth.saveUsers(users);

        // 5. Reduce Group/Private Messages (keep 15 per chat)
        const groups = Auth.getGroups();
        Object.values(groups).forEach(g => {
            if (g.messages && g.messages.length > 15) {
                g.messages = g.messages.slice(-15);
            }
        });
        Auth.saveGroups(groups);

        const privateMsgs = Auth.getPrivateMessages();
        Object.keys(privateMsgs).forEach(key => {
            if (privateMsgs[key].length > 15) {
                privateMsgs[key] = privateMsgs[key].slice(-15);
            }
        });
        localStorage.setItem('nexus_private_chat', JSON.stringify(privateMsgs));
    },

    safeStorageSet: (key, value) => {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (e) {
            console.warn(`NEXUS STORAGE: Échec pour ${key}, tentative d'optimisation...`);
            Auth.optimizeStorage();
            try {
                localStorage.setItem(key, value);
                return true;
            } catch (e2) {
                // Persistent failure: remove files from the oldest messages in the key being set
                console.error("NEXUS STORAGE: Optimisation insuffisante, purge des fichiers anciens...");
                if (key === 'nexus_public_chat' || key === 'nexus_private_chat' || key === 'nexus_groups') {
                    try {
                        let data = JSON.parse(value);
                        if (Array.isArray(data)) {
                            // Public chat
                            data.forEach((m, i) => { if (i < data.length - 5) { delete m.files; delete m.file; } });
                            localStorage.setItem(key, JSON.stringify(data.slice(-10)));
                        } else {
                            // Private or Groups (Object)
                            Object.keys(data).forEach(k => {
                                if (Array.isArray(data[k])) {
                                    data[k].forEach((m, i) => { if (i < data[k].length - 5) { delete m.files; delete m.file; } });
                                    data[k] = data[k].slice(-10);
                                }
                            });
                            localStorage.setItem(key, JSON.stringify(data));
                        }
                        return true;
                    } catch (e3) {
                        localStorage.removeItem(key); // Last resort: wipe the key
                        return true;
                    }
                }
                return false;
            }
        }
    },

    generateNexusID: () => {
        const segments = [];
        for(let i=0; i<3; i++) {
            segments.push(Math.random().toString(36).substring(2, 6).toUpperCase());
        }
        return `NX-${segments.join('-')}`;
    },

    register: (username, email, password) => {
        const users = Auth.getUsers();
        const lowName = username.toLowerCase();
        
        if (users[lowName]) {
            return { success: false, message: "CET IDENTIFIANT NEXUS EST DÉJÀ RÉSERVÉ." };
        }

        // Email validation (simple)
        if (email && !email.includes('@')) {
            return { success: false, message: "ADRESSE E-MAIL INVALIDE." };
        }
        
        const isMaudit = lowName === 'maudit';
        const userId = isMaudit ? CREATOR_ID : Auth.generateNexusID();
        
        users[lowName] = {
            id: userId,
            username: lowName,
            displayName: username,
            password: password, 
            email: email || '',
            phone: '',
            bio: isMaudit ? 'Architecte Suprême du Nexus.' : '',
            avatar: '',
            banner: '',
            status: 'online',
            customStatus: '',
            level: isMaudit ? 999 : 1,
            xp: 0,
            coins: isMaudit ? 999999 : 50, 
            role: isMaudit ? 'creator' : 'user', 
            isAdmin: isMaudit, 
            createdAt: new Date().toISOString(),
            friends: [],
            friendRequests: [],
            blocked: [],
            boughtThemes: [
                'theme-cyberpunk', 'theme-inferno', 'theme-emerald', 
                'theme-void', 'theme-solar', 'theme-glacier', 
                'theme-sakura', 'theme-midnight', 'theme-blood-moon',
                'theme-phantom', 'theme-starlight', 'theme-gold-rush',
                'theme-matrix-code', 'theme-nebula-v2'
            ],
            activeTheme: 'theme-cyberpunk',
            ips: [],
            devices: [],
            connectionHistory: [{
                timestamp: Date.now(),
                action: 'creation',
                details: isMaudit ? 'Initialisation du Noyau Créateur' : 'Initialisation du profil Nexus'
            }],
            notifications: [{
                id: Date.now(),
                type: 'system',
                from: 'NEXUS',
                text: isMaudit ? 'Bienvenue, Créateur. Le système est sous votre contrôle.' : 'Bienvenue dans la Matrice. Votre identité a été synchronisée.',
                timestamp: Date.now(),
                read: false
            }],
            stats: {
                timeSpentOnline: 0,
                messagesSent: 0,
                lastSessionStart: Date.now(),
                activity: {},
                levelsPerDay: {},
                coinsPerDay: {},
            },
            settings: {
                notificationsDisabled: false,
                levelUpNotifsDisabled: false,
                privateStats: false,
                twoFactorEnabled: false,
                nitroActive: isMaudit,
                privacy: {
                    dmFromEveryone: true,
                    friendRequestsEveryone: true,
                    contentFilter: 'medium'
                },
                appearance: {
                    fontSize: 14,
                    zoom: 100,
                    messageSpacing: 10,
                    theme: 'dark'
                },
                voice: {
                    inputDevice: 'default',
                    outputDevice: 'default',
                    inputVolume: 100,
                    outputVolume: 100,
                    noiseSuppression: true,
                    echoCancellation: true
                }
            }
        };

        if (Auth.saveUsers(users)) {
            return { success: true, message: isMaudit ? "ACCÈS CRÉATEUR INITIALISÉ." : "SYNCHRONISATION RÉUSSIE." };
        } else {
            return { success: false, message: "ERREUR DE STOCKAGE CRITIQUE." };
        }
    },

    login: (username, password) => {
        const lowName = username.toLowerCase();
        const users = Auth.getUsers();
        
        // Anti-data leakage: ensure we start fresh
        localStorage.removeItem('nexus_current_user');

        const user = users[lowName];

        if (!user) {
            return { success: false, message: "IDENTITÉ INCONNUE DANS LA MATRICE." };
        }

        if (user.password !== password) {
            return { success: false, message: "CODE D'ACCÈS INVALIDE." };
        }

        // Ban/Kick checks (Creator bypasses these)
        const isCreator = Auth.isCreator(user);
        
        if (!isCreator) {
            if (user.isBanned) {
                return { success: false, message: "VOTRE ACCÈS AU NEXUS A ÉTÉ DÉFINITIVEMENT RÉVOQUÉ.", isBanned: true };
            }
            if (user.kickUntil && user.kickUntil > Date.now()) {
                return { success: false, message: "ACCÈS TEMPORAIREMENT BLOQUÉ.", kickUntil: user.kickUntil };
            }
        }

        // Success - update session data
        user.status = 'online';
        user.stats = user.stats || {
            timeSpentOnline: 0,
            messagesSent: 0,
            lastSessionStart: Date.now(),
            activity: {},
            levelsPerDay: {},
            coinsPerDay: {},
        };
        user.stats.lastSessionStart = Date.now();
        
        // Track IP and Device
        const mockIp = '192.168.1.' + Math.floor(Math.random() * 255);
        if (!user.ips) user.ips = [];
        if (!user.ips.includes(mockIp)) user.ips.push(mockIp);
        
        const device = navigator.userAgent.split(')')[0].split('(')[1] || 'Appareil Inconnu';
        if (!user.devices) user.devices = [];
        const deviceIndex = user.devices.findIndex(d => d.name === device);
        if (deviceIndex === -1) user.devices.push({ name: device, lastSeen: Date.now() });
        else user.devices[deviceIndex].lastSeen = Date.now();

        if (!user.connectionHistory) user.connectionHistory = [];
        user.connectionHistory.unshift({
            timestamp: Date.now(),
            ip: mockIp,
            device: device,
            action: 'login'
        });
        user.connectionHistory = user.connectionHistory.slice(0, 50);

        // Ensure creator/admin rights are strictly applied
        if (isCreator) {
            user.isAdmin = true;
            user.role = 'creator';
            if (user.username === 'maudit') user.id = CREATOR_ID;
            user.settings.nitroActive = true;
            // Unlock all themes for creator
            user.boughtThemes = [
                'theme-cyberpunk', 'theme-inferno', 'theme-emerald', 
                'theme-void', 'theme-solar', 'theme-glacier', 
                'theme-sakura', 'theme-midnight', 'theme-blood-moon',
                'theme-phantom', 'theme-starlight', 'theme-gold-rush',
                'theme-matrix-code', 'theme-nebula-v2'
            ];
        }

        users[lowName] = user;
        Auth.saveUsers(users);
        Auth.setCurrentUser(user);

        return { success: true };
    },

    changeUsername: (newUsername) => {
        const currentUser = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!currentUser) return { success: false, message: "Non connecté." };

        const userData = users[currentUser.username];
        const now = Date.now();
        const cooldown = 14 * 24 * 60 * 60 * 1000; // 14 days

        if (userData.lastUsernameChange && (now - userData.lastUsernameChange < cooldown)) {
            const daysLeft = Math.ceil((cooldown - (now - userData.lastUsernameChange)) / (24 * 60 * 60 * 1000));
            return { success: false, message: `Changement possible dans ${daysLeft} jours.` };
        }

        const usernameRegex = /^[a-z0-9_.]+$/;
        if (!usernameRegex.test(newUsername)) {
            return { success: false, message: "Format invalide (minuscules, chiffres, _ ou .)." };
        }

        if (users[newUsername]) return { success: false, message: "Ce nom est déjà utilisé." };

        // Process rename
        const oldUsername = currentUser.username;
        users[newUsername] = { ...userData, username: newUsername, lastUsernameChange: now };
        delete users[oldUsername];

        // Update friends and friend requests in other accounts
        Object.values(users).forEach(u => {
            if (u.friends.includes(oldUsername)) {
                u.friends = u.friends.map(f => f === oldUsername ? newUsername : f);
            }
            if (u.friendRequests.includes(oldUsername)) {
                u.friendRequests = u.friendRequests.map(f => f === oldUsername ? newUsername : f);
            }
            if (u.blocked && u.blocked.includes(oldUsername)) {
                u.blocked = u.blocked.map(f => f === oldUsername ? newUsername : f);
            }
        });

        Auth.saveUsers(users);
        Auth.setCurrentUser(users[newUsername]);
        return { success: true, message: "Nom d'utilisateur mis à jour !" };
    },

    transferCoins: (targetUsername, amount) => {
        const currentUser = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!currentUser) return { success: false, message: "Non connecté." };

        const userData = users[currentUser.username];
        const targetData = users[targetUsername];
        if (!targetData) return { success: false, message: "Destinataire introuvable." };
        if (!userData.friends.includes(targetUsername)) return { success: false, message: "Vous devez être amis." };
        
        amount = parseInt(amount);
        if (isNaN(amount) || amount <= 0) return { success: false, message: "Montant invalide." };
        if (userData.coins < amount) return { success: false, message: "Solde insuffisant." };

        const now = Date.now();
        const currentMonth = new Date().getMonth();
        const lastTransferMonth = userData.lastMonthlyTransfer ? new Date(userData.lastMonthlyTransfer).getMonth() : -1;

        if (currentMonth !== lastTransferMonth) {
            userData.monthlyTransferAmount = 0;
        }

        if (userData.monthlyTransferAmount + amount > 2000) {
            const remaining = 2000 - userData.monthlyTransferAmount;
            return { success: false, message: `Limite mensuelle atteinte. Reste : ${remaining} coins.` };
        }

        // Execute transfer
        userData.coins -= amount;
        targetData.coins = (targetData.coins || 0) + amount;
        userData.monthlyTransferAmount += amount;
        userData.lastMonthlyTransfer = now;

        // Add notification for recipient
        Auth.addNotification(targetUsername, {
            type: 'transfer',
            from: currentUser.username,
            text: `Vous a envoyé ${amount} coins !`,
            timestamp: now
        });

        Auth.saveUsers(users);
        Auth.setCurrentUser(userData);
        return { success: true, message: `${amount} coins transférés à ${targetUsername} !` };
    },

    toggleAdmin: (targetUsername) => {
        const currentUser = Auth.getCurrentUser();
        const users = Auth.getUsers();
        // Only the creator (by ID) can toggle admin perms
        if (!currentUser || !Auth.isCreator(currentUser)) return { success: false, message: "Action non autorisée." };
        
        const targetUser = users[targetUsername];
        if (!targetUser) return { success: false, message: "Utilisateur introuvable." };
        
        if (Auth.isCreator(targetUser)) return { success: false, message: "Impossible de modifier le créateur." };

        targetUser.isAdmin = !targetUser.isAdmin;
        Auth.saveUsers(users);
        return { success: true, message: targetUser.isAdmin ? "Permissions admin accordées." : "Permissions admin retirées." };
    },

    deletePrivateMessage: (chatKey, msgId) => {
        const user = Auth.getCurrentUser();
        if (!user) return { success: false };
        
        let allPrivate = Auth.getPrivateMessages();
        if (!allPrivate[chatKey]) return { success: false };

        const msg = allPrivate[chatKey].find(m => m.id.toString() === msgId.toString());
        if (msg && (msg.from.toLowerCase() === user.username.toLowerCase() || user.isAdmin)) {
            allPrivate[chatKey] = allPrivate[chatKey].filter(m => m.id.toString() !== msgId.toString());
            localStorage.setItem('nexus_private_chat', JSON.stringify(allPrivate));
            return { success: true };
        }
        return { success: false, message: "Action non autorisée." };
    },

    logout: () => {
        const user = Auth.getCurrentUser();
        if (user) {
            const users = Auth.getUsers();
            const userData = users[user.username];
            if (userData) {
                userData.status = 'offline';
                // Update time spent
                if (userData.stats && userData.stats.lastSessionStart) {
                    const sessionTime = Date.now() - userData.stats.lastSessionStart;
                    userData.stats.timeSpentOnline += sessionTime;
                }
                userData.connectionHistory = userData.connectionHistory || [];
                userData.connectionHistory.unshift({
                    timestamp: Date.now(),
                    action: 'logout'
                });
                Auth.saveUsers(users);
            }
        }
        localStorage.removeItem('nexus_current_user');
        window.location.href = 'auth.html';
    },

    // --- STATS & LOGS ---
    trackActivity: (username, type = 'message', value = 1) => {
        const users = Auth.getUsers();
        const user = users[username.toLowerCase()];
        if (!user) return;

        const today = new Date().toISOString().split('T')[0];
        
        if (type === 'message') {
            user.stats.messagesSent += value;
            user.stats.activity[today] = (user.stats.activity[today] || 0) + value;
        } else if (type === 'level') {
            user.stats.levelsPerDay[today] = (user.stats.levelsPerDay[today] || 0) + value;
        } else if (type === 'coins') {
            user.stats.coinsPerDay[today] = (user.stats.coinsPerDay[today] || 0) + value;
        }

        Auth.saveUsers(users);
        
        // Update current user if it's the same
        const current = Auth.getCurrentUser();
        if (current && current.username.toLowerCase() === username.toLowerCase()) {
            Auth.setCurrentUser(user);
        }
    },

    // --- CHAT SYSTEM ---
    getPublicMessages: () => JSON.parse(localStorage.getItem('nexus_public_chat') || '[]'),
    sendPublicMessage: (text, replyToId = null, files = null, type = 'text', callId = null) => {
        const user = Auth.getCurrentUser();
        if (!user) return;
        
        const messages = Auth.getPublicMessages();
        const newMsg = {
            id: Date.now(),
            user: user.username.toLowerCase(),
            text: text,
            files: files, // Array of files
            type: type, // 'text' or 'call'
            callId: callId,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
            replyTo: replyToId
        };
        messages.push(newMsg);
        
        // Dynamic slicing based on data size rather than count to avoid reset
        let chatData = JSON.stringify(messages);
        let sliceCount = 50;
        
        // If data is too large, aggressively slice but keep at least 10 messages
        while (chatData.length > 2 * 1024 * 1024 && sliceCount > 10) {
            sliceCount -= 5;
            chatData = JSON.stringify(messages.slice(-sliceCount));
        }

        if (!Auth.safeStorageSet('nexus_public_chat', chatData)) {
            // If it still fails, emergency purge
            localStorage.setItem('nexus_public_chat', JSON.stringify(messages.slice(-5)));
            return { success: false, message: "ESPACE SATURÉ : NETTOYAGE D'URGENCE EFFECTUÉ." };
        }
        
        // AI Moderation Simulation
        const toxicWords = ['insulte', 'toxic', 'cheat', 'hack', 'spam'];
        if (text && toxicWords.some(word => text.toLowerCase().includes(word))) {
            const aiLogs = JSON.parse(localStorage.getItem('nexus_ai_logs') || '[]');
            aiLogs.unshift({
                id: Date.now(),
                user: user.username,
                text: text,
                reason: 'Contenu suspect détecté',
                timestamp: Date.now()
            });
            Auth.safeStorageSet('nexus_ai_logs', JSON.stringify(aiLogs.slice(0, 20)));
        }

        // Handle mentions and replies notifications
        const mentions = text ? text.match(/@(\w+)/g) : null;
        if (mentions) {
            mentions.forEach(m => {
                const target = m.substring(1).toLowerCase();
                Auth.addNotification(target, {
                    type: 'mention',
                    from: user.username,
                    text: text || "A envoyé des fichiers",
                    timestamp: Date.now()
                });
            });
        }
        if (replyToId) {
            const repliedMsg = messages.find(m => m.id.toString() === replyToId.toString());
            if (repliedMsg && repliedMsg.user !== user.username) {
                Auth.addNotification(repliedMsg.user, {
                    type: 'reply',
                    from: user.username,
                    text: text || "A répondu avec des fichiers",
                    timestamp: Date.now()
                });
            }
        }
        return { success: true };
    },

    editPublicMessage: (msgId, newText) => {
        const user = Auth.getCurrentUser();
        if (!user) return;
        
        const messages = Auth.getPublicMessages();
        const msg = messages.find(m => m.id === msgId);
        
        if (msg && msg.user === user.username.toLowerCase()) {
            const now = Date.now();
            if (now - msg.timestamp < 15 * 60 * 1000) { // 15 mins
                msg.text = newText;
                msg.edited = true;
                localStorage.setItem('nexus_public_chat', JSON.stringify(messages));
                return { success: true };
            }
            return { success: false, message: "Délai d'édition dépassé (15 min)." };
        }
        return { success: false, message: "Action non autorisée." };
    },

    deletePublicMessage: (msgId) => {
        const user = Auth.getCurrentUser();
        if (!user) return;
        
        let messages = Auth.getPublicMessages();
        const msg = messages.find(m => m.id.toString() === msgId.toString());
        
        if (msg && (msg.user === user.username.toLowerCase() || Auth.hasPermission(user, 'moderator'))) {
            const details = msg.user === user.username.toLowerCase() ? 'Self-delete' : `Deleted by ${user.username}`;
            Auth.addAdminLog('MESSAGE_DELETE', msg.user, `Msg: "${msg.text?.substring(0, 20)}..." | ${details}`);
            
            messages = messages.filter(m => m.id.toString() !== msgId.toString());
            localStorage.setItem('nexus_public_chat', JSON.stringify(messages));
            return { success: true };
        }
        return { success: false, message: "Action non autorisée." };
    },

    clearPublicChat: () => {
        const user = Auth.getCurrentUser();
        if (!user || !Auth.hasPermission(user, 'admin')) return { success: false };
        
        localStorage.setItem('nexus_public_chat', '[]');
        Auth.addAdminLog('CHAT_CLEAR', 'public', 'Salon vidé par l\'administrateur');
        return { success: true };
    },

    deleteUserMessages: (targetUsername) => {
        const user = Auth.getCurrentUser();
        if (!user || !Auth.hasPermission(user, 'admin')) return { success: false };
        
        let messages = Auth.getPublicMessages();
        const initialCount = messages.length;
        messages = messages.filter(m => m.user.toLowerCase() !== targetUsername.toLowerCase());
        const deletedCount = initialCount - messages.length;
        
        localStorage.setItem('nexus_public_chat', JSON.stringify(messages));
        Auth.addAdminLog('USER_MESSAGES_PURGE', targetUsername, `${deletedCount} messages supprimés`);
        return { success: true, count: deletedCount };
    },

    setSlowmode: (seconds) => {
        const user = Auth.getCurrentUser();
        if (!user || !Auth.hasPermission(user, 'moderator')) return { success: false };
        localStorage.setItem('nexus_slowmode', seconds);
        Auth.addAdminLog('SLOWMODE_CHANGE', 'public', `Délai fixé à ${seconds}s`);
        return { success: true };
    },

    getSlowmode: () => parseInt(localStorage.getItem('nexus_slowmode') || '0'),

    addNotification: (username, notification) => {
        const users = Auth.getUsers();
        if (!users[username]) return;
        
        if (!users[username].notifications) users[username].notifications = [];
        if (users[username].settings?.notificationsDisabled) return;
        
        users[username].notifications.push({
            id: Date.now() + Math.random(),
            ...notification,
            read: false
        });
        Auth.saveUsers(users);
    },

    clearNotifications: () => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (user && users[user.username]) {
            users[user.username].notifications = [];
            Auth.saveUsers(users);
            Auth.setCurrentUser(users[user.username]);
        }
    },

    getPrivateMessages: () => JSON.parse(localStorage.getItem('nexus_private_chat') || '{}'),
    getDMRequests: () => JSON.parse(localStorage.getItem('nexus_dm_requests') || '{}'),
    getGroups: () => JSON.parse(localStorage.getItem('nexus_groups') || '{}'),
    saveGroups: (groups) => Auth.safeStorageSet('nexus_groups', JSON.stringify(groups)),
    
    createGroup: (name, members) => {
        const user = Auth.getCurrentUser();
        if (!user) return { success: false };
        
        const groups = Auth.getGroups();
        const groupId = 'GRP-' + Date.now();
        
        // Members list includes creator
        const allMembers = Array.from(new Set([user.username.toLowerCase(), ...members.map(m => m.toLowerCase())]));
        
        groups[groupId] = {
            id: groupId,
            name: name || "Nouveau Groupe",
            owner: user.username.toLowerCase(),
            members: allMembers,
            createdAt: Date.now(),
            messages: []
        };
        
        Auth.saveGroups(groups);
        
        // Notify members
        members.forEach(m => {
            Auth.addNotification(m.toLowerCase(), {
                type: 'group_invite',
                from: user.username,
                text: `Vous a ajouté au groupe "${name}"`,
                timestamp: Date.now(),
                groupId: groupId
            });
        });
        
        return { success: true, groupId };
    },

    sendGroupMessage: (groupId, text, files = null, replyToId = null, type = 'text', callId = null) => {
        const user = Auth.getCurrentUser();
        if (!user) return { success: false };
        
        const groups = Auth.getGroups();
        const group = groups[groupId];
        if (!group || !group.members.includes(user.username.toLowerCase())) return { success: false };
        
        const newMsg = {
            id: Date.now(),
            from: user.username,
            text: text,
            files: files,
            type: type,
            callId: callId,
            replyTo: replyToId,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now()
        };
        
        group.messages.push({
            ...newMsg,
            seenBy: [user.username.toLowerCase()]
        });
        
        // Dynamic slicing for group messages
        let groupData = JSON.stringify(groups);
        if (groupData.length > 3 * 1024 * 1024) {
            // Aggressively slice the current group's messages
            if (group.messages.length > 10) group.messages = group.messages.slice(-10);
            groupData = JSON.stringify(groups);
        } else if (group.messages.length > 50) {
            group.messages = group.messages.slice(-50);
            groupData = JSON.stringify(groups);
        }

        if (!Auth.safeStorageSet('nexus_groups', groupData)) {
            return { success: false, message: "ESPACE SATURÉ : NETTOYAGE GROUPE REQUIS." };
        }

        // AI Moderation Simulation
        const toxicWords = ['insulte', 'toxic', 'cheat', 'hack', 'spam'];
        if (text && toxicWords.some(word => text.toLowerCase().includes(word))) {
            const aiLogs = JSON.parse(localStorage.getItem('nexus_ai_logs') || '[]');
            aiLogs.unshift({
                id: Date.now(),
                user: user.username,
                text: text,
                reason: `Secteur: ${group.name}`,
                timestamp: Date.now()
            });
            Auth.safeStorageSet('nexus_ai_logs', JSON.stringify(aiLogs.slice(0, 20)));
        }
        
        // Notify other members
        group.members.forEach(m => {
            if (m !== user.username.toLowerCase()) {
                Auth.addNotification(m, {
                    type: 'group_msg',
                    from: user.username,
                    text: `[${group.name}] ${text || "A envoyé des fichiers"}`,
                    timestamp: Date.now(),
                    groupId: groupId
                });
            }
        });

        if (replyToId) {
            const repliedMsg = group.messages.find(m => m.id.toString() === replyToId.toString());
            if (repliedMsg && repliedMsg.from.toLowerCase() !== user.username.toLowerCase()) {
                Auth.addNotification(repliedMsg.from, {
                    type: 'reply',
                    from: user.username,
                    text: text || "A répondu avec des fichiers",
                    timestamp: Date.now()
                });
            }
        }
        
        return { success: true };
    },

    addMemberToGroup: (groupId, username) => {
        const user = Auth.getCurrentUser();
        const groups = Auth.getGroups();
        const group = groups[groupId];
        username = username.toLowerCase();

        if (!group || !group.members.includes(user.username.toLowerCase())) return { success: false, message: "Action non autorisée." };
        if (group.members.includes(username)) return { success: false, message: "Déjà membre." };

        group.members.push(username);
        Auth.saveGroups(groups);

        Auth.addNotification(username, {
            type: 'group_invite',
            from: user.username,
            text: `Vous a ajouté au groupe "${group.name}"`,
            timestamp: Date.now(),
            groupId: groupId
        });

        return { success: true };
    },

    leaveGroup: (groupId) => {
        const user = Auth.getCurrentUser();
        const groups = Auth.getGroups();
        const group = groups[groupId];
        if (!group) return { success: false };

        group.members = group.members.filter(m => m !== user.username.toLowerCase());
        
        if (group.members.length === 0) {
            delete groups[groupId];
        } else if (group.owner === user.username.toLowerCase()) {
            group.owner = group.members[0]; // Transfer ownership
        }

        Auth.saveGroups(groups);
        return { success: true };
    },

    // --- CALL SYSTEM ---
    getCallState: () => JSON.parse(localStorage.getItem('nexus_call_state') || 'null'),
    setCallState: (state) => {
        if (state === null) localStorage.removeItem('nexus_call_state');
        else localStorage.setItem('nexus_call_state', JSON.stringify(state));
        window.dispatchEvent(new Event('storage'));
    },

    startCall: (target, type = 'voice', isGroup = false) => {
        const user = Auth.getCurrentUser();
        const callId = 'CALL-' + Date.now();
        const state = {
            id: callId,
            from: user.username,
            to: target,
            type: type, // 'voice' or 'video'
            status: 'ringing',
            isGroup: isGroup,
            timestamp: Date.now()
        };
        Auth.setCallState(state);

        // Send a "Call Started" message to the chat
        const callMsgText = type === 'video' ? "A démarré un appel vidéo" : "A démarré un appel vocal";
        if (target === 'public') {
            Auth.sendPublicMessage(callMsgText, null, null, 'call', callId);
        } else if (target.startsWith('GRP-')) {
            Auth.sendGroupMessage(target, callMsgText, null, null, 'call', callId);
        } else {
            Auth.sendPrivateMessage(target, callMsgText, null, null, 'call', callId);
        }

        return callId;
    },

    acceptCall: () => {
        const state = Auth.getCallState();
        if (state) {
            state.status = 'active';
            state.acceptedAt = Date.now();
            Auth.setCallState(state);
        }
    },

    endCall: () => {
        Auth.setCallState(null);
    },

    markAsSeen: (chatType, chatId) => {
        const user = Auth.getCurrentUser();
        if (!user) return;
        const username = user.username.toLowerCase();

        if (chatType === 'private') {
            const allPrivate = Auth.getPrivateMessages();
            const chatKey = [username, chatId.toLowerCase()].sort().join('_');
            if (allPrivate[chatKey]) {
                let changed = false;
                allPrivate[chatKey].forEach(msg => {
                    if (msg.to.toLowerCase() === username && !msg.seen) {
                        msg.seen = true;
                        changed = true;
                    }
                });
                if (changed) {
                    localStorage.setItem('nexus_private_chat', JSON.stringify(allPrivate));
                }
            }
        } else if (chatType === 'group') {
            const groups = Auth.getGroups();
            if (groups[chatId]) {
                let changed = false;
                groups[chatId].messages.forEach(msg => {
                    if (!msg.seenBy) msg.seenBy = [];
                    if (!msg.seenBy.includes(username)) {
                        msg.seenBy.push(username);
                        changed = true;
                    }
                });
                if (changed) {
                    Auth.saveGroups(groups);
                }
            }
        }
    },

    sendPrivateMessage: (to, text, files = null, replyToId = null, type = 'text', callId = null) => {
        const user = Auth.getCurrentUser();
        if (!user) return { success: false };
        
        to = to.toLowerCase();
        const from = user.username.toLowerCase();
        const users = Auth.getUsers();
        
        if (!users[to]) return { success: false, message: "Utilisateur introuvable." };
        if (users[to].blocked?.includes(user.username)) return { success: false, message: "Vous avez été bloqué par cet utilisateur." };

        const allPrivate = Auth.getPrivateMessages();
        const chatKey = [from, to].sort().join('_');
        
        const isFriend = users[from].friends.includes(to);
        const dmRequests = Auth.getDMRequests();
        const hasAccepted = dmRequests[chatKey]?.accepted || isFriend;

        if (!hasAccepted) {
            if (!dmRequests[chatKey]) {
                dmRequests[chatKey] = {
                    from: user.username,
                    to: to,
                    text: text || (files ? "A envoyé des fichiers" : ""),
                    files: files,
                    type: type,
                    callId: callId,
                    replyTo: replyToId,
                    timestamp: Date.now(),
                    accepted: false
                };
                localStorage.setItem('nexus_dm_requests', JSON.stringify(dmRequests));
                
                Auth.addNotification(to, {
                    type: 'dm_request',
                    from: user.username,
                    text: "Souhaite vous envoyer un message privé.",
                    timestamp: Date.now()
                });
                return { success: true, message: "Demande de message envoyée.", isRequest: true };
            }
            return { success: false, message: "Une demande est déjà en attente." };
        }

        if (!allPrivate[chatKey]) allPrivate[chatKey] = [];
        
        allPrivate[chatKey].push({
            id: Date.now(),
            from: user.username,
            to: to,
            text: text,
            files: files,
            type: type,
            callId: callId,
            replyTo: replyToId,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
            seen: false
        });

        // Auto-slice private messages
        if (allPrivate[chatKey].length > 30) allPrivate[chatKey] = allPrivate[chatKey].slice(-30);
        
        if (!Auth.safeStorageSet('nexus_private_chat', JSON.stringify(allPrivate))) {
            return { success: false, message: "CRITICAL: Espace saturé." };
        }
        
        Auth.addNotification(to, {
            type: 'dm',
            from: user.username,
            text: text || "A envoyé des fichiers",
            timestamp: Date.now()
        });

        if (replyToId) {
            const repliedMsg = allPrivate[chatKey].find(m => m.id.toString() === replyToId.toString());
            if (repliedMsg && repliedMsg.from.toLowerCase() !== user.username.toLowerCase()) {
                Auth.addNotification(repliedMsg.from, {
                    type: 'reply',
                    from: user.username,
                    text: text || "A répondu avec des fichiers",
                    timestamp: Date.now()
                });
            }
        }

        return { success: true };
    },

    acceptDM: (chatKey) => {
        const dmRequests = Auth.getDMRequests();
        if (dmRequests[chatKey]) {
            dmRequests[chatKey].accepted = true;
            localStorage.setItem('nexus_dm_requests', JSON.stringify(dmRequests));
            
            // Move initial message to private chat
            const allPrivate = Auth.getPrivateMessages();
            const req = dmRequests[chatKey];
            if (!allPrivate[chatKey]) allPrivate[chatKey] = [];
            allPrivate[chatKey].push({
                id: req.timestamp,
                from: req.from,
                to: req.to,
                text: req.text,
                file: req.file,
                type: req.type || 'text',
                callId: req.callId,
                time: new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                timestamp: req.timestamp
            });
            localStorage.setItem('nexus_private_chat', JSON.stringify(allPrivate));
            return true;
        }
        return false;
    },

    rejectDM: (chatKey) => {
        const dmRequests = Auth.getDMRequests();
        if (dmRequests[chatKey]) {
            delete dmRequests[chatKey];
            localStorage.setItem('nexus_dm_requests', JSON.stringify(dmRequests));
            return true;
        }
        return false;
    },

    buyTheme: (themeId, price) => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!user || !users[user.username]) return { success: false, message: "Erreur d'accès." };
        
        const userData = users[user.username];
        if (userData.coins < price) return { success: false, message: "Crédits insuffisants." };
        
        if (!userData.boughtThemes) userData.boughtThemes = ['theme-cyberpunk'];
        if (userData.boughtThemes.includes(themeId)) return { success: false, message: "Thème déjà acquis." };
        
        userData.coins -= price;
        userData.boughtThemes.push(themeId);
        Auth.saveUsers(users);
        Auth.setCurrentUser(userData);
        return { success: true, message: "Thème débloqué !" };
    },

    buyNitro: () => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!user || !users[user.username]) return { success: false, message: "Non connecté." };
        
        const userData = users[user.username];
        const nitroPrice = 10000; // 10k coins for 1 month
        
        if (userData.coins < nitroPrice) return { success: false, message: "Solde insuffisant (10,000 coins requis)." };
        
        const now = Date.now();
        const duration = 30 * 24 * 60 * 60 * 1000; // 30 days
        
        if (userData.nitroUntil && userData.nitroUntil > now) {
            userData.nitroUntil += duration;
        } else {
            userData.nitroUntil = now + duration;
        }
        
        userData.coins -= nitroPrice;
        Auth.saveUsers(users);
        Auth.setCurrentUser(userData);
        return { success: true, message: "NEXUS BOOST ACTIVÉ ! MERCI POUR VOTRE SOUTIEN." };
    },

    selectTheme: (themeId) => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!user || !users[user.username]) return;
        
        const userData = users[user.username];
        if (userData.boughtThemes && userData.boughtThemes.includes(themeId)) {
            userData.activeTheme = themeId;
            Auth.saveUsers(users);
            Auth.setCurrentUser(userData);
            return true;
        }
        return false;
    },

    // --- FRIENDS SYSTEM ---
    sendFriendRequest: (to) => {
        const user = Auth.getCurrentUser();
        if (!user || user.username === to) return;
        
        const users = Auth.getUsers();
        if (!users[to]) return { success: false, message: "Utilisateur introuvable." };
        
        if (users[to].friendRequests.includes(user.username) || users[to].friends.includes(user.username)) {
            return { success: false, message: "Demande déjà envoyée ou déjà amis." };
        }
        
        users[to].friendRequests.push(user.username);

        // Notification for recipient
        Auth.addNotification(to, {
            type: 'friend_request',
            from: user.username,
            text: "Vous a envoyé une demande d'amitié.",
            timestamp: Date.now()
        });

        Auth.saveUsers(users);
        return { success: true, message: "Demande envoyée !" };
    },

    acceptFriendRequest: (from) => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        
        const currentUserData = users[user.username];
        if (!currentUserData.friendRequests.includes(from)) return;
        
        // Remove from requests
        currentUserData.friendRequests = currentUserData.friendRequests.filter(r => r !== from);
        
        // Add to friends for both
        if (!currentUserData.friends.includes(from)) currentUserData.friends.push(from);
        if (!users[from].friends.includes(user.username)) users[from].friends.push(user.username);
        
        Auth.saveUsers(users);
        Auth.setCurrentUser(currentUserData); // Sync local session
    },

    removeFriend: (username) => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!user || !users[user.username] || !users[username]) return;

        users[user.username].friends = users[user.username].friends.filter(f => f !== username);
        users[username].friends = users[username].friends.filter(f => f !== user.username);

        Auth.saveUsers(users);
        Auth.setCurrentUser(users[user.username]);
    },

    blockUser: (username) => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!user || !users[user.username]) return;

        if (!users[user.username].blocked) users[user.username].blocked = [];
        if (!users[user.username].blocked.includes(username)) {
            users[user.username].blocked.push(username);
            // Also remove from friends if blocked
            Auth.removeFriend(username);
        }

        Auth.saveUsers(users);
        Auth.setCurrentUser(users[user.username]);
    },

    unblockUser: (username) => {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        if (!user || !users[user.username]) return;

        if (users[user.username].blocked) {
            users[user.username].blocked = users[user.username].blocked.filter(b => b !== username);
        }

        Auth.saveUsers(users);
        Auth.setCurrentUser(users[user.username]);
    },

    // --- LEADERBOARD SYSTEM ---
    getLeaderboard: (type) => {
        const users = Object.values(Auth.getUsers());
        if (type === 'level') {
            return users
                .sort((a, b) => (b.xp || 0) - (a.xp || 0))
                .slice(0, 100);
        } else {
            return users
                .sort((a, b) => (b.coins || 0) - (a.coins || 0))
                .slice(0, 100);
        }
    },

    getUserRank: (username, type) => {
        const sorted = Auth.getLeaderboard(type);
        const rank = sorted.findIndex(u => u.username === username);
        return rank !== -1 ? rank + 1 : '>100';
    }
};

// Auto-sync user data from "DB" to session if changed elsewhere
window.addEventListener('storage', (e) => {
    if (e.key === 'nexus_users') {
        const user = Auth.getCurrentUser();
        if (user) {
            const users = Auth.getUsers();
            if (users[user.username]) {
                Auth.setCurrentUser(users[user.username]);
            }
        }
    }
});
