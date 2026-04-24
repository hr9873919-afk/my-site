const STORAGE_KEY = "nabd-alkora-news";

function like(btn) {
    const span = btn.querySelector("span");
    span.innerText++;
}

function dislike(btn) {
    const span = btn.querySelector("span");
    span.innerText++;
}

function addComment() {
    const input = document.getElementById("commentInput");
    const list = document.getElementById("commentsList");

    if (input && list && input.value.trim() !== "") {
        const li = document.createElement("li");
        li.innerText = input.value.trim();
        list.appendChild(li);
        input.value = "";
    }
}

function updateScore() {
    const score = document.getElementById("score");
    const random1 = Math.floor(Math.random() * 5);
    const random2 = Math.floor(Math.random() * 5);
    score.innerText = random1 + " - " + random2;
}

function getStoredNews() {
    const rawNews = localStorage.getItem(STORAGE_KEY);

    if (!rawNews) {
        return [];
    }

    try {
        const parsed = JSON.parse(rawNews);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveStoredNews(newsItems) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newsItems));
}

function createNewsItem(formData) {
    return {
        id: Date.now(),
        title: formData.title,
        category: formData.category,
        source: formData.source,
        url: formData.url,
        image: formData.image,
        summary: formData.summary,
        publishedAt: formData.publishedAt
    };
}

function formatDate(dateValue) {
    if (!dateValue) {
        return "بدون تاريخ";
    }

    return new Date(dateValue).toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function renderNewsPage() {
    const newsItems = getStoredNews();
    const featuredTitle = document.getElementById("featuredTitle");
    const featuredSummary = document.getElementById("featuredSummary");
    const featuredMeta = document.getElementById("featuredMeta");
    const featuredActions = document.getElementById("featuredActions");
    const featuredImageWrap = document.getElementById("featuredImageWrap");
    const featuredImage = document.getElementById("featuredImage");
    const newsList = document.getElementById("newsList");
    const heroHeadline = document.getElementById("heroHeadline");
    const newsCount = document.getElementById("newsCount");

    if (!featuredTitle || !newsList) {
        return;
    }

    if (newsItems.length === 0) {
        heroHeadline.textContent = "لا توجد أخبار منشورة";
        newsCount.textContent = "0 خبر";
        newsList.innerHTML = '<div class="empty-news glass-card">ابدأ من لوحة التحكم وأضف أول خبر موثّق.</div>';
        featuredImageWrap.style.display = "none";
        featuredMeta.innerHTML = "";
        featuredActions.innerHTML = "";
        return;
    }

    const sortedNews = [...newsItems].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    const [featuredNews, ...restNews] = sortedNews;

    heroHeadline.textContent = featuredNews.title;
    newsCount.textContent = `${sortedNews.length} خبر`;
    featuredTitle.textContent = featuredNews.title;
    featuredSummary.textContent = featuredNews.summary;
    featuredMeta.innerHTML = `
        <span class="meta-pill">${escapeHtml(featuredNews.category || "عام")}</span>
        <span class="meta-pill">المصدر: ${escapeHtml(featuredNews.source)}</span>
        <span class="meta-pill">${escapeHtml(formatDate(featuredNews.publishedAt))}</span>
    `;
    featuredActions.innerHTML = `
        <a class="btn primary-btn" href="${escapeHtml(featuredNews.url)}" target="_blank" rel="noopener noreferrer">افتح المصدر الأصلي</a>
    `;

    if (featuredNews.image) {
        featuredImageWrap.style.display = "block";
        featuredImage.src = featuredNews.image;
        featuredImage.alt = featuredNews.title;
    } else {
        featuredImageWrap.style.display = "none";
    }

    newsList.innerHTML = restNews.length > 0
        ? restNews.map((item) => `
            <article class="glass-card news-item-card">
                ${item.image ? `<img class="news-card-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">` : ""}
                <div class="news-item-body">
                    <div class="news-item-meta">
                        <span class="meta-pill">${escapeHtml(item.category || "عام")}</span>
                        <span class="meta-pill">${escapeHtml(formatDate(item.publishedAt))}</span>
                    </div>
                    <h3>${escapeHtml(item.title)}</h3>
                    <p>${escapeHtml(item.summary)}</p>
                    <div class="news-item-footer">
                        <span>المصدر: ${escapeHtml(item.source)}</span>
                        <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">قراءة الخبر</a>
                    </div>
                </div>
            </article>
        `).join("")
        : '<div class="empty-news glass-card">يوجد خبر رئيسي فقط حاليًا. أضف مزيدًا من الأخبار من لوحة التحكم.</div>';
}

function setupAdminPanel() {
    const form = document.getElementById("newsForm");

    if (!form) {
        return;
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const formData = {
            title: document.getElementById("newsTitle").value.trim(),
            category: document.getElementById("newsCategory").value.trim(),
            source: document.getElementById("newsSource").value.trim(),
            url: document.getElementById("newsUrl").value.trim(),
            image: document.getElementById("newsImage").value.trim(),
            summary: document.getElementById("newsSummary").value.trim(),
            publishedAt: document.getElementById("newsDate").value
        };

        if (!formData.title || !formData.source || !formData.url || !formData.summary || !formData.publishedAt) {
            alert("املأ عنوان الخبر والملخص والمصدر والرابط والتاريخ أولًا");
            return;
        }

        const newsItems = getStoredNews();
        newsItems.unshift(createNewsItem(formData));
        saveStoredNews(newsItems);
        form.reset();
        renderAdminNews();
        alert("تم نشر الخبر بنجاح");
    });
}

