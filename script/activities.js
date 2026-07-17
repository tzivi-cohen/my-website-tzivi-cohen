document.addEventListener('DOMContentLoaded', function() {
    var grid = document.querySelector('.activities-grid');
    if (!grid) return;
    var list = getDB('activities');    
    var params = new URLSearchParams(window.location.search);
    var filterType = params.get('filter'); 
    var today = new Date().toISOString().split('T')[0];
    var filteredList = [];
    for (var i = 0; i < list.length; i++) {
        var item = list[i];
        if (filterType === 'active') {
            if (item.date >= today) filteredList.push(item);
        } else if (filterType === 'past') {
            if (item.date < today) filteredList.push(item);
        } else {
            filteredList.push(item); 
        }
    }
    grid.innerHTML = ''; 
    if (filteredList.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%;">אין פעילויות בקטגוריה זו כרגע.</p>';
        return;
    }
    for (var i = 0; i < filteredList.length; i++) {
        var item = filteredList[i];
        var card = document.createElement('div');
        card.className = 'data-card';
                var statusText = "";
        if (item.soldOut) {
            statusText = '<span style="color:red; font-weight:bold;"> (אזלו המקומות!)</span>';
        } else if (item.date < today) {
            statusText = '<span style="color:gray; font-weight:bold;"> (אירוע עבר)</span>';
        }

        card.innerHTML = `
            <div>
                <div class="card-title">${item.title} ${statusText}</div>
                <p class="card-text">${item.text}</p>
                <small style="color: #009688; font-weight: 600;">תאריך האירוע: ${item.date}</small>
            </div>
            <div>
                <div class="card-price">₪${item.price}</div>
                <a href="activity-detail.html?id=${item.id}" class="btn btn-primary" style="text-decoration: none;">פרטים והרשמה</a>
            </div>
        `;
        grid.appendChild(card);
    }
});

