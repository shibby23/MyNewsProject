const API_BASE = 'https://saurav.tech/NewsAPI';
const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/720x400?text=No+Image';

const CATEGORY_MAP = {
  all: 'general',
  technology: 'technology',
  science: 'science',
  business: 'business',
  sports: 'sports',
};

const articlesContainer = document.getElementById('articles');
const categoryButtons = document.querySelectorAll('.category-button');

let currentCategory = 'all';

async function fetchNews() {
  articlesContainer.innerHTML = '<p class="loading">Loading news...</p>';

  try {
    const apiCategory = CATEGORY_MAP[currentCategory] || 'general';
    const response = await fetch(`${API_BASE}/top-headlines/category/${apiCategory}/us.json`);
    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${response.statusText} - ${text.slice(0, 200)}`);
    }

    if (!contentType.includes('application/json')) {
      const text = await response.text();
      throw new Error(`Expected JSON but received HTML or text response. ${text.slice(0, 200)}`);
    }

    const data = await response.json();
    const articles = data.articles;

    if (!Array.isArray(articles)) {
      throw new Error('Unexpected response from news source.');
    }

    renderArticles(articles);
  } catch (error) {
    articlesContainer.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

function renderArticles(articles) {
  if (!articles || articles.length === 0) {
    articlesContainer.innerHTML = '<p class="empty">No articles found. Try another category.</p>';
    return;
  }

  const html = articles
    .map(article => {
      const title = article.title || 'Untitled';
      const imageUrl = getValidImageUrl(article.urlToImage);
      const published = article.publishedAt ? new Date(article.publishedAt).toLocaleString() : 'Unknown date';
      const description = article.description || article.content || 'No description available.';
      const url = article.url || '#';

      return `
        <article class="article-card">
          <img class="article-image" src="${imageUrl}" alt="${escapeHtml(title)}" loading="lazy" onerror="this.src='${PLACEHOLDER_IMAGE}'" />
          <div class="article-content">
            <div class="article-meta">
              <span>${escapeHtml(article.source?.name || 'Source')}</span>
              <span>•</span>
              <span>${escapeHtml(published)}</span>
            </div>
            <h2 class="article-title">${escapeHtml(title)}</h2>
            <p class="article-description">${escapeHtml(description)}</p>
            <a class="article-link" href="${url}" target="_blank" rel="noopener noreferrer">Read full story</a>
          </div>
        </article>
      `;
    })
    .join('');

  articlesContainer.innerHTML = html;
}

function getValidImageUrl(url) {
  if (typeof url !== 'string') {
    return PLACEHOLDER_IMAGE;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return PLACEHOLDER_IMAGE;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return PLACEHOLDER_IMAGE;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function updateCategoryButtons() {
  categoryButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.category === currentCategory);
  });
}

categoryButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentCategory = button.dataset.category;
    updateCategoryButtons();
    fetchNews();
  });
});

fetchNews();
