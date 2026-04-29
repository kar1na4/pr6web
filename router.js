'use strict';

import { state, setState } from './state.js';

const routes = {
  '/':        'home',
  '/about':   'about',
  '/reviews': 'reviews',
  '/contact': 'contact',
};

function navigate(pageName) {
  let path = '/';
  for (let url in routes) {
    if (routes[url] === pageName) {
      path = url;
      break;
    }
  }

  history.pushState({ page: pageName }, '', path);

  setState({ currentPage: pageName });
  showPage(pageName);
}

function showPage(pageName) {
  document.getElementById('pageHome').hidden    = true;
  document.getElementById('pageAbout').hidden   = true;
  document.getElementById('pageReviews').hidden = true;
  document.getElementById('pageContact').hidden = true;

  document.getElementById('page' + capitalize(pageName)).hidden = false;

  updateActiveNav(pageName);

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function updateActiveNav(pageName) {
  document.querySelectorAll('[data-route]').forEach(function(link) {
    link.classList.remove('active');
  });

  document.querySelectorAll('[data-route="' + pageName + '"]').forEach(function(link) {
    link.classList.add('active');
  });
}

function initRouter() {
  document.addEventListener('click', function(e) {
    const link = e.target.closest('[data-route]');
    if (!link) return;

    e.preventDefault();
    const pageName = link.dataset.route;
    navigate(pageName);
  });

  window.addEventListener('popstate', function(e) {
    if (e.state && e.state.page) {
      setState({ currentPage: e.state.page });
      showPage(e.state.page);
    }
  });

  const startPage = routes[location.pathname] || 'home';
  history.replaceState({ page: startPage }, '', location.pathname);
  showPage(startPage);
}

export { initRouter, navigate };