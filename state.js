'use strict';
const state = {
  currentPage: 'home',
  cartCount: 0,
  searchQuery: '',
  activeCategory: null,
  contactForm: { 
    name: '',
    email: '',
    message: '',
    sent: false,
  },
};

function setState(patch) {
  if (patch.contactForm) {
    Object.assign(state.contactForm, patch.contactForm);
    delete patch.contactForm;
  }
  Object.assign(state, patch);
}

export { state, setState };