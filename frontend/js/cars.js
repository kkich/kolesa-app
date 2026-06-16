const carsContainer =
    document.getElementById('carsContainer');

const authLink =
    document.getElementById('authLink');

const user =
    JSON.parse(localStorage.getItem('user'));

if (user) {
    authLink.textContent = 'Выйти';

    authLink.addEventListener('click', () => {
        localStorage.removeItem('user');
    });
}

async function loadCars() {

    const brand =
        document.getElementById('brand').value;

    const yearFrom =
        document.getElementById('yearFrom').value;

    const yearTo =
        document.getElementById('yearTo').value;

    const sort =
        document.getElementById('sort').value;

    const params =
        new URLSearchParams();

    if (brand)
        params.append('brand', brand);

    if (yearFrom)
        params.append('yearFrom', yearFrom);

    if (yearTo)
        params.append('yearTo', yearTo);

    if (sort)
        params.append('sort', sort);

    const response =
        await fetch(
            `http://localhost:3000/api/cars?${params}`
        );

    const cars =
        await response.json();

    carsContainer.innerHTML = '';

    cars.forEach(car => {

        carsContainer.innerHTML += `
        
        <div class="car-card">
        
            <img
             src="http://localhost:3000/${car.image_path}"
             alt="">
             
            <div class="car-info">
            
                <div class="car-title">
                    ${car.brand} ${car.model}
                </div>
                
                <div>
                    ${car.year}
                </div>
                
                <div class="price">
                    ${Number(car.price)
                        .toLocaleString('ru-RU')} ₸
                </div>
                
                <div class="phone">
                    ${car.phone_number}
                </div>
                
            </div>
            
        </div>
        `;
    });
}

document
    .getElementById('searchBtn')
    .addEventListener('click', loadCars);

loadCars();