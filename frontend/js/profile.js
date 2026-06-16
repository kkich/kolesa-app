const user = JSON.parse(localStorage.getItem('user'));

if (!user) {
  window.location.href = 'login.html';
}

const fullName = document.getElementById('fullName');
const username = document.getElementById('username');
const phone = document.getElementById('phone');
const avatar = document.getElementById('avatar');
const myAds = document.getElementById('myAds');
const form = document.getElementById('addAdForm');
const avatarForm = document.getElementById('avatarForm');
const avatarInput = document.getElementById('avatarInput');

document.getElementById('logoutLink').addEventListener('click', () => {
  localStorage.removeItem('user');
});

async function loadProfile() {
  const response = await fetch(`http://localhost:3000/api/profile/${user.id}`);
  const data = await response.json();

  fullName.textContent = data.user.full_name;
  username.textContent = `Логин: ${data.user.username}`;
  phone.textContent = `Телефон: ${data.user.phone_number}`;

  avatar.src =
    `http://localhost:3000/${data.user.avatar_path}`;

  myAds.innerHTML = '';

  data.ads.forEach(ad => {
    const statusText = ad.status === 'active' ? 'Активно' : 'Продано';

    myAds.innerHTML += `
        <div class="profile-ad-card">
        <div class="profile-ad-info">
            <h3>${ad.brand} ${ad.model}</h3>

            <div class="profile-ad-meta">
            <span>${ad.year} год</span>
            <span>${Number(ad.price).toLocaleString('ru-RU')} ₸</span>
            </div>

            <p class="profile-ad-status ${ad.status}">
            ${statusText}
            </p>
        </div>

        <div class="profile-ad-action">
            ${
            ad.status === 'active'
                ? `<button onclick="markSold(${ad.id})">Снять с продажи</button>`
                : `<span class="sold-label">Снято с продажи</span>`
            }
        </div>
        </div>
    `;
    });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const adData = {
    user_id: user.id,
    brand: document.getElementById('brand').value,
    model: document.getElementById('model').value,
    year: document.getElementById('year').value,
    price: document.getElementById('price').value,
    description: document.getElementById('description').value
  };

  await fetch('http://localhost:3000/api/profile/add-ad', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(adData)
  });

  form.reset();
  loadProfile();
});

avatarForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData();
  formData.append('avatar', avatarInput.files[0]);

  const response = await fetch(`http://localhost:3000/api/profile/avatar/${user.id}`, {
    method: 'POST',
    body: formData
  });

  const data = await response.json();

  if (response.ok) {
    localStorage.setItem('user', JSON.stringify(data.user));
    loadProfile();
    avatarInput.value = '';
  } else {
    alert(data.message || 'Ошибка загрузки аватара');
  }
});

async function markSold(id) {
  await fetch(`http://localhost:3000/api/profile/sold/${id}`, {
    method: 'PATCH'
  });

  loadProfile();
}

loadProfile();