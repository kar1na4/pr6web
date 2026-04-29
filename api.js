'use strict';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

async function getJSON(path) {
  const response = await fetch(BASE_URL + path);

  if (!response.ok) {
    throw new Error('Помилка сервера: ' + response.status);
  }
  const data = await response.json();
  return data;
}

async function fetchReviews(limit = 10) {
      const reviews = await getJSON('/posts?_limit=' + limit);
  return reviews;
}

export { fetchReviews };