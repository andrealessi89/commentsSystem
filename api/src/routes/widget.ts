import { Router, Request, Response } from 'express';
import path from 'path';

const router = Router();

// Serve the widget JavaScript file
router.get('/embed.js', (req: Response, res: Response) => {
  res.setHeader('Content-Type', 'application/javascript');
  res.setHeader('Cache-Control', 'public, max-age=3600');

  // Widget embed script
  const widgetScript = `
(function() {
  'use strict';

  // Configuration
  const API_URL = '${process.env.API_URL || 'http://localhost:4000'}';

  // Find the script tag to get data attributes
  const scriptTag = document.currentScript || document.querySelector('script[data-product-sku]');

  if (!scriptTag) {
    console.error('Comments Widget: Script tag not found');
    return;
  }

  const productSku = scriptTag.getAttribute('data-product-sku');
  const containerId = scriptTag.getAttribute('data-container-id') || 'comments-widget';
  const theme = scriptTag.getAttribute('data-theme') || 'light';

  if (!productSku) {
    console.error('Comments Widget: data-product-sku attribute is required');
    return;
  }

  // Create widget container
  function createWidget() {
    const container = document.getElementById(containerId);
    if (!container) {
      console.error('Comments Widget: Container not found. ID:', containerId);
      return;
    }

    // Show loading
    container.innerHTML = '<div class="comments-loading">Carregando comentários...</div>';

    // Fetch comments
    fetch(\`\${API_URL}/api/comments/sku/\${productSku}\`)
      .then(response => response.json())
      .then(data => {
        if (data.success && data.data) {
          renderComments(container, data.data);
        } else {
          container.innerHTML = '<div class="comments-empty">Nenhum comentário disponível.</div>';
        }
      })
      .catch(error => {
        console.error('Comments Widget: Error loading comments', error);
        container.innerHTML = '<div class="comments-error">Erro ao carregar comentários.</div>';
      });
  }

  // Render comments
  function renderComments(container, comments) {
    if (comments.length === 0) {
      container.innerHTML = '<div class="comments-empty">Nenhum comentário disponível.</div>';
      return;
    }

    // Calculate average rating
    const avgRating = comments.reduce((sum, c) => sum + c.rating, 0) / comments.length;

    let html = '<div class="comments-widget" data-theme="' + theme + '">';

    // Header with average rating
    html += '<div class="comments-header">';
    html += '<h3>Avaliações dos Clientes</h3>';
    html += '<div class="comments-rating">';
    html += '<span class="rating-stars">' + renderStars(avgRating) + '</span>';
    html += '<span class="rating-average">' + avgRating.toFixed(1) + ' de 5</span>';
    html += '<span class="rating-count">(' + comments.length + ' avaliações)</span>';
    html += '</div>';
    html += '</div>';

    // Comments list
    html += '<div class="comments-list">';
    comments.forEach(comment => {
      html += '<div class="comment-item">';
      html += '<div class="comment-header">';
      html += '<div class="comment-author">' + escapeHtml(comment.authorName) + '</div>';
      html += '<div class="comment-stars">' + renderStars(comment.rating) + '</div>';
      html += '</div>';
      html += '<div class="comment-text">' + escapeHtml(comment.text) + '</div>';

      if (comment.city || comment.state) {
        html += '<div class="comment-location">';
        if (comment.city) html += escapeHtml(comment.city);
        if (comment.city && comment.state) html += ', ';
        if (comment.state) html += escapeHtml(comment.state);
        html += '</div>';
      }

      if (comment.photo) {
        html += '<div class="comment-photo"><img src="' + comment.photo + '" alt="Foto do cliente" /></div>';
      }

      html += '<div class="comment-date">' + formatDate(comment.createdAt) + '</div>';
      html += '</div>';
    });
    html += '</div>';

    html += '</div>';

    // Inject styles
    injectStyles();

    container.innerHTML = html;
  }

  // Render stars
  function renderStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars += '★';
      } else {
        stars += '☆';
      }
    }
    return stars;
  }

  // Escape HTML
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Format date
  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  }

  // Inject CSS
  function injectStyles() {
    if (document.getElementById('comments-widget-styles')) return;

    const styles = \`
      .comments-widget {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        max-width: 800px;
        margin: 20px 0;
      }
      .comments-header {
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 2px solid #e5e7eb;
      }
      .comments-header h3 {
        margin: 0 0 10px 0;
        font-size: 24px;
        font-weight: 600;
      }
      .comments-rating {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .rating-stars {
        color: #fbbf24;
        font-size: 20px;
      }
      .rating-average {
        font-size: 18px;
        font-weight: 600;
      }
      .rating-count {
        color: #6b7280;
        font-size: 14px;
      }
      .comments-list {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .comment-item {
        padding: 16px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: #fff;
      }
      .comment-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }
      .comment-author {
        font-weight: 600;
        font-size: 16px;
      }
      .comment-stars {
        color: #fbbf24;
        font-size: 16px;
      }
      .comment-text {
        margin: 8px 0;
        line-height: 1.5;
        color: #374151;
      }
      .comment-location {
        font-size: 14px;
        color: #6b7280;
        margin: 4px 0;
      }
      .comment-photo img {
        max-width: 200px;
        max-height: 200px;
        border-radius: 8px;
        margin-top: 8px;
      }
      .comment-date {
        font-size: 12px;
        color: #9ca3af;
        margin-top: 8px;
      }
      .comments-loading,
      .comments-empty,
      .comments-error {
        padding: 20px;
        text-align: center;
        color: #6b7280;
      }
      .comments-error {
        color: #dc2626;
      }
    \`;

    const styleSheet = document.createElement('style');
    styleSheet.id = 'comments-widget-styles';
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
  `.trim();

  res.send(widgetScript);
});

export default router;
