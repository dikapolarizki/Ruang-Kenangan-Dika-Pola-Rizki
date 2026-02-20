let slideIndex = 0;

window.addEventListener('load', function() {
    const params = new URLSearchParams(window.location.search);
    const idKenangan = params.get('id');
    const daftarKenangan = JSON.parse(localStorage.getItem('kenangan')) || [];
    const data = daftarKenangan.find(k => k.id == idKenangan);

    const wadah = document.getElementById('kontenDetail');

    if (data) {
        let htmlFoto = '';
        let htmlDots = '';
        
        data.urlFoto.forEach((foto, index) => {
            htmlFoto += `<img src="${foto}" alt="Memory ${index + 1}">`;
            htmlDots += `<span class="dot" onclick="currentSlide(${index})"></span>`;
        });

        wadah.innerHTML = `
            <div class="detail-container">
                <div class="slider-container">
                    <div class="slides" id="slides" style="display: flex; transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);">
                        ${htmlFoto}
                    </div>
                    ${data.urlFoto.length > 1 ? `
                        <button class="prev" onclick="plusSlides(-1)">&#10094;</button>
                        <button class="next" onclick="plusSlides(1)">&#10095;</button>
                    ` : ''}
                </div>
                <div class="dots-container" style="text-align: center; padding: 15px;">${htmlDots}</div>

                <div class="content-wrapper">
                    <span class="detail-tanggal">🗓️ ${data.tanggal.replace(/-/g, ' / ')}</span>
                    <h1 style="font-size: 2.2rem; color: #1e293b; margin: 0 0 15px 0; font-weight: 800;">${data.judul}</h1>
                    <div style="line-height: 1.8; color: #475569; font-size: 1rem; white-space: pre-wrap; margin-bottom: 40px;">${data.cerita}</div>
                    
                    <div class="comment-section">
                        <h3 style="font-weight: 800; color: #1e293b; margin-bottom: 20px;">Jejak Kata ✨</h3>
                        
                        <div class="comment-form">
                            <input type="text" id="namaKomentar" placeholder="Nama kamu (Wajib)" required>
                            <textarea id="teksKomentar" placeholder="Tulis komentar kamu..." rows="3" required></textarea>
                            <button class="btn-komentar" onclick="kirimKomentar()">KIRIM KOMENTAR</button>
                        </div>

                        <div id="commentList" class="comment-list"></div>
                    </div>

                    <a href="publik.html" class="btn-kembali">← KEMBALI KE GALERI</a>
                </div>
            </div>
        `;
        
        slideIndex = 0;
        showSlides(slideIndex);
        muatKomentar();
    }
});

// --- SLIDER LOGIC ---
window.plusSlides = n => showSlides(slideIndex += n);
window.currentSlide = n => showSlides(slideIndex = n);

function showSlides(n) {
    const slidesContainer = document.getElementById("slides");
    const dots = document.getElementsByClassName("dot");
    if (!slidesContainer || dots.length === 0) return;
    if (n >= dots.length) slideIndex = 0;
    if (n < 0) slideIndex = dots.length - 1;
    slidesContainer.style.transform = `translateX(${-slideIndex * 100}%)`;
    for (let i = 0; i < dots.length; i++) {
        dots[i].style.backgroundColor = "#e2e8f0";
        dots[i].style.width = "10px";
    }
    dots[slideIndex].style.backgroundColor = "#94a3b8";
    dots[slideIndex].style.width = "20px";
    dots[slideIndex].style.borderRadius = "10px";
}

