// ==================== API Configuration ====================
var API_BASE = '';

// ==================== Toast Notification ====================
function showToast(message, type) {
    var existing = document.querySelector('.toast');
    if (existing) existing.remove();
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'success');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function() { toast.classList.add('show'); }, 10);
    setTimeout(function() { toast.classList.remove('show'); setTimeout(function() { toast.remove(); }, 300); }, 3000);
}

// ==================== Load Cases (Homepage) ====================
function loadCases() {
    var grid = document.getElementById('cases-grid');
    if (!grid) return;
    fetch(API_BASE + '/api/cases')
        .then(function(r) { return r.json(); })
        .then(function(cases) {
            if (!cases.length) { grid.innerHTML = '<div class="empty-container"><p>暂无案例</p></div>'; return; }
            grid.innerHTML = cases.map(function(c) {
                return '<div class="case-card" onclick="window.location.href=\'./case.html?id=' + c.id + '\'"><div class="case-image">' + (c.image ? '<img src="' + c.image + '" alt="' + c.title + '">' : '') + '</div><div class="case-content"><h3>' + c.title + '</h3><p>' + (c.summary || '') + '</p><span class="case-tag">' + (c.category || '') + '</span><span class="case-link">查看详情 →</span></div></div>';
            }).join('');
        })
        .catch(function() { grid.innerHTML = '<div class="error-container"><p>加载失败，请刷新重试</p></div>'; });
}

// ==================== Load Blogs (Homepage) ====================
function loadBlogs() {
    var grid = document.getElementById('blogs-grid');
    if (!grid) return;
    fetch(API_BASE + '/api/blogs')
        .then(function(r) { return r.json(); })
        .then(function(blogs) {
            if (!blogs.length) { grid.innerHTML = '<div class="empty-container"><p>暂无文章</p></div>'; return; }
            grid.innerHTML = blogs.map(function(b) {
                return '<div class="blog-card"><div class="blog-content"><h3>' + b.title + '</h3><p class="blog-summary">' + (b.summary || '') + '</p><p class="blog-date">' + (b.created_at ? new Date(b.created_at).toLocaleDateString('zh-CN') : '') + '</p><a href="./blog.html?id=' + b.id + '" class="blog-link">阅读全文 →</a></div></div>';
            }).join('');
        })
        .catch(function() { grid.innerHTML = '<div class="error-container"><p>加载失败，请刷新重试</p></div>'; });
}

// ==================== Contact Form ====================
function initContactForm() {
    var form = document.getElementById('contact-form');
    var success = document.getElementById('form-success');
    if (!form) return;
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var btn = document.getElementById('submit-btn');
        var btnText = btn.querySelector('.btn-text');
        var btnLoading = btn.querySelector('.btn-loading');
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        btn.disabled = true;
        var data = {
            name: document.getElementById('contact-name').value.trim(),
            phone: document.getElementById('contact-phone').value.trim(),
            email: document.getElementById('contact-email').value.trim(),
            message: document.getElementById('contact-message').value.trim()
        };
        fetch(API_BASE + '/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(function(r) { return r.json(); })
        .then(function(result) {
            if (result.error) { showToast(result.error, 'error'); }
            else { form.style.display = 'none'; success.style.display = 'block'; }
        })
        .catch(function() { showToast('提交失败，请稍后重试', 'error'); })
        .finally(function() {
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            btn.disabled = false;
        });
    });
}

// ==================== Load Case Detail ====================
function loadCaseDetail() {
    var container = document.getElementById('case-content');
    if (!container) return;
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (!id) { container.innerHTML = '<div class="error-container"><p>案例不存在</p></div>'; return; }
    fetch(API_BASE + '/api/cases/' + id)
        .then(function(r) { if (!r.ok) throw new Error('Not found'); return r.json(); })
        .then(function(c) {
            document.title = c.title + ' - 三小只·律师团队';
            container.innerHTML = '<div class="case-header"><h1>' + c.title + '</h1>' + (c.category ? '<span class="case-tag">' + c.category + '</span>' : '') + '</div>' + (c.image ? '<div class="case-image-large"><img src="' + c.image + '" alt="' + c.title + '"></div>' : '') + '<div class="case-info">' + (c.content || '') + '</div>';
        })
        .catch(function() { container.innerHTML = '<div class="error-container"><p>案例不存在或已被删除</p></div>'; });
}

