/* =====================================================
   SWAROOP RATH SHREERAMDEV TRAVELS - JAVASCRIPT
   Enterprise-Grade Interactivity & Logic
   ===================================================== */

// =====================================================
// GLOBAL STATE MANAGEMENT
// =====================================================
const state = {
    selectedSeats: [],
    fromCity: '',
    toCity: '',
    journeyDate: '',
    farePerSeat: 1200,
    discountPercentage: 0
};

// =====================================================
// DOM ELEMENTS
// =====================================================
const elements = {
    searchBtn: document.getElementById('searchBtn'),
    bookingContainer: document.getElementById('booking'),
    fromCityInput: document.getElementById('fromCity'),
    toCityInput: document.getElementById('toCity'),
    journeyDateInput: document.getElementById('journeyDate'),
    berths: document.querySelectorAll('.berth'),
    contactForm: document.getElementById('contactForm'),
    callButton: document.getElementById('callButton'),
    paymentBtn: document.getElementById('paymentBtn'),
    notificationToast: document.getElementById('notificationToast'),
    toastMessage: document.getElementById('toastMessage'),
    hamburgerBtn: document.getElementById('hamburgerBtn'),
    closeMenuBtn: document.getElementById('closeMenuBtn'),
    mobileMenuOverlay: document.getElementById('mobileMenuOverlay'),
    navLinks: document.querySelectorAll('.nav-link'),
    mobileNavLinks: document.querySelectorAll('.mobile-nav-link')
};

// =====================================================
// INITIALIZATION
// =====================================================
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    setMinimumDate();
    animateCounters();
    initializeServiceCards();
});

// =====================================================
// EVENT LISTENERS SETUP
// =====================================================
function initializeEventListeners() {
    // Search functionality
    elements.searchBtn.addEventListener('click', handleSearch);

    // Berth/Seat selection
    elements.berths.forEach(berth => {
        berth.addEventListener('click', handleBerthSelection);
    });

    // Contact form
    elements.contactForm.addEventListener('submit', handleFormSubmit);

    // Call button
    elements.callButton.addEventListener('click', handleCallButton);

    // Payment button
    elements.paymentBtn.addEventListener('click', handlePayment);

    // Hamburger menu toggle
    elements.hamburgerBtn.addEventListener('click', openMobileMenu);
    elements.closeMenuBtn.addEventListener('click', closeMobileMenu);

    // Close menu when clicking outside
    elements.mobileMenuOverlay.addEventListener('click', function(e) {
        if (e.target === this) {
            closeMobileMenu();
        }
    });

    // Close menu when navigation links are clicked
    elements.mobileNavLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    elements.navLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Smooth scroll navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '#home') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}

