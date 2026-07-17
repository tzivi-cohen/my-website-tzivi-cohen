document.addEventListener('DOMContentLoaded', function() {
    var titleEl = document.getElementById('det-title');
    if (!titleEl) return;
    var params = new URLSearchParams(window.location.search);
    var actId = parseInt(params.get('id'));
    var acts = getDB('activities');
    var found = null;
    for (var i = 0; i < acts.length; i++) {
        if (acts[i].id === actId) {
            found = acts[i];
            break;
        }
    }
    if (!found) {
        titleEl.innerText = "הפעילות לא נמצאה במערכת";
        document.getElementById('btn-det-register').style.display = 'none';
        return;
    }
    titleEl.innerText = found.title;
    document.getElementById('det-text').innerText = found.text;
    document.getElementById('det-price').innerText = "מחיר: ₪" + found.price;
    document.getElementById('det-date').innerText = "תאריך האירוע: " + found.date;
    var regBtn = document.getElementById('btn-det-register');
    var msgEl = document.getElementById('register-msg');
    var curUser = getCurUser();
    var today = new Date().toISOString().split('T')[0];
    if (found.soldOut) {
        regBtn.disabled = true;
        regBtn.style.backgroundColor = "gray";
        msgEl.innerText = "ההרשמה סגורה - אזלו המקומות!";
    } else if (found.date < today) {
        regBtn.disabled = true;
        regBtn.style.backgroundColor = "gray";
        msgEl.innerText = "לא ניתן להירשם - הפעילות כבר עברה.";
    } else if (curUser && curUser.user_role !== 'parent') {
        regBtn.disabled = true;
        regBtn.style.backgroundColor = "gray";
        msgEl.innerText = "שימו לב: הרשמה לפעילויות מיועדת להורים בלבד!";
    }
    regBtn.onclick = function() {
        if (!curUser) {
            alert("עליך להתחבר קודם כדי להירשם!");
            window.location.href = "login.html";
            return;
        }
        if (curUser.user_role !== 'parent') {
            alert("רק הורים רשאים לרשום ילדים לפעילות.");
            return;
        }
        if (!curUser.acts) {
            curUser.acts = [];
        }
        if (curUser.acts.indexOf(found.id) !== -1) {
            alert("כבר נרשמת לפעילות זו!");
            return;
        }
        curUser.acts.push(found.id);
        setCurUser(curUser);
        var allUsers = getDB('users');
        for (var j = 0; j < allUsers.length; j++) {
            if (allUsers[j].email === curUser.email) {
                allUsers[j] = curUser;
                break;
            }
        }
        setDB('users', allUsers);
        alert("נרשמת בהצלחה לפעילות: " + found.title);
        window.location.href = "profile.html";
    };
});