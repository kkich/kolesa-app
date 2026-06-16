const form = document.getElementById('loginForm');
const message = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const loginData = {
    username: document.getElementById('username').value,
    password: document.getElementById('password').value
  };

  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(loginData)
  });

  const data = await response.json();

  if (response.ok) {
    localStorage.setItem('user', JSON.stringify(data.user));
    window.location.href = 'profile.html';
  } else {
    message.style.color = 'red';
    message.textContent = data.message || 'Ошибка входа';
  }
});