// =====================================================
// MOBILE MENU FUNCTIONS
// =====================================================
function openMobileMenu() {
    elements.mobileMenuOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    elements.mobileMenuOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// =====================================================
// SEARCH & BOOKING LOGIC
// =====================================================
function handleSearch() {
    const fromCity = elements.fromCityInput.value.trim();
    const toCity = elements.toCityInput.value.trim();
    const journeyDate = elements.journeyDateInput.value;

    // Validation
    if (!fromCity) {
        showNotification('Please enter departure city');
        return;
    }
    if (!toCity) {
        showNotification('Please enter destination city');
        return;
    }
    if (!journeyDate) {
        showNotification('Please select a journey date');
        return;
    }

    if (fromCity.toLowerCase() === toCity.toLowerCase()) {
        showNotification('Departure and destination cities cannot be the same');
        return;
    }

    // Update state
    state.fromCity = fromCity;
    state.toCity = toCity;
    state.journeyDate = journeyDate;
    state.selectedSeats = [];

    // Show booking container
    elements.bookingContainer.classList.add('active');

    // Update UI
    updateRouteInfo();
    resetSeatSelection();
    updateCheckoutSummary();

    // Smooth scroll to booking section
    setTimeout(() => {
        elements.bookingContainer.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    showNotification(`✓ Buses found from ${fromCity} to ${toCity}`);
}

function updateRouteInfo() {
    const routeInfo = document.getElementById('routeInfo');
    const dateObj = new Date(state.journeyDate);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    routeInfo.textContent = `${state.fromCity} → ${state.toCity} | ${formattedDate}`;
}

// =====================================================
// BERTH/SEAT SELECTION
// =====================================================
function handleBerthSelection(e) {
    const berth = e.target.closest('.berth');
    if (!berth) return;

    const status = berth.dataset.status;
    const seatNumber = berth.dataset.seat;

    // Check if berth is booked
    if (status === 'booked') {
        showNotification('This seat is already booked');
        return;
    }

    // Toggle selection
    if (berth.dataset.status === 'selected') {
        berth.dataset.status = 'available';
        state.selectedSeats = state.selectedSeats.filter(s => s !== parseInt(seatNumber));
    } else {
        berth.dataset.status = 'selected';
        if (!state.selectedSeats.includes(parseInt(seatNumber))) {
            state.selectedSeats.push(parseInt(seatNumber));
        }
    }

    // Sort selected seats
    state.selectedSeats.sort((a, b) => a - b);

    // Update checkout
    updateCheckoutSummary();

    // Pulse animation
    berth.style.animation = 'none';
    setTimeout(() => {
        berth.style.animation = 'berthPulse 1.5s ease-in-out infinite';
    }, 10);
}

function resetSeatSelection() {
    elements.berths.forEach(berth => {
        const originalStatus = berth.dataset.status;
        if (originalStatus !== 'booked') {
            berth.dataset.status = 'available';
        }
    });
    state.selectedSeats = [];
}

// =====================================================
// CHECKOUT & FARE CALCULATION
// =====================================================
function updateCheckoutSummary() {
    const passengerCount = state.selectedSeats.length;
    const farePerSeat = state.farePerSeat;
    const subtotal = passengerCount * farePerSeat;

    // Calculate discount (10% for 3+ seats)
    const discount = passengerCount >= 3 ? Math.floor(subtotal * 0.1) : 0;
    const total = subtotal - discount;

    // Update summary display
    document.getElementById('summaryRoute').textContent = 
        state.selectedSeats.length > 0 
            ? `${state.fromCity} → ${state.toCity}` 
            : 'Select seats';
    document.getElementById('summaryDate').textContent = 
        state.journeyDate 
            ? new Date(state.journeyDate).toLocaleDateString()
            : '-';
    document.getElementById('passengerCount').textContent = passengerCount;
    document.getElementById('seatCount').textContent = passengerCount;
    document.getElementById('farePerSeat').textContent = `₹ ${farePerSeat.toLocaleString()}`;
    document.getElementById('subtotal').textContent = `₹ ${subtotal.toLocaleString()}`;
    
    // Update discount badge
    const discountBadge = document.querySelector('.discount-badge');
    if (discount > 0) {
        discountBadge.textContent = `-₹ ${discount.toLocaleString()}`;
        discountBadge.style.opacity = '1';
    } else {
        discountBadge.textContent = '-₹ 0';
        discountBadge.style.opacity = '0.5';
    }

    document.getElementById('totalAmount').textContent = `₹ ${total.toLocaleString()}`;

    // Store for payment
    state.discount = discount;
    state.total = total;
}

// =====================================================
// FORM HANDLING
// ===================================================== 
function handleFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData(elements.contactForm);
    const name = elements.contactForm.querySelector('input[type="text"]').value;

    // Simulate form submission
    elements.contactForm.style.opacity = '0.5';
    elements.contactForm.style.pointerEvents = 'none';

    setTimeout(() => {
        showNotification(`✓ Message received! We'll contact you soon, ${name}.`);
        elements.contactForm.reset();
        elements.contactForm.style.opacity = '1';
        elements.contactForm.style.pointerEvents = 'auto';
    }, 800);
}

// =====================================================
// PAYMENT HANDLING
// ===================================================== 
function handlePayment() {
    if (state.selectedSeats.length === 0) {
        showNotification('Please select at least one seat');
        return;
    }

    // Disable button
    elements.paymentBtn.disabled = true;
    elements.paymentBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

    // Simulate payment processing
    setTimeout(() => {
        const confirmationMessage = `
🎉 Payment Successful!

✓ Seats Booked: ${state.selectedSeats.join(', ')}
✓ Route: ${state.fromCity} → ${state.toCity}
✓ Amount: ₹ ${state.total.toLocaleString()}
✓ Zero Commission (Ruthercloud Infrastructure)

Your booking is confirmed!
Booking ID: SRST${Date.now()}
        `;

        alert(confirmationMessage);

        // Reset state
        elements.bookingContainer.classList.remove('active');
        elements.fromCityInput.value = '';
        elements.toCityInput.value = '';
        elements.journeyDateInput.value = '';
        state.selectedSeats = [];
        resetSeatSelection();

        // Show notification
        showNotification('✓ Booking confirmed! Check your email for details.');

        // Re-enable button
        elements.paymentBtn.disabled = false;
        elements.paymentBtn.innerHTML = '<i class="fas fa-lock"></i> Proceed to Payment';
    }, 2000);
}

// =====================================================
// CALL BUTTON HANDLER
// ===================================================== 
function handleCallButton() {
    const phoneNumber = '+919876543210'; // Placeholder
    showNotification('☎ Call feature: Dial ' + phoneNumber);
}

// =====================================================
// NOTIFICATION SYSTEM
// ===================================================== 
function showNotification(message) {
    elements.toastMessage.textContent = message;
    elements.notificationToast.classList.add('show');

    setTimeout(() => {
        elements.notificationToast.classList.remove('show');
    }, 3000);
}

// =====================================================
// DATE VALIDATION
// ===================================================== 
function setMinimumDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const minDate = `${yyyy}-${mm}-${dd}`;
    elements.journeyDateInput.setAttribute('min', minDate);
}

// =====================================================
// ANIMATED COUNTERS
// ===================================================== 
function animateCounters() {
    const statNumbers = document.querySelectorAll('.stat-number');

    const observerOptions = {
        threshold: 0.5,
        rootMargin: '0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    statNumbers.forEach(number => {
        observer.observe(number);
    });
}

