// ==================== 轮播组件交互逻辑 ====================

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 获取轮播组件相关元素
    const carousel = document.querySelector('.carousel');
    const carouselTrack = document.querySelector('.carousel-track');
    const carouselItems = document.querySelectorAll('.carousel-item');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    const indicators = document.querySelectorAll('.indicator');
    
    // 轮播配置参数
    const config = {
        autoPlayInterval: 5000,  // 自动播放间隔时间（毫秒）
        transitionDuration: 500  // 过渡动画时间（毫秒）
    };
    
    // 轮播状态变量
    let currentIndex = 0;
    let autoPlayTimer = null;
    let isPaused = false;
    
    /**
     * 切换到指定的轮播项
     * @param {number} index - 目标轮播项的索引
     */
    function goToSlide(index) {
        // 确保索引在有效范围内
        if (index < 0) {
            index = carouselItems.length - 1;
        } else if (index >= carouselItems.length) {
            index = 0;
        }
        
        // 更新当前索引
        currentIndex = index;
        
        // 移动轮播轨道
        const translateX = -(currentIndex * 100);
        carouselTrack.style.transform = `translateX(${translateX}%)`;
        
        // 更新轮播项的激活状态
        carouselItems.forEach((item, i) => {
            item.classList.toggle('active', i === currentIndex);
        });
        
        // 更新指示器的激活状态
        indicators.forEach((indicator, i) => {
            indicator.classList.toggle('active', i === currentIndex);
        });
    }
    
    /**
     * 切换到下一张轮播项
     */
    function nextSlide() {
        goToSlide(currentIndex + 1);
    }
    
    /**
     * 切换到上一张轮播项
     */
    function prevSlide() {
        goToSlide(currentIndex - 1);
    }
    
    /**
     * 开始自动播放
     */
    function startAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
        }
        autoPlayTimer = setInterval(nextSlide, config.autoPlayInterval);
        isPaused = false;
    }
    
    /**
     * 停止自动播放
     */
    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
        isPaused = true;
    }
    
    /**
     * 鼠标悬停时暂停自动播放
     */
    function handleMouseEnter() {
        stopAutoPlay();
    }
    
    /**
     * 鼠标离开时恢复自动播放
     */
    function handleMouseLeave() {
        startAutoPlay();
    }
    
    // ==================== 事件监听器绑定 ====================
    
    // 上一张按钮点击事件
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            prevSlide();
            // 点击后重新开始自动播放计时
            if (!isPaused) {
                startAutoPlay();
            }
        });
    }
    
    // 下一张按钮点击事件
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            nextSlide();
            // 点击后重新开始自动播放计时
            if (!isPaused) {
                startAutoPlay();
            }
        });
    }
    
    // 指示器点击事件
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', function() {
            goToSlide(index);
            // 点击后重新开始自动播放计时
            if (!isPaused) {
                startAutoPlay();
            }
        });
    });
    
    // 鼠标悬停暂停自动播放
    if (carousel) {
        carousel.addEventListener('mouseenter', handleMouseEnter);
        carousel.addEventListener('mouseleave', handleMouseLeave);
    }
    
    // ==================== 初始化轮播组件 ====================
    
    // 初始化轮播项位置
    goToSlide(0);
    
    // 启动自动播放
    startAutoPlay();
    
    // ==================== 键盘导航支持 ====================
    
    // 添加键盘左右箭头键控制
    document.addEventListener('keydown', function(event) {
        if (event.key === 'ArrowLeft') {
            prevSlide();
            if (!isPaused) {
                startAutoPlay();
            }
        } else if (event.key === 'ArrowRight') {
            nextSlide();
            if (!isPaused) {
                startAutoPlay();
            }
        }
    });
    
    // ==================== 触摸滑动支持（移动端） ====================
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    if (carousel) {
        carousel.addEventListener('touchstart', function(event) {
            touchStartX = event.changedTouches[0].screenX;
            // 触摸时暂停自动播放
            stopAutoPlay();
        }, { passive: true });
        
        carousel.addEventListener('touchend', function(event) {
            touchEndX = event.changedTouches[0].screenX;
            handleSwipe();
            // 触摸结束后恢复自动播放
            if (!isPaused) {
                startAutoPlay();
            }
        }, { passive: true });
    }
    
    /**
     * 处理触摸滑动手势
     */
    function handleSwipe() {
        const swipeThreshold = 50; // 滑动阈值（像素）
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // 向左滑动，显示下一张
                nextSlide();
            } else {
                // 向右滑动，显示上一张
                prevSlide();
            }
        }
    }
    
    // ==================== 页面可见性变化处理 ====================
    
    // 当页面不可见时暂停自动播放，可见时恢复
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            stopAutoPlay();
        } else {
            if (!isPaused) {
                startAutoPlay();
            }
        }
    });
    
    // ==================== 窗口大小变化处理 ====================
    
    // 窗口大小变化时重新计算布局（如果需要）
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            // 确保轮播位置正确
            goToSlide(currentIndex);
        }, 250);
    });
    
    // ==================== 导航链接平滑滚动 ====================
    
    // 为导航链接添加平滑滚动效果
    const navLinks = document.querySelectorAll('.nav-list a[href^="#"]');
    
    navLinks.forEach(function(link) {
        link.addEventListener('click', function(event) {
            event.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ==================== 控制台输出（开发调试用） ====================
    
    console.log('轮播组件初始化完成');
    console.log('当前轮播项数量:', carouselItems.length);
    console.log('自动播放间隔:', config.autoPlayInterval + 'ms');
});