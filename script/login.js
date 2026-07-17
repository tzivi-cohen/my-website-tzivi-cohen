document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('loginMessage');
    if (loginForm) {
        loginForm.onsubmit = function(event) {
            event.preventDefault();
            const myForm = new FormData(loginForm);
            const userEmail = myForm.get('email');
            const userPass = myForm.get('password');
            const allUsers = JSON.parse(localStorage.getItem('users')) || [];
            let matchingUser = null;
            for (let i = 0; i < allUsers.length; i++) {
                if (allUsers[i].email === userEmail && allUsers[i].password === userPass) {
                    matchingUser = allUsers[i];
                    break;
                }
            }
            if (matchingUser) {
                errorMsg.style.color = "green";
                errorMsg.innerText = "המתן, כניסה לחשבון...";             
                localStorage.setItem('currentUser', JSON.stringify(matchingUser));
                setTimeout(function() {
                    window.location.href = "../index.html"; 
                }, 1500);
            } else {
                errorMsg.style.color = "red";
                errorMsg.innerHTML = "שם משתמש או סיסמה לא נכונים.";
            }
        };
    }
});