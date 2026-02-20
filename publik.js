const galeri = document.getElementById('galeriPublik');

function tampilkanSemua(daftar) {
    galeri.innerHTML = ""; 
    
    if (daftar.length === 0) {
        galeri.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 50px; color: #94a3b8;">
                <p>Belum ada kenangan yang tersimpan di memori.</p>
            </div>`;
        return;
    }

    // URUTKAN: Berdasarkan tanggal kalender (Terbaru di paling depan)
    daftar.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    daftar.forEach(data => {
        const kartu = document.createElement('div');
        kartu.classList.add('kartu');
        
        // Ringkasan pendek (60 karakter) agar muat di kartu kecil
        const ringkasan = data.cerita.length > 60 ? data.cerita.substring(0, 60) + "..." : data.cerita;
        const totalFoto = data.urlFoto ? data.urlFoto.length : 1;

        kartu.innerHTML = `
            ${totalFoto > 1 ? `<div class="badge-foto">✨ ${totalFoto} PICS</div>` : ''}
            <div class="image-wrapper">
                <img src="${data.urlFoto[0]}" alt="${data.judul}">
            </div>
            <div class="kartu-content">
                <small class="tgl-badge">${data.tanggal.replace(/-/g, ' / ')}</small>
                <h2>${data.judul}</h2>
                <p>${ringkasan}</p>
                <a href="detail.html?id=${data.id}" class="btn-baca">LIHAT CERITA</a>
            </div>
        `;
        galeri.appendChild(kartu);
    });
}

// Memuat data saat halaman dibuka
window.addEventListener('load', () => {
    let semuaKenangan = JSON.parse(localStorage.getItem('kenangan')) || [];
    tampilkanSemua(semuaKenangan);
});