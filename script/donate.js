document.addEventListener('DOMContentLoaded', function() {
    var user = getCurUser();
    if (!user) {
        alert("עליך להתחבר קודם כדי לתרום!");
        window.location.href = "login.html"; 
        return; 
    }
    if (user.isAdmin) {
        alert("גישה חסומה: מנהל מערכת אינו יכול לבצע תרומות!");
        window.location.href = "admin.html"; 
        return;
    }
    var form = document.getElementById('donationForm');
    if (!form) return;
    form.onsubmit = function(e) {
        e.preventDefault();
        var numInput = form.querySelector('input[type="number"]').value;
        var amount = parseInt(numInput, 10);
        var target = form.querySelector('select').value;
        if (isNaN(amount) || amount <= 0) {
            alert("נא להזין סכום תקין");
            return;
        }
        var receipt = Math.floor(100000 + Math.random() * 900000); 
        var newDonation = {
            receiptNum: receipt,
            target: target,
            amount: amount
        };
        if (!user.dons) {
            user.dons = [];
        }
        user.dons.push(newDonation);
        setCurUser(user);
        var users = getDB('users') || [];
        for (var i = 0; i < users.length; i++) {
            if (users[i].email === user.email) {
                users[i] = user;
                break;
            }
        }
        setDB('users', users); 
        alert("תודה רבה על תרומתך בסך ₪" + amount + " עבור: " + target);
        window.location.href = "profile.html"; 
    };
});