function animateCounter(element) {
    const target = parseInt(element.dataset.target);
    const duration = 2000; // 2 seconds
    const start = 0;
    const increment = target / (duration / 16);

    let current = start;

    const counter = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(counter);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// =====================================================
// SERVICE CARDS 3D EFFECT
// ===================================================== 
function initializeServiceCards() {
    const serviceCards = document.querySelectorAll('.service-card');

    serviceCards.forEach(card => {
        card.addEventListener('mousemove', handleServiceCardHover);
        card.addEventListener('mouseleave', handleServiceCardLeave);
    });
}

function handleServiceCardHover(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    const xRotation = ((yPercent - 50) / 50) * 5;
    const yRotation = ((xPercent - 50) / 50) * -5;

    card.style.transform = `perspective(1000px) rotateX(${xRotation}deg) rotateY(${yRotation}deg)`;
}

function handleServiceCardLeave(e) {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
}

// =====================================================
// PAYMENT METHOD SELECTION
// ===================================================== 
document.addEventListener('DOMContentLoaded', function() {
    const paymentOptions = document.querySelectorAll('.payment-option');
    
    paymentOptions.forEach(option => {
        option.addEventListener('click', function() {
            paymentOptions.forEach(opt => {
                opt.style.borderColor = 'var(--light-gray)';
                opt.style.background = 'white';
            });
            this.style.borderColor = 'var(--luxury-red)';
            this.style.background = 'rgba(211, 47, 47, 0.1)';
        });
    });
});

// =====================================================
// FORM FLOATING LABELS
// ===================================================== 
document.addEventListener('DOMContentLoaded', function() {
    const formInputs = document.querySelectorAll('.form-input');

    formInputs.forEach(input => {
        // Add placeholder on focus
        input.addEventListener('focus', function() {
            if (!this.placeholder) {
                this.placeholder = this.previousElementSibling?.textContent || '';
            }
        });
    });
});

// =====================================================
// KEYBOARD SHORTCUTS
// ===================================================== 
document.addEventListener('keydown', function(e) {
    // Press 'S' to focus search
    if (e.key === 's' || e.key === 'S') {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            elements.fromCityInput.focus();
        }
    }

    // Press 'Escape' to close booking container
    if (e.key === 'Escape') {
        if (elements.bookingContainer.classList.contains('active')) {
            elements.bookingContainer.classList.remove('active');
        }
    }
});

// =====================================================
// SCROLL ANIMATIONS
// ===================================================== 
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.backdropFilter = 'blur(20px)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.85)';
        navbar.style.backdropFilter = 'blur(10px)';
    }
});

// =====================================================
// RESPONSIVE NAVIGATION
// ===================================================== 
function handleResponsiveNav() {
    const navLinks = document.querySelector('.nav-links');
    const callButton = document.querySelector('.call-button');

    if (window.innerWidth <= 768) {
        if (navLinks) navLinks.style.display = 'none';
    } else {
        if (navLinks) navLinks.style.display = 'flex';
    }
}

window.addEventListener('resize', handleResponsiveNav);
window.addEventListener('load', handleResponsiveNav);

// =====================================================
// PERFORMANCE OPTIMIZATION
// ===================================================== 
// Lazy load images (if any added in future)
if ('IntersectionObserver' in window) {
    const lazyImages = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });

    lazyImages.forEach(img => imageObserver.observe(img));
}

// =====================================================
// SAMPLE DATA FOR TESTING
// ===================================================== 
// Auto-fill form for demo purposes (comment out in production)
function setupDemoData() {
    // Uncomment to auto-fill search form
    // elements.fromCityInput.value = 'Jaipur';
    // elements.toCityInput.value = 'Delhi';
    // const tomorrow = new Date();
    // tomorrow.setDate(tomorrow.getDate() + 1);
    // const yyyy = tomorrow.getFullYear();
    // const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    // const dd = String(tomorrow.getDate()).padStart(2, '0');
    // elements.journeyDateInput.value = `${yyyy}-${mm}-${dd}`;
}

// =====================================================
// EXPORT FOR MODULES (if needed)
// ===================================================== 
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        state,
        handleSearch,
        handleBerthSelection,
        updateCheckoutSummary,
        showNotification,
        handlePayment
    };
}

// =====================================================
// CONSOLE LOG FOR DEVELOPMENT
// ===================================================== 
console.log(
    '%cSwaroop Rath Shreeramdev Travels',
    'color: #D32F2F; font-size: 20px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);'
);
console.log(
    '%cPowered by Ruthercloud Solutions',
    'color: #FFC107; font-size: 14px; font-weight: bold;'
);
console.log('%cVersion: 1.0.0 | Enterprise Grade', 'color: #666; font-size: 12px;');
