class PhysicsEngine {
    constructor() {
        this.elements = [];
        this.gravity = 0.5;
        this.friction = 0.98;
        this.bounce = -0.7;
        this.isActive = false;
        this.draggedElement = null;
        this.dragOffset = { x: 0, y: 0 };
        
        this.init();
    }

    init() {
        window.addEventListener('resize', () => this.handleResize());
        document.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', () => this.handleMouseUp());
    }

    activate() {
        if (this.isActive) return;
        this.isActive = true;
        document.body.classList.add('gravity-active');
        
        const targets = document.querySelectorAll('.physics-element');
        targets.forEach(el => {
            const rect = el.getBoundingClientRect();
            const state = {
                el: el,
                x: rect.left,
                y: rect.top,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                width: rect.width,
                height: rect.height,
                rotation: 0,
                rv: (Math.random() - 0.5) * 0.2,
                isSleeping: false
            };
            
            el.style.width = state.width + 'px';
            el.style.left = state.x + 'px';
            el.style.top = state.y + 'px';
            this.elements.push(state);
        });

        this.update();
    }

    reset() {
        this.isActive = false;
        document.body.classList.remove('gravity-active');
        this.elements.forEach(state => {
            state.el.style.transform = '';
            state.el.style.left = '';
            state.el.style.top = '';
            state.el.style.width = '';
        });
        this.elements = [];
    }

    handleResize() {
        if (!this.isActive) return;
        this.elements.forEach(state => {
            state.x = Math.min(state.x, window.innerWidth - state.width);
            state.y = Math.min(state.y, window.innerHeight - state.height);
        });
    }

    handleMouseDown(e) {
        if (!this.isActive) return;
        const target = e.target.closest('.physics-element');
        if (target) {
            this.draggedElement = this.elements.find(s => s.el === target);
            if (this.draggedElement) {
                const rect = target.getBoundingClientRect();
                this.dragOffset.x = e.clientX - rect.left;
                this.dragOffset.y = e.clientY - rect.top;
                this.draggedElement.isSleeping = false;
            }
        }
    }

    handleMouseMove(e) {
        if (this.draggedElement) {
            this.draggedElement.x = e.clientX - this.dragOffset.x;
            this.draggedElement.y = e.clientY - this.dragOffset.y;
            this.draggedElement.vx = 0;
            this.draggedElement.vy = 0;
        }
    }

    handleMouseUp() {
        this.draggedElement = null;
    }

    update() {
        if (!this.isActive) return;

        this.elements.forEach(state => {
            if (state === this.draggedElement || state.isSleeping) return;

            // Apply gravity
            state.vy += this.gravity;
            
            // Apply velocity
            state.x += state.vx;
            state.y += state.vy;
            state.rotation += state.rv;

            // Floor collision
            if (state.y + state.height > window.innerHeight) {
                state.y = window.innerHeight - state.height;
                state.vy *= this.bounce;
                state.vx *= this.friction;
                state.rv *= this.friction;

                // Stop if energy is low
                if (Math.abs(state.vy) < 0.5 && Math.abs(state.vx) < 0.5) {
                    state.isSleeping = true;
                }
            }

            // Wall collisions
            if (state.x < 0) {
                state.x = 0;
                state.vx *= this.bounce;
            } else if (state.x + state.width > window.innerWidth) {
                state.x = window.innerWidth - state.width;
                state.vx *= this.bounce;
            }

            // Apply styles
            state.el.style.left = `${state.x}px`;
            state.el.style.top = `${state.y}px`;
            state.el.style.transform = `rotate(${state.rotation}rad)`;
        });

        requestAnimationFrame(() => this.update());
    }
}

// Global page logic
document.addEventListener('DOMContentLoaded', () => {
    const engine = new PhysicsEngine();

    // Gravity triggers
    const trigger = document.getElementById('gravity-trigger');
    if (trigger) {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            engine.activate();
        });
    }

    const resetBtn = document.getElementById('gravity-reset');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => engine.reset());
    }

    // Car Comparison Logic
    const compareBtn = document.getElementById('compare-btn');
    if (compareBtn) {
        compareBtn.addEventListener('click', () => {
            const car1 = document.getElementById('car1').value;
            const car2 = document.getElementById('car2').value;
            if (car1 && car2) {
                document.getElementById('comparison-results').style.display = 'table';
                updateComparison(car1, car2);
            }
        });
    }

    // Star Rating Logic
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const rating = star.dataset.value;
            const parent = star.parentElement;
            parent.dataset.rating = rating;
            updateStars(parent, rating);
        });
    });

    // Contact Form Logic
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;

            if (name && email && message) {
                alert('Message sent successfully!');
                contactForm.reset();
            } else {
                alert('Please fill in all fields.');
            }
        });
    }

    // Expandable Reviews
    const readMoreBtns = document.querySelectorAll('.read-more');
    readMoreBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const content = btn.nextElementSibling;
            content.style.display = content.style.display === 'block' ? 'none' : 'block';
            btn.textContent = content.style.display === 'block' ? 'Read Less' : 'Read More';
        });
    });
});

function updateComparison(c1, c2) {
    const carData = {
        'suv-1': { engine: '3.0L V6', mileage: '22 mpg', hp: '335', price: '$55,000', fuel: 'Gasoline', trans: 'Automatic' },
        'suv-2': { engine: '2.0L I4', mileage: '28 mpg', hp: '248', price: '$45,000', fuel: 'Hybrid', trans: 'CVT' },
        'sedan-1': { engine: '2.5L I4', mileage: '32 mpg', hp: '203', price: '$28,000', fuel: 'Gasoline', trans: 'Automatic' },
        'sedan-2': { engine: 'Electric', mileage: '110 mpge', hp: '450', price: '$60,000', fuel: 'Electric', trans: 'Single Speed' }
    };

    const d1 = carData[c1] || carData['suv-1'];
    const d2 = carData[c2] || carData['suv-2'];

    const rows = document.querySelectorAll('#comparison-results tr[data-key]');
    rows.forEach(row => {
        const key = row.dataset.key;
        row.cells[1].textContent = d1[key];
        row.cells[2].textContent = d2[key];
    });
}

function updateStars(parent, rating) {
    const stars = parent.querySelectorAll('.star');
    stars.forEach(s => {
        s.style.color = s.dataset.value <= rating ? '#fff' : '#444';
    });
}
