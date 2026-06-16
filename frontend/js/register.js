const form = document.getElementById('registerForm');
const message = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const userData = {
    full_name: document.getElementById('full_name').value,
    username: document.getElementById('username').value,
    phone_number: document.getElementById('phone_number').value,
    password: document.getElementById('password').value
  };

  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });

  const data = await response.json();

  if (response.ok) {
    message.style.color = 'green';
    message.textContent = 'Регистрация успешна. Сейчас откроется вход...';

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
  } else {
    message.style.color = 'red';
    message.textContent = data.message || 'Ошибка регистрации';
  }
});