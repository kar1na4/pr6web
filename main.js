'use strict';

import { state, setState } from './state.js';
import { initRouter, navigate } from './router.js';
import { fetchReviews } from './api.js';

function getEl(id) {
  return document.getElementById(id);
}

function initCart() {
  getEl('productsGrid').addEventListener('click', function(e) {
    const btn = e.target.closest('.add-to-cart-btn');
    if (!btn) return;

    setState({ cartCount: state.cartCount + 1 });

    getEl('cartCount').textContent = state.cartCount;

    const countEl = getEl('cartCount');
    countEl.classList.remove('bump');
    void countEl.offsetWidth; 
    countEl.classList.add('bump');

    showToast('«' + btn.dataset.name + '» додано до кошика');

    btn.textContent = 'Додано ';
    btn.classList.add('added');
    btn.disabled = true;
    setTimeout(function() {
      btn.textContent = 'До кошика';
      btn.classList.remove('added');
      btn.disabled = false;
    }, 2000);
  });
}

let toastTimer = null;

function showToast(message) {
  const toast = getEl('cartToast');
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    toast.classList.remove('show');
    setTimeout(function() { toast.hidden = true; }, 300);
  }, 2500);
}

function initCategoryFilter() {
  document.querySelector('.categories-grid').addEventListener('click', function(e) {
    e.preventDefault();
    const link = e.target.closest('.cat-link');
    if (!link) return;

    const clickedCat = link.dataset.category;

    if (state.activeCategory === clickedCat) {
      setState({ activeCategory: null });
    } else {
      setState({ activeCategory: clickedCat });
    }

    document.querySelectorAll('.cat-link').forEach(function(el) {
      el.classList.toggle('active', el.dataset.category === state.activeCategory);
    });

    document.querySelectorAll('#productsGrid .product-card').forEach(function(card) {
      if (state.activeCategory === null) {
        card.classList.remove('hidden'); 
      } else {
        card.classList.toggle('hidden', card.dataset.category !== state.activeCategory);
      }
    });

    if (state.currentPage !== 'home') {
      navigate('home');
      setTimeout(function() {
        getEl('products').scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      getEl('products').scrollIntoView({ behavior: 'smooth' });
    }
  });
}

function initSearch() {
  const input = getEl('searchInput');

  getEl('searchForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const query = input.value.trim();
    setState({ searchQuery: query });
    doSearch(query);
    getEl('products').scrollIntoView({ behavior: 'smooth' });
  });

  input.addEventListener('input', function() {
    if (input.value.trim() === '') {
      clearSearch();
    }
  });

  getEl('searchClearBtn').addEventListener('click', clearSearch);
}

function doSearch(query) {
  if (!query) {
    clearSearch();
    return;
  }

  const queryLower = query.toLowerCase();
  let foundCount = 0;

  document.querySelectorAll('#productsGrid .product-card').forEach(function(card) {
    const name = card.querySelector('.product-name').textContent.toLowerCase();
    const isMatch = name.includes(queryLower);
    card.classList.toggle('hidden', !isMatch);
    if (isMatch) foundCount++;
  });

  getEl('searchBannerText').textContent =
    'Пошук: «' + query + '» — знайдено ' + foundCount + ' товар(ів)';
  getEl('searchBanner').hidden = false;
}

function clearSearch() {
  getEl('searchInput').value = '';
  getEl('searchBanner').hidden = true;
  setState({ searchQuery: '' });

  document.querySelectorAll('#productsGrid .product-card').forEach(function(card) {
    card.classList.remove('hidden');
  });
}

const MAX_LENGTH = 500;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initContactForm() {
  const form = getEl('contactForm');
  if (!form) return;

  getEl('formSuccess').hidden = true;

  form.addEventListener('input', function(e) {
    const fieldName = e.target.dataset.field;
    if (!fieldName) return;

    setState({ contactForm: { [fieldName]: e.target.value } });

    validateField(fieldName);

    if (fieldName === 'message') {
      updateCharCount();
    }
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    const nameOk    = validateField('name');
    const emailOk   = validateField('email');
    const messageOk = validateField('message');

    if (!nameOk || !emailOk || !messageOk) return; 

    const submitBtn = getEl('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Надсилання...';

    setTimeout(function() {
      setState({ contactForm: { sent: true } });
      form.style.display = 'none';
      getEl('formSuccess').hidden = false;
    }, 800);
  });

  getEl('resetFormBtn').addEventListener('click', function() {
    form.reset();
    form.style.display = '';
    getEl('formSuccess').hidden = true;
    setState({ contactForm: { name: '', email: '', message: '', sent: false } });

    ['name', 'email', 'message'].forEach(function(key) {
      const input = getEl(key + 'Input');
      input.classList.remove('error', 'valid');
      getEl(key + 'Error').textContent = '';
    });

    getEl('submitBtn').disabled = false;
    getEl('submitBtn').textContent = 'Надіслати повідомлення';
    updateCharCount();
  });

  updateCharCount();
}

function validateField(fieldName) {
  const input = getEl(fieldName + 'Input');
  const errorEl = getEl(fieldName + 'Error');
  const value = input.value;
  let errorMessage = null;

  if (fieldName === 'name') {
    if (!value.trim()) {
      errorMessage = "Ім'я є обов'язковим полем";
    } else if (value.trim().length < 2) {
      errorMessage = "Ім'я має містити щонайменше 2 символи";
    }
  }

  if (fieldName === 'email') {
    if (!value.trim()) {
      errorMessage = "Email є обов'язковим полем";
    } else if (!EMAIL_REGEX.test(value.trim())) {
      errorMessage = 'Введіть коректний email (наприклад: user@mail.com)';
    }
  }

  if (fieldName === 'message') {
    if (!value.trim()) {
      errorMessage = "Повідомлення є обов'язковим полем";
    } else if (value.trim().length < 10) {
      errorMessage = 'Повідомлення має містити щонайменше 10 символів';
    } else if (value.length > MAX_LENGTH) {
      errorMessage = 'Максимальна довжина — ' + MAX_LENGTH + ' символів';
    }
  }

  if (errorMessage) {
    input.classList.add('error');
    input.classList.remove('valid');
    errorEl.textContent = errorMessage;
    return false;
  } else {
    input.classList.remove('error');
    input.classList.add('valid');
    errorEl.textContent = '';
    return true;
  }
}

function updateCharCount() {
  const messageInput = getEl('messageInput');
  if (!messageInput) return;
  const len = messageInput.value.length;
  const charCount = getEl('charCount');
  charCount.textContent = len + ' / ' + MAX_LENGTH + ' символів';
  charCount.style.color = len > MAX_LENGTH ? 'var(--c-red)' : '#888';
}

async function loadReviews() {
  const grid    = getEl('reviewsGrid');
  const loading = getEl('reviewsLoading');
  const error   = getEl('reviewsError');
  const limit   = Number(getEl('reviewsLimit').value);

  loading.hidden = false;
  error.hidden   = true;
  grid.innerHTML = '';

  try {
    const reviews = await fetchReviews(limit);

    loading.hidden = true;

    grid.innerHTML = reviews.map(function(review) {
      return `
        <li class="review-card">
          <p class="review-author">Користувач #${review.userId}</p>
          <h3 class="review-title">${review.title}</h3>
          <p class="review-body">${review.body}</p>
        </li>
      `;
    }).join('');

  } catch (err) {
    loading.hidden = true;
    error.hidden   = false;
    error.textContent = 'Не вдалося завантажити відгуки. ' + err.message;
  }
}

function initReviews() {
  const btn = getEl('loadReviewsBtn');
  if (!btn) return;

  btn.addEventListener('click', loadReviews);
  getEl('retryBtn').addEventListener('click', loadReviews);
}

document.addEventListener('DOMContentLoaded', function() {
  initRouter();
  initCart();
  initCategoryFilter();
  initSearch();
  initContactForm();
  initReviews();
});