function renderAdminNews() {
    const container = document.getElementById("adminNewsList");
    const counter = document.getElementById("adminNewsCount");

    if (!container || !counter) {
        return;
    }

    const newsItems = getStoredNews();
    counter.textContent = `${newsItems.length} خبر`;

    if (newsItems.length === 0) {
        container.innerHTML = '<div class="empty-news glass-card">لا توجد أخبار حاليًا. أضف أول خبر من النموذج.</div>';
        return;
    }

    container.innerHTML = newsItems.map((item) => `
        <article class="admin-news-item">
            <div class="admin-news-text">
                <div class="news-item-meta">
                    <span class="meta-pill">${escapeHtml(item.category || "عام")}</span>
                    <span class="meta-pill">${escapeHtml(formatDate(item.publishedAt))}</span>
                </div>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.summary)}</p>
                <div class="admin-source-row">
                    <span>المصدر: ${escapeHtml(item.source)}</span>
                    <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">فتح الرابط</a>
                </div>
            </div>
            <button class="btn danger-btn" type="button" onclick="deleteNews(${item.id})">حذف</button>
        </article>
    `).join("");
}

function deleteNews(id) {
    const nextNews = getStoredNews().filter((item) => item.id !== id);
    saveStoredNews(nextNews);
    renderAdminNews();
}

function clearAllNews() {
    saveStoredNews([]);
    renderAdminNews();
    alert("تم حذف كل الأخبار");
}

function seedDemoNews() {
    const demoNews = [
        {
            id: Date.now(),
            title: "الأهلي يعلن قائمة الفريق قبل المواجهة القادمة",
            category: "الدوري المصري",
            source: "الموقع الرسمي للنادي الأهلي",
            url: "https://www.alahlyegypt.com",
            image: "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1200&q=80",
            summary: "النادي أعلن القائمة النهائية للمباراة المقبلة مع عودة بعض العناصر الأساسية بعد التعافي.",
            publishedAt: "2026-04-24"
        },
        {
            id: Date.now() + 1,
            title: "الزمالك يبدأ التحضير الفني للمباراة المقبلة",
            category: "تحضيرات",
            source: "الموقع الرسمي لنادي الزمالك",
            url: "https://www.zamalek.sc",
            image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
            summary: "الجهاز الفني ركز على الجوانب التكتيكية والكرات الثابتة خلال المران الأخير للفريق.",
            publishedAt: "2026-04-23"
        }
    ];

    saveStoredNews(demoNews);
    renderAdminNews();
    alert("تمت إضافة أمثلة جاهزة. يمكنك تعديلها أو حذفها لاحقًا.");
}
