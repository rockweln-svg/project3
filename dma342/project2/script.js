// Small progressive enhancements for the static multi-page site.
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
}

const signupForm = document.querySelector('#signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = document.querySelector('#form-message');
    message.textContent = 'Thanks! Your information is ready. Please contact the academy to confirm registration.';
  });
}

const newsList = document.querySelector('#news-list');
const articleDetail = document.querySelector('#article-detail');
if (newsList && articleDetail) {
  const articleStatus = document.querySelector('#article-status');
  const articleBody = document.querySelector('#article-body');
  const articleImage = document.querySelector('#article-image');
  const articleDate = document.querySelector('#article-date');
  const articleTitle = document.querySelector('#article-title');
  const articleSummary = document.querySelector('#article-summary');
  const articleCopy = document.querySelector('#article-copy');

  const showArticleList = () => {
    newsList.hidden = false;
    articleDetail.hidden = true;
    document.title = 'News | WNY Flash Academy';
  };

  const loadArticle = async (slug) => {
    if (!/^[a-z0-9-]+$/.test(slug)) {
      showArticleList();
      return;
    }

    newsList.hidden = true;
    articleDetail.hidden = false;
    articleBody.hidden = true;
    articleStatus.hidden = false;
    articleStatus.textContent = 'Loading article…';

    try {
      const response = await fetch(`news/${slug}.json`);
      if (!response.ok) {
        throw new Error(`Article request failed with status ${response.status}`);
      }

      const article = await response.json();
      articleImage.src = article.image;
      articleImage.alt = article.imageAlt;
      articleDate.dateTime = article.date;
      articleDate.textContent = article.displayDate;
      articleTitle.textContent = article.title;
      articleSummary.textContent = article.summary;
      articleCopy.replaceChildren();

      article.paragraphs.forEach((paragraph) => {
        const copy = document.createElement('p');
        copy.textContent = paragraph;
        articleCopy.append(copy);
      });

      document.title = `${article.title} | WNY Flash Academy`;
      articleStatus.hidden = true;
      articleBody.hidden = false;
      articleDetail.focus();
    } catch (error) {
      console.error('Unable to load news article:', error);
      articleStatus.textContent = 'This article could not be loaded. Please return to all news and try again.';
    }
  };

  newsList.addEventListener('click', (event) => {
    const link = event.target.closest('[data-article]');
    if (!link) return;

    event.preventDefault();
    const slug = link.dataset.article;
    history.pushState({ article: slug }, '', `?article=${slug}`);
    loadArticle(slug);
  });

  window.addEventListener('popstate', () => {
    const slug = new URLSearchParams(window.location.search).get('article');
    if (slug) {
      loadArticle(slug);
    } else {
      showArticleList();
    }
  });

  const initialArticle = new URLSearchParams(window.location.search).get('article');
  if (initialArticle) loadArticle(initialArticle);
}
