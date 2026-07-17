document.addEventListener('DOMContentLoaded', function() {
    var user = getCurUser();
    var todayStr = new Date().toISOString().split('T')[0];
    if (window.location.pathname.indexOf('admin.html') !== -1) {
        if (!user || !user.isAdmin) {
            alert("גישה חסומה למנהלים בלבד!");
            window.location.href = "../index.html";
            return;
        }
        var acts = getDB('activities') || [];
        var users = getDB('users') || [];
        var totalSum = 0;
        var donorsSet = new Set();
        var actualUsersCount = 0;
        for (var i = 0; i < users.length; i++) {
            var u = users[i];
            if (!u.isAdmin) {
                actualUsersCount++; 
            }
            if (u.dons && u.dons.length > 0) {
                donorsSet.add(u.email); 
                for (var j = 0; j < u.dons.length; j++) {
                    var amt = parseInt(u.dons[j].amount, 10);
                    if (!isNaN(amt)) {
                        totalSum += amt;
                    }
                }
            }
        }
        var totalUsersEl = document.getElementById('totalUsersCount');
        var activeActsEl = document.getElementById('activeActivitiesCount');
        var totalDonsEl = document.getElementById('totalDonationsSum');
        if (totalUsersEl) totalUsersEl.innerText = actualUsersCount; 
        if (activeActsEl) activeActsEl.innerText = acts.length;
        if (totalDonsEl) totalDonsEl.innerText = "₪" + totalSum;
        var actTable = document.getElementById('adminActivitiesTableBody');
        if (actTable) {
            actTable.innerHTML = '';
            for (var i = 0; i < acts.length; i++) {
                var a = acts[i];
                var isExpired = a.date < todayStr;
                var expiredBadge = isExpired ? ` <span style="color: red; font-weight: bold;">(פג תוקף)</span>` : '';
                var soldStatusText = a.soldOut ? "פתיחת מקומות" : "סגירת מקומות";
                actTable.innerHTML += `
                    <tr style="${isExpired ? 'background-color: #f9f9f9; opacity: 0.8;' : ''}">
                        <td>#${a.id}</td>
                        <td>
                            <strong>${a.title || 'פעילות ללא שם'}</strong>${expiredBadge}
                            <br><small>תאריך: ${a.date || 'לא נקבע'}</small>
                        </td>
                        <td>₪${a.price || 0}</td>
                        <td>
                            <button class="btn-danger-action btn-delete" data-id="${a.id}">מחק</button>
                            <button class="btn-danger-action btn-toggle-sold" data-id="${a.id}" style="background-color: #e0f2f1; color: #009688; border-color: #009688; margin-right: 5px;">${soldStatusText}</button>
                        </td>
                    </tr>
                `;
            }
            var delBtns = actTable.querySelectorAll('.btn-delete');
            delBtns.forEach(function(btn) {
                btn.onclick = function(e) {
                    var id = parseInt(e.target.getAttribute('data-id'));
                    if (confirm("בטוח שברצונך למחוק פעילות זו?")) {
                        var filtered = [];
                        for (var k = 0; k < acts.length; k++) {
                            if (acts[k].id !== id) filtered.push(acts[k]);
                        }
                        setDB('activities', filtered);
                        location.reload();
                    }
                };
            });
            var soldBtns = actTable.querySelectorAll('.btn-toggle-sold');
            soldBtns.forEach(function(btn) {
                btn.onclick = function(e) {
                    var id = parseInt(e.target.getAttribute('data-id'));
                    for (var k = 0; k < acts.length; k++) {
                        if (acts[k].id === id) {
                            acts[k].soldOut = !acts[k].soldOut;
                            break;
                        }
                    }
                    setDB('activities', acts);
                    location.reload();
                };
            });
        }
        var usersTable = document.getElementById('adminUsersTableBody');
        if (usersTable) {
            usersTable.innerHTML = '';
            for (var i = 0; i < users.length; i++) {
                var u = users[i];
                if (!u.isAdmin) {
                    var childInfo = "—";
                    if (u.user_role === 'parent') {
                        childInfo = `שם הילד: ${u.nameChild || 'לא הוזן'} (גיל: ${u.ageChild || 'לא הוזן'})`;
                    }
                    var roleText = u.user_role === 'parent' ? "👪 הורה" : "💎 תורם";
                    usersTable.innerHTML += `
                        <tr>
                            <td><strong>${u.userName || 'ללא שם'}</strong></td>
                            <td>${u.email || 'אין אימייל'}<br>${u.tel || 'אין טלפון'}</td>
                            <td>${roleText}</td>
                            <td>${childInfo}</td>
                        </tr>
                    `;
                }
            }
        }
        var addForm = document.getElementById('addActivityForm');
        if (addForm) {
            addForm.onsubmit = function(e) {
                e.preventDefault();
                var titleVal = document.getElementById('actTitle') ? document.getElementById('actTitle').value : null;
                var priceVal = document.getElementById('actPrice') ? document.getElementById('actPrice').value : null;
                var textVal = document.getElementById('actText') ? document.getElementById('actText').value : null;
                if (!titleVal) {
                    var fData = new FormData(addForm);
                    titleVal = fData.get('actTitle');
                    priceVal = fData.get('actPrice');
                    textVal = fData.get('actText');
                }
                titleVal = titleVal ? titleVal.trim() : "פעילות חדשה";
                textVal = textVal ? textVal.trim() : "אין תיאור לפעילות זו";
                var parsedPrice = parseInt(priceVal, 10);
                if (isNaN(parsedPrice)) {
                    parsedPrice = 0;
                }
                var dateVal = prompt("נא להזין תאריך לפעילות (YYYY-MM-DD):");
                if (dateVal === null || dateVal.trim() === "") {
                    dateVal = todayStr; 
                }
                var nextId = acts.length > 0 ? acts[acts.length - 1].id + 1 : 1;
                var newAct = {
                    id: nextId,
                    title: titleVal,
                    text: textVal,
                    price: parsedPrice,
                    date: dateVal,
                    soldOut: false
                };
                acts.push(newAct);
                setDB('activities', acts);
                alert("הפעילות נוספה בהצלחה!");
                location.reload();
            };
        }
    }
    if (window.location.pathname.indexOf('profile.html') !== -1) {
        if (!user) {
            alert("אינך מחובר למערכת!");
            window.location.href = "login.html";
            return;
        }
        if (user.isAdmin) {
            window.location.href = "admin.html";
            return;
        }
        var isParent = user.user_role === 'parent';
        var parentBox = document.getElementById('parentDashboard');
        if (parentBox) {
            parentBox.style.display = isParent ? 'block' : 'none';
        }
        var donorBox = document.getElementById('donorDashboard');
        if (donorBox) {
            donorBox.style.display = 'block';
        }
        document.getElementById('profileUserName').innerText = user.userName || 'משתמש';
        document.getElementById('profileUserRole').innerText = isParent ? "הורה בעמותה" : "תורם וידיד העמותה";
        document.getElementById('profileUserEmail').innerText = user.email || '';
        document.getElementById('profileUserPhone').innerText = user.tel || '';
        var actTableBody = document.getElementById('profileActivitiesTableBody');
        if (actTableBody && isParent) {
            var allActs = getDB('activities') || [];
            var myRegisteredIDs = user.acts || [];
            var count = 0;
            actTableBody.innerHTML = '';
            for (var i = 0; i < allActs.length; i++) {
                if (myRegisteredIDs.indexOf(allActs[i].id) !== -1) {
                    count++;
                    var isExpired = allActs[i].date < todayStr;
                    var statusBadge = isExpired ? 
                        '<span class="status-badge" style="background-color: #ffebee; color: #c62828; padding: 4px 8px; border-radius: 4px;">עבר</span>' : 
                        '<span class="status-badge approved" style="background-color: #e8f5e9; color: #2e7d32; padding: 4px 8px; border-radius: 4px;">מאושר</span>';
                    actTableBody.innerHTML += `
                        <tr style="${isExpired ? 'opacity: 0.6;' : ''}">
                            <td>${user.nameChild || 'ילד'}</td>
                            <td><strong>${allActs[i].title || 'פעילות'}</strong><br><small>תאריך: ${allActs[i].date || ''}</small></td>
                            <td>₪${allActs[i].price || 0}</td>
                            <td>${statusBadge}</td>
                        </tr>
                    `;
                }
            }
            if (count === 0) {
                actTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">עדיין לא נרשמת לאף פעילות.</td></tr>';
            }
        }
        var donTableBody = document.getElementById('profileDonationsTableBody');
        if (donTableBody) {
            var myDonations = user.dons || [];
            var emptyText = document.getElementById('potentialDonorText');
            if (myDonations.length > 0) {
                if (emptyText) emptyText.style.display = 'none';
                donTableBody.innerHTML = '';
                for (var i = 0; i < myDonations.length; i++) {
                    var d = myDonations[i];
                    var donationAmt = parseInt(d.amount, 10);
                    if (isNaN(donationAmt)) donationAmt = 0;
                    donTableBody.innerHTML += `
                        <tr>
                            <td>#${d.receiptNum || '0000'}</td>
                            <td>${d.target || 'תרומה כללית'}</td>
                            <td><strong>₪${donationAmt}</strong></td>
                        </tr>
                    `;
                }
            } else {
                if (emptyText) emptyText.style.display = 'block';
                donTableBody.innerHTML = '';
            }
        }
    }
});