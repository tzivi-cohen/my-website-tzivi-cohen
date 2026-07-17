document.addEventListener('DOMContentLoaded', function() {
    var form = document.getElementById('registerForm');
    if (!form) return;
    form.onsubmit = function(e) {
        e.preventDefault(); 
        var formData = new FormData(form);
        var name = formData.get('fullName');
        var email = formData.get('email');
        var phone = formData.get('tel');
        var pass = formData.get('password');
        var role = document.getElementById('roleDonor').checked ? "donor" : "parent";
        var kidName = formData.get('nameChild') || "";
        var kidAge = formData.get('ageChild') || "";
        var desc = formData.get('details') || "";
        var phoneRegex = /^05\d{8}$/;
        if (!phoneRegex.test(phone)) {
            showTempMessage("מספר הטלפון אינו תקין (חייב להתחיל ב-05 ולהכיל 10 ספרות)", "red");
            return;
        }
        if (email.indexOf('@') === -1) {
            showTempMessage("כתובת המייל אינה תקינה", "red");
            return;
        }
        var list = getDB('users');
        var exists = false;
        for (var i = 0; i < list.length; i++) {
            if (list[i].email === email) {
                exists = true;
                break;
            }
        }
        if (exists) {
            showTempMessage("מייל זה כבר קיים במערכת", "red");
            return;
        }
        var newUser = {
            id: list.length + 1,
            user_role: role,
            userName: name,
            email: email,
            tel: phone,
            password: pass,
            nameChild: kidName,
            ageChild: kidAge,
            details: desc,
            isAdmin: false,
            acts: [],
            dons: []
        };
        list.push(newUser);
        setDB('users', list);
        setCurUser(newUser);
        showTempMessage("הרשמתך בוצעה בהצלחה! מועבר לדף הבית...", "green");
        setTimeout(function() {
            window.location.href = "../index.html";
        }, 2000);
    };
});
function showTempMessage(text, color) {
    var msgBox = document.getElementById('error-message-box');
    if (!msgBox) {
        msgBox = document.createElement('div');
        msgBox.id = 'error-message-box';
        msgBox.style.padding = '10px';
        msgBox.style.marginTop = '15px';
        msgBox.style.borderRadius = '5px';
        msgBox.style.textAlign = 'center';
        msgBox.style.fontWeight = 'bold';
        document.getElementById('registerForm').appendChild(msgBox);
    }
    msgBox.innerText = text;
    msgBox.style.background = color === 'red' ? '#ffcdd2' : '#c8e6c9';
    msgBox.style.color = color === 'red' ? '#c62828' : '#2e7d32';
    msgBox.style.display = 'block';
}