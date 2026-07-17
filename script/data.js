function getDB(key) {
    var val = localStorage.getItem(key);
    if (!val) return [];
    return JSON.parse(val);
}
function setDB(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
function getCurUser() {
    var val = localStorage.getItem('currentUser');
    if (!val) return null;
    return JSON.parse(val);
}
function setCurUser(user) {
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser');
    }
}
document.addEventListener('DOMContentLoaded', function() {  
    var users = getDB('users');
    if (users.length === 0) {
        users.push({
            id: 1,
            userName: "ציבי מנהל העמותה",
            email: "admin@gmail.com",
            password: "123456",
            tel: "0534134130",
            isAdmin: true,
            user_role: "admin",
            acts: [],
            dons: []
        });
        setDB('users', users);
    }
    var acts = getDB('activities');
    if (acts.length === 0) {
        acts.push({ 
            id: 1, 
            title: "נופשון חנוכה חווייתי", 
            text: "שלושה ימים מלאים בפעילויות, סדנאות יצירה וארוחות חמות לילדים.", 
            price: 150,
            date: "2026-12-15",
            soldOut: false
        });
        acts.push({ 
            id: 2, 
            title: "מועדונית חופשת הקיץ", 
            text: "מועדונית קיץ מותאמת הכוללת ליווי צמוד של מתנדבות.", 
            price: 350,
            date: "2026-08-01",
            soldOut: false
        });
        acts.push({ 
            id: 3, 
            title: "יום טיול ואטרקציות קיץ", 
            text: "נסיעה מאורגנת באוטובוסים מונגשים לפארקים חווייתים.", 
            price: 80,
            date: "2025-07-10",
            soldOut: true
        });
        setDB('activities', acts);
    }

    updateMenu();
    startClock(); 
});
function updateMenu() {
    var user = getCurUser();
    var adminLink = document.getElementById('nav-admin');
    var profileLink = document.getElementById('nav-profile');
    var authDiv = document.querySelector('.auth-buttons');
    if (!user) {
        if (adminLink) adminLink.style.display = 'none';
        if (profileLink) profileLink.style.display = 'none';
    } else {
        if (profileLink) {
            profileLink.style.display = user.isAdmin ? 'none' : 'block';
        }
        if (adminLink) {
            adminLink.style.display = user.isAdmin ? 'block' : 'none';
        }
    }
    if (authDiv) {
        if (user) {
            authDiv.innerHTML = 'שלום, ' + user.userName + ' <button id="btn-logout" class="btn btn-outline" style="cursor: pointer; margin-right: 10px; padding: 5px 10px;">התנתק</button>';
            document.getElementById('btn-logout').onclick = function() {
                setCurUser(null);
                alert("התנתקת בהצלחה.");
                var inPages = window.location.pathname.indexOf('pages/') !== -1;
                window.location.href = inPages ? '../index.html' : 'index.html';
            };
        } else {
            var inPages = window.location.pathname.indexOf('pages/') !== -1;
            var path = inPages ? 'login.html' : 'pages/login.html';
            authDiv.innerHTML = '<a href="' + path + '" id="btn-login" class="btn btn-outline">התחברות</a>';
        }
    }
}
function startClock() {
    var clockDiv = document.createElement('div');
    clockDiv.id = 'site-clock';
    clockDiv.style.position = 'fixed';
    clockDiv.style.bottom = '10px';
    clockDiv.style.left = '10px';
    clockDiv.style.background = 'rgba(0, 77, 64, 0.8)';
    clockDiv.style.color = '#fff';
    clockDiv.style.padding = '5px 10px';
    clockDiv.style.borderRadius = '5px';
    clockDiv.style.fontSize = '0.85rem';
    clockDiv.style.zIndex = '1000';
    document.body.appendChild(clockDiv);
    setInterval(function() {
        var now = new Date();
        clockDiv.innerText = now.toLocaleTimeString('he-IL');
    }, 1000);
}
