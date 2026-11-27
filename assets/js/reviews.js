document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || window.productId || 'default';

  const reviewsKey = `reviews_${productId}`;
  const reviewsContainer = document.getElementById('reviews-container');
  const reviewForm = document.getElementById('review-form');
  if (!reviewsContainer || !reviewForm) return;

  const renderStars = (rating) => {
    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
    return '★'.repeat(safeRating) + '☆'.repeat(5 - safeRating);
  };

  const escapeHtml = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const displayReviews = () => {
    const reviews = JSON.parse(localStorage.getItem(reviewsKey)) || [];
    if (reviews.length === 0) {
      reviewsContainer.innerHTML = '<p style="color:var(--text-muted);font-size:14px;">Chưa có đánh giá nào cho sản phẩm này.</p>';
      return;
    }

    reviewsContainer.innerHTML = reviews.map((review) => `
      <div class="lx-review-card">
        <div class="lx-review-head">
          <strong>${escapeHtml(review.name)}</strong>
          <small style="color:var(--text-muted);">${escapeHtml(review.date)}</small>
        </div>
        <div class="lx-review-stars">${renderStars(review.rating)}</div>
        <p style="margin:8px 0 0;font-size:14px;color:var(--text-secondary);">${escapeHtml(review.comment)}</p>
      </div>
    `).join('');
  };

  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reviewer-name')?.value.trim();
    const rating = document.getElementById('rating')?.value;
    const comment = document.getElementById('comment')?.value.trim();

    if (!name || !rating || !comment) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    const review = {
      name,
      rating: parseInt(rating, 10),
      comment,
      date: new Date().toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const reviews = JSON.parse(localStorage.getItem(reviewsKey)) || [];
    reviews.unshift(review);
    localStorage.setItem(reviewsKey, JSON.stringify(reviews));

    reviewForm.reset();
    displayReviews();
  });

  displayReviews();
});
