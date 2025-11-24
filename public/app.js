// Platform detection
function detectPlatform(url) {
    if (!url) return null;
    
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        return 'youtube';
    } else if (url.includes('facebook.com')) {
        return 'facebook';
    } else if (url.includes('instagram.com')) {
        return 'instagram';
    } else if (url.includes('tiktok.com')) {
        return 'tiktok';
    }
    return null;
}

// Update UI based on platform
function updatePlatformUI(platform) {
    const indicator = document.getElementById('platformIndicator');
    const youtubeGroup = document.getElementById('youtubeApiGroup');
    const facebookGroup = document.getElementById('facebookTokenGroup');
    const instagramGroup = document.getElementById('instagramTokenGroup');
    const extractBtn = document.getElementById('extractBtn');

    // Hide all API key groups
    youtubeGroup.style.display = 'none';
    facebookGroup.style.display = 'none';
    instagramGroup.style.display = 'none';

    if (platform) {
        indicator.textContent = `Platform: ${platform.charAt(0).toUpperCase() + platform.slice(1)}`;
        indicator.className = `platform-indicator active ${platform}`;
        
        // Show relevant API key group
        if (platform === 'youtube') {
            youtubeGroup.style.display = 'block';
        } else if (platform === 'facebook') {
            facebookGroup.style.display = 'block';
        } else if (platform === 'instagram') {
            instagramGroup.style.display = 'block';
        }

        extractBtn.disabled = false;
    } else {
        indicator.style.display = 'none';
        extractBtn.disabled = true;
    }
}

// Extract comments
async function extractComments() {
    const urlInput = document.getElementById('urlInput');
    const extractBtn = document.getElementById('extractBtn');
    const errorMessage = document.getElementById('errorMessage');
    const resultsSection = document.getElementById('resultsSection');
    
    const url = urlInput.value.trim();
    const platform = detectPlatform(url);

    if (!url || !platform) {
        showError('Please enter a valid URL from YouTube, Facebook, Instagram, or TikTok');
        return;
    }

    // Get API keys/tokens
    const youtubeApiKey = document.getElementById('youtubeApiKey').value.trim();
    const facebookToken = document.getElementById('facebookToken').value.trim();
    const instagramToken = document.getElementById('instagramToken').value.trim();

    // Show loading state
    extractBtn.disabled = true;
    extractBtn.querySelector('.btn-text').style.display = 'none';
    extractBtn.querySelector('.btn-loader').style.display = 'inline-block';
    errorMessage.style.display = 'none';
    resultsSection.style.display = 'none';

    try {
        const response = await fetch('/api/extract', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                url,
                apiKey: youtubeApiKey || undefined,
                accessToken: facebookToken || instagramToken || undefined
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to extract comments');
        }

        // Store comments globally for export
        window.extractedComments = data.comments;

        // Display results
        displayComments(data.comments);
        document.getElementById('commentCount').textContent = data.count;
        resultsSection.style.display = 'block';

    } catch (error) {
        showError(error.message);
    } finally {
        extractBtn.disabled = false;
        extractBtn.querySelector('.btn-text').style.display = 'inline';
        extractBtn.querySelector('.btn-loader').style.display = 'none';
    }
}

// Display comments
function displayComments(comments) {
    const preview = document.getElementById('commentsPreview');
    
    if (comments.length === 0) {
        preview.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No comments found.</p>';
        return;
    }

    preview.innerHTML = comments.map((comment, index) => {
        const date = new Date(comment.publishedAt || comment.updatedAt).toLocaleString();
        return `
            <div class="comment-item">
                <div class="comment-header">
                    <span class="comment-author">${escapeHtml(comment.author || 'Unknown')}</span>
                    <span class="comment-date">${date}</span>
                </div>
                <div class="comment-text">${escapeHtml(comment.text || '')}</div>
                <div class="comment-meta">
                    <span>👍 ${comment.likes || 0} likes</span>
                    ${comment.isReply ? '<span>↩️ Reply</span>' : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Export to Excel
async function exportToExcel() {
    if (!window.extractedComments || window.extractedComments.length === 0) {
        showError('No comments to export. Please extract comments first.');
        return;
    }

    try {
        const response = await fetch('/api/export/excel', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                comments: window.extractedComments
            })
        });

        if (!response.ok) {
            throw new Error('Failed to export to Excel');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'comments.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        showError(error.message);
    }
}

// Export to CSV
async function exportToCSV() {
    if (!window.extractedComments || window.extractedComments.length === 0) {
        showError('No comments to export. Please extract comments first.');
        return;
    }

    try {
        const response = await fetch('/api/export/csv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                comments: window.extractedComments
            })
        });

        if (!response.ok) {
            throw new Error('Failed to export to CSV');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'comments.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        showError(error.message);
    }
}

// Show error message
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('urlInput');
    const extractBtn = document.getElementById('extractBtn');
    const exportExcelBtn = document.getElementById('exportExcelBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');

    // URL input listener
    urlInput.addEventListener('input', (e) => {
        const platform = detectPlatform(e.target.value);
        updatePlatformUI(platform);
    });

    // Extract button
    extractBtn.addEventListener('click', extractComments);

    // Enter key to extract
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !extractBtn.disabled) {
            extractComments();
        }
    });

    // Export buttons
    exportExcelBtn.addEventListener('click', exportToExcel);
    exportCsvBtn.addEventListener('click', exportToCSV);
});