// --- KOMENTAR, BALASAN & HAPUS ADMIN ---
window.muatKomentar = function() {
    const params = new URLSearchParams(window.location.search);
    const idKenangan = params.get('id');
    const semuaKomentar = JSON.parse(localStorage.getItem('komentar_kenangan')) || [];
    const komentarHalamanIni = semuaKomentar.filter(c => c.kenanganId == idKenangan);
    const isAdmin = localStorage.getItem('isLoggedIn') === 'true'; // Cek status login
    
    const listHtml = document.getElementById('commentList');
    if(!listHtml) return;
    listHtml.innerHTML = "";

    komentarHalamanIni.forEach(c => {
        const item = document.createElement('div');
        item.classList.add('comment-item');
        item.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:start;">
                <span class="comment-name">👤 ${c.nama}</span>
                ${isAdmin ? `<button onclick="hapusKomentar(${c.id})" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:0.7rem; font-weight:800;">HAPUS</button>` : ''}
            </div>
            <p class="comment-text">${c.teks}</p>
            <button class="btn-reply" onclick="tampilFormBalas(${c.id})">Balas</button>
            <div id="replyForm-${c.id}"></div>
            <div class="reply-list">
                ${(c.balasan || []).map((b, index) => `
                    <div class="comment-item" style="background:#f9fafb; margin-top:10px; border-radius:15px; padding:15px;">
                        <div style="display:flex; justify-content:space-between;">
                            <span class="comment-name">💬 ${b.nama}</span>
                            ${isAdmin ? `<button onclick="hapusBalasan(${c.id}, ${index})" style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:0.6rem;">HAPUS</button>` : ''}
                        </div>
                        <p class="comment-text">${b.teks}</p>
                    </div>
                `).join('')}
            </div>
        `;
        listHtml.appendChild(item);
    });
};

window.kirimKomentar = function() {
    const params = new URLSearchParams(window.location.search);
    const idKenangan = params.get('id');
    const nama = document.getElementById('namaKomentar').value;
    const teks = document.getElementById('teksKomentar').value;

    if(!nama || !teks) { alert("Nama dan komentar wajib diisi!"); return; }

    const semuaKomentar = JSON.parse(localStorage.getItem('komentar_kenangan')) || [];
    semuaKomentar.push({ id: Date.now(), kenanganId: idKenangan, nama, teks, balasan: [] });
    localStorage.setItem('komentar_kenangan', JSON.stringify(semuaKomentar));
    document.getElementById('namaKomentar').value = "";
    document.getElementById('teksKomentar').value = "";
    muatKomentar();
};

window.tampilFormBalas = function(idKomentar) {
    const wadah = document.getElementById(`replyForm-${idKomentar}`);
    wadah.innerHTML = `
        <div class="comment-form" style="margin-top:10px; background:#fff; border:1px solid #f1f5f9; padding:15px;">
            <input type="text" id="namaBalas-${idKomentar}" placeholder="Nama..." required style="margin-bottom:5px; padding:8px;">
            <textarea id="teksBalas-${idKomentar}" placeholder="Balasan..." style="margin-bottom:5px; padding:8px;"></textarea>
            <button class="btn-komentar" onclick="kirimBalasan(${idKomentar})" style="padding:5px 12px; font-size:0.7rem">Kirim Balasan</button>
        </div>
    `;
};

window.kirimBalasan = function(idKomentar) {
    const nama = document.getElementById(`namaBalas-${idKomentar}`).value;
    const teks = document.getElementById(`teksBalas-${idKomentar}`).value;
    if(!nama || !teks) { alert("Nama dan balasan wajib diisi!"); return; }

    let semuaKomentar = JSON.parse(localStorage.getItem('komentar_kenangan')) || [];
    const idx = semuaKomentar.findIndex(c => c.id == idKomentar);
    if(idx !== -1) {
        semuaKomentar[idx].balasan.push({ nama, teks });
        localStorage.setItem('komentar_kenangan', JSON.stringify(semuaKomentar));
        muatKomentar();
    }
};

// --- FUNGSI HAPUS KHUSUS ADMIN ---
window.hapusKomentar = function(id) {
    if(confirm("Hapus komentar ini secara permanen?")) {
        let semuaKomentar = JSON.parse(localStorage.getItem('komentar_kenangan')) || [];
        localStorage.setItem('komentar_kenangan', JSON.stringify(semuaKomentar.filter(c => c.id != id)));
        muatKomentar();
    }
};

window.hapusBalasan = function(komentarId, balasanIndex) {
    if(confirm("Hapus balasan ini?")) {
        let semuaKomentar = JSON.parse(localStorage.getItem('komentar_kenangan')) || [];
        const idx = semuaKomentar.findIndex(c => c.id == komentarId);
        if(idx !== -1) {
            semuaKomentar[idx].balasan.splice(balasanIndex, 1);
            localStorage.setItem('komentar_kenangan', JSON.stringify(semuaKomentar));
            muatKomentar();
        }
    }
};