// ==================== Load Blog Detail ====================
function loadBlogDetail() {
    var container = document.getElementById('blog-content');
    if (!container) return;
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (!id) { container.innerHTML = '<div class="error-container"><p>文章不存在</p></div>'; return; }
    fetch(API_BASE + '/api/blogs/' + id)
        .then(function(r) { if (!r.ok) throw new Error('Not found'); return r.json(); })
        .then(function(b) {
            document.title = b.title + ' - 三小只·律师团队';
            container.innerHTML = '<div class="case-header"><h1>' + b.title + '</h1><p class="blog-date">' + (b.created_at ? new Date(b.created_at).toLocaleDateString('zh-CN') : '') + '</p></div><div class="case-info">' + (b.content || '') + '</div>';
        })
        .catch(function() { container.innerHTML = '<div class="error-container"><p>文章不存在或已被删除</p></div>'; });
}

// ==================== Carousel Component ====================
function initCarousel() {
    var carousel = document.querySelector('.carousel');
    var carouselTrack = document.querySelector('.carousel-track');
    var carouselItems = document.querySelectorAll('.carousel-item');
    var prevBtn = document.querySelector('.prev-btn');
    var nextBtn = document.querySelector('.next-btn');
    var indicators = document.querySelectorAll('.indicator');

    // Skip if no carousel on this page
    if (!carousel || !carouselTrack || !carouselItems.length) return;

    var currentIndex = 0;
    var autoPlayTimer = null;
    var isPaused = false;
    var config = { autoPlayInterval: 5000 };

    function goToSlide(index) {
        if (index < 0) index = carouselItems.length - 1;
        else if (index >= carouselItems.length) index = 0;
        currentIndex = index;
        carouselTrack.style.transform = 'translateX(' + (-(currentIndex * 100)) + '%)';
        carouselItems.forEach(function(item, i) { item.classList.toggle('active', i === currentIndex); });
        indicators.forEach(function(ind, i) { ind.classList.toggle('active', i === currentIndex); });
    }
    function nextSlide() { goToSlide(currentIndex + 1); }
    function prevSlide() { goToSlide(currentIndex - 1); }
    function startAutoPlay() { if (autoPlayTimer) clearInterval(autoPlayTimer); autoPlayTimer = setInterval(nextSlide, config.autoPlayInterval); isPaused = false; }
    function stopAutoPlay() { if (autoPlayTimer) { clearInterval(autoPlayTimer); autoPlayTimer = null; } isPaused = true; }

    if (prevBtn) prevBtn.addEventListener('click', function() { prevSlide(); if (!isPaused) startAutoPlay(); });
    if (nextBtn) nextBtn.addEventListener('click', function() { nextSlide(); if (!isPaused) startAutoPlay(); });
    indicators.forEach(function(ind, i) { ind.addEventListener('click', function() { goToSlide(i); if (!isPaused) startAutoPlay(); }); });
    carousel.addEventListener('mouseenter', stopAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);

    goToSlide(0);
    startAutoPlay();

    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') { prevSlide(); if (!isPaused) startAutoPlay(); }
        else if (e.key === 'ArrowRight') { nextSlide(); if (!isPaused) startAutoPlay(); }
    });

    var touchStartX = 0;
    carousel.addEventListener('touchstart', function(e) { touchStartX = e.changedTouches[0].screenX; stopAutoPlay(); }, { passive: true });
    carousel.addEventListener('touchend', function(e) {
        var diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) { if (diff > 0) nextSlide(); else prevSlide(); }
        if (!isPaused) startAutoPlay();
    }, { passive: true });

    document.addEventListener('visibilitychange', function() { if (document.hidden) stopAutoPlay(); else if (!isPaused) startAutoPlay(); });
}

// ==================== Smooth Scroll for Nav Links ====================
function initSmoothScroll() {
    document.querySelectorAll('.nav-list a[href^="#"]').forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var target = document.querySelector(this.getAttribute('href'));
            if (target) {
                var header = document.querySelector('.header');
                var h = header ? header.offsetHeight : 0;
                window.scrollTo({ top: target.offsetTop - h, behavior: 'smooth' });
            }
        });
    });
}

// ==================== Initialize Everything on DOM Ready ====================
document.addEventListener('DOMContentLoaded', function() {
    initCarousel();
    initSmoothScroll();
    loadCases();
    loadBlogs();
    loadCaseDetail();
    loadBlogDetail();
    initContactForm();
});
